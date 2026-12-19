import { useRef, useState } from 'react';
import { usePrefs } from '../context/PrefsContext.jsx';

/** Card that tilts toward the pointer with a moving glare. Disabled for touch and reduced motion. */
export default function TiltCard({ children, className = '', max = 9, as: Tag = 'div', ...rest }) {
  const ref = useRef(null);
  const { prefs } = usePrefs();
  const [style, setStyle] = useState({});
  const move = (e) => {
    if (prefs.reduceMotion || e.pointerType === 'touch') return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5; const py = (e.clientY - r.top) / r.height - 0.5;
    setStyle({ transform: `perspective(900px) rotateY(${px * max}deg) rotateX(${-py * max}deg) translateY(-4px)`, '--gx': `${(px + 0.5) * 100}%`, '--gy': `${(py + 0.5) * 100}%` });
  };
  return <Tag ref={ref} className={`tilt ${className}`} style={style} onPointerMove={move} onPointerLeave={() => setStyle({})} {...rest}>{children}</Tag>;
}
