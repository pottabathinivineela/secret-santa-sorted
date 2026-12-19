import { useEffect, useRef } from 'react';
import { usePrefs } from '../context/PrefsContext.jsx';

/** Three depth layers of snow (far = small and faint, near = large and bright). Paused when the tab is hidden; off when motion is reduced. */
export default function SnowCanvas() {
  const ref = useRef(null);
  const { prefs } = usePrefs();
  useEffect(() => {
    if (prefs.reduceMotion) return undefined;
    const c = ref.current; const ctx = c.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0; let h = 0; let raf = 0; let flakes = [];
    const make = (anywhere) => {
      const l = Math.random(); const d = l < 0.5 ? 0 : l < 0.85 ? 1 : 2; const j = 0.7 + Math.random() * 0.6;
      return { x: Math.random() * w, y: anywhere ? Math.random() * h : -10, r: [1.2, 2.2, 3.8][d] * j, vy: [0.25, 0.6, 1.2][d] * j, a: [0.35, 0.6, 0.9][d], ph: Math.random() * 6.28, sw: [0.3, 0.6, 1][d], d };
    };
    const resize = () => {
      w = window.innerWidth; h = window.innerHeight; c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      flakes = Array.from({ length: Math.round(Math.min(130, w / 11)) }, () => make(true));
    };
    const frame = () => {
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += f.vy; f.ph += 0.012; f.x += Math.sin(f.ph) * f.sw;
        if (f.y > h + 10) Object.assign(f, make(false));
        ctx.globalAlpha = f.a; ctx.fillStyle = '#fff'; ctx.shadowColor = '#cfe9f5'; ctx.shadowBlur = f.d === 2 ? 8 : 0;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    };
    const onVis = () => { cancelAnimationFrame(raf); if (!document.hidden) raf = requestAnimationFrame(frame); };
    resize(); raf = requestAnimationFrame(frame);
    window.addEventListener('resize', resize); document.addEventListener('visibilitychange', onVis);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); document.removeEventListener('visibilitychange', onVis); };
  }, [prefs.reduceMotion]);
  return <canvas ref={ref} className="snow" aria-hidden="true" />;
}
