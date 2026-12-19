import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import Button from '../Button.jsx';
import { QUIZ } from '../../content/festive.js';
import { usePrefs } from '../../context/PrefsContext.jsx';
import { fireConfetti } from '../../utils/confetti.js';

const ROUND = 5;
const shuffle = (a) => [...a].sort(() => Math.random() - 0.5);
const newRound = () => shuffle(QUIZ).slice(0, ROUND).map((q) => ({ ...q, opts: shuffle(q.a.map((t, i) => ({ t, ok: i === q.c }))) }));

export default function SantaQuiz({ best, onScore }) {
  const [qs, setQs] = useState(newRound);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const { play } = usePrefs();
  const finished = i >= ROUND;

  const choose = (idx) => {
    if (picked !== null) return;
    setPicked(idx);
    const ok = qs[i].opts[idx].ok; if (ok) setScore((s) => s + 1); play(ok ? 'good' : 'bad');
  };
  const next = () => {
    if (i + 1 >= ROUND) { const final = score; onScore(final); if (final >= 4) { fireConfetti({ count: 120 }); play('win'); } }
    setI(i + 1); setPicked(null);
  };
  const reset = () => { setQs(newRound()); setI(0); setPicked(null); setScore(0); };

  if (finished) return (
    <div className="game-panel center-text"><h3>You scored {score} / {ROUND}</h3><p className="muted">{score === ROUND ? 'A true Christmas scholar!' : score >= 3 ? 'Well done, Santa\'s helper!' : 'Every question teaches us something. Try again!'}</p><p className="small muted">Best: {Math.max(best, score)} / {ROUND}</p><Button variant="gold" icon={RotateCcw} onClick={reset}>Play again</Button></div>
  );
  const q = qs[i];
  return (
    <div className="game-panel">
      <div className="game-hud"><span>Question <strong>{i + 1}/{ROUND}</strong></span><span>Score <strong>{score}</strong></span><span>Best <strong>{best}/{ROUND}</strong></span></div>
      <AnimatePresence mode="wait">
        <motion.div key={i} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }}>
          <h3 className="quiz-q">{q.q}</h3>
          <div className="quiz-opts">
            {q.opts.map((o, idx) => (
              <button key={o.t} className={`quiz-opt ${picked !== null ? (o.ok ? 'correct' : idx === picked ? 'wrong' : '') : ''}`} onClick={() => choose(idx)} disabled={picked !== null}>{o.t}</button>
            ))}
          </div>
          {picked !== null && <div className="quiz-why" role="status"><p>{q.opts[picked].ok ? 'Correct! ' : 'Not quite. '}{q.why}</p><Button size="sm" onClick={next}>{i + 1 >= ROUND ? 'See my score' : 'Next question'}</Button></div>}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
