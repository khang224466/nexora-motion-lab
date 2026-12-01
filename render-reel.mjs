// Render NEXORA showreel: beat contact sheet + 60fps master with tmix motion blur + audio.
// run: PLAYWRIGHT_BROWSERS_PATH=/tmp/nexora-reel/browsers bun render-reel.mjs beats|full
import { chromium } from "playwright";
import fs from "node:fs";
import { execFileSync } from "node:child_process";

const OUT = "C:/Users/LEGION/AppData/Local/Temp/nexora-reel";
const FFMPEG = OUT + "/node_modules/ffmpeg-static/ffmpeg.exe";
const URL = "http://127.0.0.1:50702/showreel.html";
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const mode = process.argv[2] || "beats";
const FPS = 180;
const DUR = 15;

fs.mkdirSync(OUT, { recursive: true });

const ARGS = ["--force-color-profile=srgb", "--hide-scrollbars", "--disable-lcd-text", "--font-render-hinting=none"];
let browser;
try {
  browser = await chromium.launch({ args: ARGS });
} catch (e) {
  console.log("playwright chromium unavailable, using installed Edge");
  browser = await chromium.launch({ executablePath: EDGE, args: ARGS });
}
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
page.on("pageerror", (e) => console.error("PAGEERROR:", e.message));
page.on("console", (m) => { if (m.type() === "error") console.error("CONSOLE:", m.text()); });

await page.goto(URL);
await page.evaluate(() => window.__ready);

if (mode === "beats") {
  const dir = `${OUT}/beats`;
  fs.mkdirSync(dir, { recursive: true });
  for (let b = 0; b < 30; b++) {
    const t = b * 0.5 + 0.02;
    await page.evaluate((x) => window.seek(x), t);
    await page.screenshot({ path: `${dir}/b${String(b).padStart(2, "0")}.jpg`, type: "jpeg", quality: 92 });
  }
  execFileSync(FFMPEG, [
    "-y", "-framerate", "1", "-i", `${dir}/b%02d.jpg`,
    "-vf", "scale=460:-1,tile=6x5:padding=6:margin=6:color=0x101010",
    "-frames:v", "1", `${OUT}/beats-sheet.jpg`,
  ], { stdio: "inherit" });
  console.log("sheet:", `${OUT}/beats-sheet.jpg`);
}

if (mode === "sheet") {
  const cols = 6, cw = 460;
  const imgs = Array.from({ length: 30 }, (_, b) =>
    `<figure><img src="http://127.0.0.1:50703/beats/b${String(b).padStart(2, "0")}.jpg"><figcaption>${b} · ${(b * 0.5).toFixed(1)}s</figcaption></figure>`).join("");
  await page.setViewportSize({ width: cols * cw + (cols + 1) * 8, height: 800 });
  await page.setContent(`<style>
    body{margin:0;background:#111;display:grid;grid-template-columns:repeat(${cols},${cw}px);gap:8px;padding:8px;font:11px/1.4 monospace;color:#888}
    figure{margin:0}img{width:${cw}px;display:block}
    figcaption{padding:2px 0}
  </style>${imgs}`);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${OUT}/beats-sheet.jpg`, type: "jpeg", quality: 88, fullPage: true });
  console.log("sheet:", `${OUT}/beats-sheet.jpg`);
}

if (mode === "full") {
  const dir = `${OUT}/frames`;
  fs.mkdirSync(dir, { recursive: true });
  const N = DUR * FPS;
  const t0 = Date.now();
  for (let f = 0; f < N; f++) {
    const t = Math.min(DUR - 0.0001, f / FPS);
    await page.evaluate((x) => window.seek(x), t);
    await page.screenshot({ path: `${dir}/f${String(f).padStart(5, "0")}.jpg`, type: "jpeg", quality: 90 });
    if (f % 180 === 0) console.log(`frame ${f}/${N}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  const b64 = await page.evaluate(() => window.renderAudio());
  fs.writeFileSync(`${OUT}/audio.wav`, Buffer.from(b64, "base64"));
  console.log("audio:", fs.statSync(`${OUT}/audio.wav`).size, "bytes");

  execFileSync(FFMPEG, [
    "-y",
    "-framerate", String(FPS), "-i", `${dir}/f%05d.jpg`,
    "-i", `${OUT}/audio.wav`,
    "-vf", "tmix=frames=3:weights=1 1 1,fps=60,format=yuv420p",
    "-c:v", "libx264", "-crf", "15", "-preset", "medium", "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-b:a", "192k",
    "-shortest", "-movflags", "+faststart",
    `${OUT}/nexora-showreel.mp4`,
  ], { stdio: "inherit" });
  console.log("mp4:", `${OUT}/nexora-showreel.mp4`);
}

await browser.close();
