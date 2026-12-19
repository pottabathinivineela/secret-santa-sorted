import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Bell, Candy, Cookie, Gift, Heart, Snowflake, Sparkles, Star, TreePine, RotateCcw } from 'lucide-react';
import Button from '../Button.jsx';
import { usePrefs } from '../../context/PrefsContext.jsx';
import { fireConfetti } from '../../utils/confetti.js';

const ICONS = [Gift, TreePine, Star, Bell, Snowflake, Candy, Heart, Cookie, Sparkles];
const deal = () => { const set = ICONS.slice(0, 8).flatMap((I, i) => [{ id: `${i}a`, k: i, I }, { id: `${i}b`, k: i, I }]); return set.sort(() => Math.random() - 0.5); };

export default function MemoryMatch({ best, onScore }) {
  const [cards, setCards] = useState(deal);
  const [open, setOpen] = useState([]);
  const [done, setDone] = useState([]);
  const [moves, setMoves] = useState(0);
  const [secs, setSecs] = useState(0);
  const [running, setRunning] = useState(false);
  const { play } = usePrefs();
  const won = done.length === cards.length;

  useEffect(() => { if (!running || won) return undefined; const t = setInterval(() => setSecs((s) => s + 1), 1000); return () => clearInterval(t); }, [running, won]);
  useEffect(() => { if (won && moves) { onScore(moves); fireConfetti({ count: 120 }); play('win'); } /* eslint-disable-next-line */ }, [won]);

  const flip = (c) => {
    if (open.length === 2 || open.includes(c.id) || done.includes(c.id)) return;
    setRunning(true); play('flip');
    const next = [...open, c.id]; setOpen(next);
    if (next.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = next.map((id) => cards.find((x) => x.id === id));
      if (a.k === b.k) { setTimeout(() => { setDone((d) => [...d, a.id, b.id]); setOpen([]); play('good'); }, 450); }
      else setTimeout(() => setOpen([]), 800);
    }
  };
  const reset = () => { setCards(deal()); setOpen([]); setDone([]); setMoves(0); setSecs(0); setRunning(false); };
  const shown = useMemo(() => new Set([...open, ...done]), [open, done]);

  return (
    <div className="game-panel">
      <div className="game-hud"><span>Moves <strong>{moves}</strong></span><span>Time <strong>{secs}s</strong></span><span>Best <strong>{best ? `${best} moves` : '—'}</strong></span></div>
      <div className="memory-grid">
        {cards.map((c) => (
          <button key={c.id} className="mem-card" onClick={() => flip(c)} aria-label={shown.has(c.id) ? 'Matched or flipped card' : 'Face-down card'} disabled={done.includes(c.id)}>
            <motion.div className="mem-inner" animate={{ rotateY: shown.has(c.id) ? 180 : 0 }} transition={{ duration: 0.4 }}>
              <span className="mem-face mem-back"><Snowflake size={22} /></span>
              <span className={`mem-face mem-front ${done.includes(c.id) ? 'matched' : ''}`}><c.I size={28} /></span>
            </motion.div>
          </button>
        ))}
      </div>
      {won && <div className="game-win"><h3>All matched in {moves} moves!</h3><p className="muted">{moves <= best || !best ? 'That\'s your best yet.' : 'Try for fewer moves.'}</p></div>}
      <div className="btn-row center"><Button variant="secondary" icon={RotateCcw} onClick={reset}>{won ? 'Play again' : 'Restart'}</Button></div>
    </div>
  );
}
