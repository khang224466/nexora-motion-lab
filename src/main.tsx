import {createRoot} from 'react-dom/client';
import {MotionConfig} from 'motion/react';
import App from './App.tsx';
import {motionForced, reducedMotionPolicy} from './motion';
import './index.css';

// `?motion=1` — ép bật chuyển động và bỏ qua lớp chặn CSS trong index.css.
if (motionForced) document.documentElement.classList.add('force-motion');

createRoot(document.getElementById('root')!).render(
  <MotionConfig reducedMotion={reducedMotionPolicy}>
    <App />
  </MotionConfig>
);
