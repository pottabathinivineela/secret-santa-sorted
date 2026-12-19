import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { WISHES } from '../content/festive.js';
import { fireConfetti } from '../utils/confetti.js';
import { usePrefs } from '../context/PrefsContext.jsx';

/** Landing-page gift: peeks on hover, opens on click (or Enter/Space) to reveal a random festive wish. */
export default function GiftBoxOpen() {
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState(false);
  const [wish, setWish] = useState(WISHES[0]);
  const { play } = usePrefs();
  const toggle = () => {
    if (!open) { setWish(WISHES[Math.floor(Math.random() * WISHES.length)]); fireConfetti({ count: 90, x: 0.5, y: 0.5 }); play('good'); }
    setOpen(!open);
  };
  return (
    <div className="giftbox-wrap">
      <button type="button" className="giftbox" onClick={toggle} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} aria-pressed={open} aria-label={open ? 'Close the gift box' : 'Open the gift box for a surprise'}>
        <AnimatePresence>
          {open && (
            <motion.div className="surprise" initial={{ opacity: 0, y: 20, scale: 0.8 }} animate={{ opacity: 1, y: -78, scale: 1 }} exit={{ opacity: 0, y: 10 }} transition={{ type: 'spring', stiffness: 160, damping: 14 }}>
              <span className="sparkle">✦</span><p>{wish}</p>
            </motion.div>
          )}
        </AnimatePresence>
        <motion.div className="gb-lid" animate={{ rotateX: open ? -115 : hover ? -16 : 0, y: open ? -6 : 0 }} transition={{ type: 'spring', stiffness: 120, damping: 12 }}>
          <i className="gb-bow" />
        </motion.div>
        <div className="gb-body"><i className="gb-ribbon-v" /><i className="gb-ribbon-h" /></div>
      </button>
      <p className="giftbox-hint">{open ? 'Click to close' : 'Psst… open me'}</p>
    </div>
  );
}
