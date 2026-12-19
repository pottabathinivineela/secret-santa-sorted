import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Gift, RotateCcw } from 'lucide-react';
import Button from '../Button.jsx';
import { LUCKY } from '../../content/festive.js';
import { usePrefs } from '../../context/PrefsContext.jsx';
import { fireConfetti } from '../../utils/confetti.js';

/** A surprise box: a festive message, a small challenge, or a fun fact. */
export default function LuckyGiftBox({ best, onScore }) {
  const [item, setItem] = useState(null);
  const [opened, setOpened] = useState(0);
  const { play } = usePrefs();
  const open = () => { const next = LUCKY[Math.floor(Math.random() * LUCKY.length)]; setItem(next); setOpened((n) => n + 1); onScore(Math.max(best, opened + 1)); fireConfetti({ count: 80, y: 0.5 }); play('good'); };
  return (
    <div className="game-panel center-text">
      <div className="game-hud"><span>Opened today <strong>{opened}</strong></span><span>Most in one visit <strong>{Math.max(best, opened)}</strong></span></div>
      <motion.button className="lucky-box" onClick={open} whileHover={{ scale: 1.05, rotate: -2 }} whileTap={{ scale: 0.95 }} aria-label="Open a surprise gift box"><Gift size={72} /></motion.button>
      <AnimatePresence mode="wait">
        {item ? <motion.div key={item.text} className="lucky-result" initial={{ opacity: 0, y: 14, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }}><span className="badge badge-gold">{item.kind}</span><p>{item.text}</p></motion.div> : <p className="muted">Tap the box to reveal a message, a challenge, or a fun fact.</p>}
      </AnimatePresence>
      {item && <Button variant="secondary" icon={RotateCcw} onClick={open}>Open another</Button>}
    </div>
  );
}
