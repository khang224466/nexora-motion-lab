import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

interface CountUpProps {
  to: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  /** ms — mặc định 1150ms như nhịp narrative trong token */
  duration?: number;
}

const format = (n: number, decimals: number) =>
  n.toLocaleString('vi-VN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

/**
 * Đếm số một lần khi vào khung nhìn, chạy đúng một lần.
 * Bật "giảm chuyển động" → hiện thẳng số cuối (không effect, không nhấp nháy).
 */
export const CountUp: React.FC<CountUpProps> = ({
  to,
  decimals = 0,
  prefix = '',
  suffix = '',
  className,
  duration = 1150,
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const [value, setValue] = useState(reduce ? to : 0);
  const started = useRef(false);

  // Giữ số cuối nếu người dùng bật giảm chuyển động giữa chừng
  useEffect(() => {
    if (reduce) setValue(to);
  }, [reduce, to]);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;

    const start = () => {
      if (started.current) return;
      started.current = true;
      const t0 = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / duration);
        // ease-out bậc 3 — không nảy
        setValue(to * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
        else setValue(to);
      };
      requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          start();
          io.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    io.observe(el);

    // Lưới an toàn: phần tử luôn hiển thị (header sticky) nhưng observer không báo
    const safety = window.setTimeout(start, 900);
    return () => {
      io.disconnect();
      window.clearTimeout(safety);
    };
  }, [reduce, to, duration]);

  const final = prefix + format(to, decimals) + suffix;

  return (
    <span ref={ref} className={className} style={{ fontVariantNumeric: 'tabular-nums' }}>
      <span aria-hidden="true">{prefix + format(value, decimals) + suffix}</span>
      <span className="sr-only">{final}</span>
    </span>
  );
};
