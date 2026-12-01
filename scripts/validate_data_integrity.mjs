import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const nxRoot = path.resolve(__dirname, '..');

function fail(msg) {
  console.error(`FAIL: ${msg}`);
  process.exitCode = 1;
}

function ok(msg) {
  console.log(`PASS: ${msg}`);
}

// 1. Validate verifiedAdmissionDatabase.ts
const combosFile = fs.readFileSync(path.join(nxRoot, 'src/data/verifiedAdmissionDatabase.ts'), 'utf8');
const combosMatch = combosFile.match(/export const VERIFIED_COMBINATIONS_219[^=]*=\s*(\[[\s\S]*?\n\]);/);
if (!combosMatch) {
  fail('Could not parse VERIFIED_COMBINATIONS_219');
} else {
  const combos = eval('(' + combosMatch[1] + ')');
  ok(`Loaded ${combos.length} combinations`);

  const ALLOWED_CATS = new Set(['KHTN_KY_THUAT', 'GDPT_MOI', 'XA_HOI_NGOAI_NGU', 'NANG_KHIEU_KHAC']);
  const missingCat = combos.filter(c => !ALLOWED_CATS.has(c.category));
  if (missingCat.length > 0) fail(`${missingCat.length} combinations missing valid category: ${missingCat.map(c => c.code).join(',')}`);
  else ok('100% combinations carry one of the 4 official filter categories');

  const badSpell = combos.filter(c =>
    /Vật lí|Địa lí/.test(c.name) || (c.subjects || []).some(s => /Vật lí|Địa lí/.test(s))
  );
  if (badSpell.length > 0) fail(`Spelling drift (Vật lí/Địa lí) in: ${badSpell.map(c => c.code).join(',')}`);
  else ok('100% combinations use normalized spelling (Vật lý / Địa lý)');

  const sigMap = new Map();
  for (const c of combos) {
    const sig = (c.subjects || [])
      .map(s => s.replace(/^NK Mầm non$/i, 'Năng khiếu Mầm non').toLowerCase().trim())
      .sort()
      .join('|');
    if (sigMap.has(sig)) {
      fail(`Duplicate 3-subject set: ${c.code} duplicates ${sigMap.get(sig)} (${sig})`);
    } else {
      sigMap.set(sig, c.code);
    }
  }
  ok(`Zero duplicate subject combinations (${sigMap.size} unique subject tuples)`);

  const legacyCount = combos.filter(c => c.isLegacy2006 === true).length;
  const unflaggedLegacy = combos.filter(
    c => !c.isLegacy2006 && (c.subjects || []).some(s => /^(GDCD|KHTN|KHXH|Khoa học tự nhiên|Khoa học xã hội)$/i.test(s.trim()))
  );
  if (unflaggedLegacy.length > 0) fail(`Unflagged legacy 2006 combos: ${unflaggedLegacy.map(c => c.code).join(',')}`);
  else ok(`All ${legacyCount} GDCD/KHTN/KHXH combinations explicitly flagged isLegacy2006=true`);
}

// 2. Validate auditedMajorScoringDatabase.ts
const scoringFile = fs.readFileSync(path.join(nxRoot, 'src/data/auditedMajorScoringDatabase.ts'), 'utf8');
const scoringMatch = scoringFile.match(/export const AUDITED_MAJOR_METHOD_SCORING_DB[^=]*=\s*(\[[\s\S]*?\n\]);/);
if (!scoringMatch) {
  fail('Could not parse AUDITED_MAJOR_METHOD_SCORING_DB');
} else {
  const db = eval('(' + scoringMatch[1] + ')');
  ok(`Loaded ${db.length} scoring records`);

  const synth = db.filter(r => /_[A-Z]\d+_M\d+$/.test(r.record_id));
  if (synth.length > 0) fail(`Found ${synth.length} synthetic _X#_M# records`);
  else ok('Zero synthetic _X#_M# generated records in scoring DB');

  const badDkhYtc = db.filter(r => ['DKH', 'YTC'].includes(r.institution_code) && /Y khoa|Răng - Hàm - Mặt/i.test(r.audited_major_name));
  if (badDkhYtc.length > 0) fail(`Misclassified medicine majors at DKH/YTC: ${badDkhYtc.map(r => r.record_id).join(',')}`);
  else ok('No misclassified Y khoa / Răng-Hàm-Mặt majors at DKH or YTC');

  const ALLOWED_PE = new Set(['TDH', 'TDS', 'TDB', 'DDG']);
  const badPe = db.filter(r => /Giáo dục Thể chất & Huấn luyện thể thao/i.test(r.audited_major_name) && !ALLOWED_PE.has(r.institution_code));
  if (badPe.length > 0) fail(`Non-PE institutions assigned PE major: ${[...new Set(badPe.map(r => r.institution_code))].join(',')}`);
  else ok('PE major strictly scoped to verified sports institutions');
}

// 3. Validate DDP region & no hardcoded DeepSeek keys or synthetic +0.7 fallback
const searchEngineFile = fs.readFileSync(path.join(nxRoot, 'src/services/unifiedSearchEngine.ts'), 'utf8');
if (!searchEngineFile.includes("'kon tum'")) fail("unifiedSearchEngine.ts missing 'kon tum' in TRUNG region");
else ok("unifiedSearchEngine.ts classifies 'kon tum' as TRUNG");

const uniPlatformFile = fs.readFileSync(path.join(nxRoot, 'src/components/UNIROOTPlatform.tsx'), 'utf8');
if (uniPlatformFile.includes('AUDITED_INSTITUTIONS_300.slice(0, 30)')) {
  fail('UNIROOTPlatform.tsx still contains synthetic 30-school fallback generator');
} else {
  ok('UNIROOTPlatform.tsx contains zero synthetic 30-school fallback generators');
}

const srcFiles = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p);
    else if (/\.(ts|tsx|js|mjs)$/.test(entry.name)) srcFiles.push(p);
  }
}
walk(path.join(nxRoot, 'src'));
if (fs.existsSync(path.join(nxRoot, 'api'))) walk(path.join(nxRoot, 'api'));

let leakedKey = false;
for (const f of srcFiles) {
  const txt = fs.readFileSync(f, 'utf8');
  if (/sk-[a-zA-Z0-9]{20,}/.test(txt)) {
    fail(`Potential hardcoded API key detected in ${path.relative(nxRoot, f)}`);
    leakedKey = true;
  }
}
if (!leakedKey) ok('No hardcoded sk- API keys found in src/ or api/');

if (process.exitCode && process.exitCode !== 0) {
  process.exit(process.exitCode);
}
console.log('ALL DATA INTEGRITY CHECKS PASSED.');
