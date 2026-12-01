import { useReducedMotion } from 'motion/react';
import type { Transition } from 'motion/react';

/**
 * Token chuyển động dùng chung — một nguồn duy nhất cho toàn app.
 * Khớp bộ luật trong doc "NEXORA — Giao diện & Motion System".
 *
 * Chỉ animate: transform / opacity / filter / clip-path.
 * Không animate width, height, top, left, box-shadow (dùng pseudo-element opacity).
 */
export const ease = {
  enter: [0.16, 1, 0.3, 1] as const,
  exit: [0.4, 0, 1, 1] as const,
  morph: [0.65, 0, 0.35, 1] as const,
};

export const dur = {
  feedback: 0.12,
  hover: 0.22,
  view: 0.46,
  reveal: 0.72,
  narrative: 1.2,
};

export const spring = { type: 'spring', stiffness: 300, damping: 30 } as const;

export const t = {
  feedback: { duration: dur.feedback, ease: ease.enter } as Transition,
  hover: { duration: dur.hover, ease: ease.enter } as Transition,
  view: { duration: dur.view, ease: ease.enter } as Transition,
  reveal: { duration: dur.reveal, ease: ease.enter } as Transition,
};

/** Nav pill / tab đổi chỗ: FLIP 460ms, không tắt mở. */
export const pillTransition: Transition = { duration: dur.view, ease: ease.enter };

/** Một khối xuất hiện khi cuộn tới. */
export const reveal = {
  hidden: { opacity: 0, y: 18, filter: 'blur(6px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: t.reveal },
};

/** Cha của reveal: mỗi con lệch 70ms. */
export const deck = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.08 } },
};

/** Tiêu đề: từng dòng trượt lên trong mask. */
export const lineMask = {
  hidden: { y: '112%' },
  show: { y: '0%', transition: { duration: dur.narrative, ease: ease.enter } },
};

/** Một chỗ duy nhất khai báo khi nào coi là "đã vào khung nhìn". */
export const viewport = { once: true, amount: 0.25, margin: '0px 0px -10% 0px' } as const;

/**
 * Chuyển route: trượt dọc + blur rất nhẹ, cùng một nhịp ở mọi view.
 * Thay cho các cụm opacity/y viết tay rải rác từng component.
 */
export const routeMotion = {
  initial: { opacity: 0, y: 10, filter: 'blur(6px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  exit: { opacity: 0, y: -6, filter: 'blur(4px)' },
  transition: t.view,
};

/** Danh sách/grid: mỗi con vào sau con trước 60ms, không nảy. */
export const listStagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.04 } },
};

export const listItem = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: t.view },
};

/**
 * `?motion=1` trên URL: bật chuyển động kể cả khi hệ điều hành đang bật
 * "giảm chuyển động". Không có tham số thì vẫn theo OS như mặc định.
 */
export const motionForced = (() => {
  if (typeof window === 'undefined') return false;
  const value = new URLSearchParams(window.location.search).get('motion');
  return value === '1' || value === 'on' || value === 'true';
})();

/** Chính sách truyền cho <MotionConfig reducedMotion>. */
export const reducedMotionPolicy: 'user' | 'never' = motionForced ? 'never' : 'user';

/** Như useReducedMotion() của Motion, nhưng tôn trọng `?motion=1`. */
export function useMotionReduced(): boolean {
  const reduced = useReducedMotion();
  return motionForced ? false : Boolean(reduced);
}
