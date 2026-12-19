import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Music, Settings, VolumeX } from 'lucide-react';
import { usePrefs } from '../context/PrefsContext.jsx';

const Switch = ({ label, checked, onChange }) => (
  <label className="switch"><span>{label}</span><input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} /><i /></label>
);
export default function PrefsMenu() {
  const { prefs, set } = usePrefs();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const close = (e) => { if (e.key === 'Escape' || (e.type === 'mousedown' && !ref.current?.contains(e.target))) setOpen(false); };
    document.addEventListener('mousedown', close); document.addEventListener('keydown', close);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', close); };
  }, []);
  return (
    <div className="prefs" ref={ref}>
      <button className="icon-btn" onClick={() => set({ music: !prefs.music })} aria-pressed={prefs.music} aria-label={prefs.music ? 'Mute ambient music' : 'Play soft ambient music (off by default)'} title="Ambient music">
        {prefs.music ? <Music size={18} /> : <VolumeX size={18} />}
      </button>
      <button className="icon-btn" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Experience settings"><Settings size={18} /></button>
      <AnimatePresence>
        {open && (
          <motion.div className="prefs-pop" initial={{ opacity: 0, y: -8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8 }}>
            <strong>Experience</strong>
            <Switch label="Reduce motion" checked={prefs.reduceMotion} onChange={(v) => set({ reduceMotion: v })} />
            <Switch label="Sound effects" checked={prefs.sound} onChange={(v) => set({ sound: v })} />
            <Switch label="Festive pop-ups" checked={prefs.popups} onChange={(v) => set({ popups: v })} />
            <small className="muted">Music and sounds are off until you turn them on.</small>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
