import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';
import Button from '../Button.jsx';
import { usePrefs } from '../../context/PrefsContext.jsx';
import { fireConfetti } from '../../utils/confetti.js';

const TIME = 30;
/** Catch falling presents (+1), golden ones (+3), avoid coal (-2). Drag, use arrow keys, or the on-screen buttons. */
export default function CatchTheGifts({ best, onScore }) {
  const canvas = useRef(null);
  const game = useRef(null);
  const { play, prefs } = usePrefs();
  const [phase, setPhase] = useState('ready');
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(TIME);
  const [fresh, setFresh] = useState(false);

  const stop = useCallback(() => { cancelAnimationFrame(game.current?.raf); }, []);
  const start = () => {
    const c = canvas.current; const ctx = c.getContext('2d');
    const w = c.clientWidth; const h = c.clientHeight; const dpr = Math.min(devicePixelRatio || 1, 2);
    c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const g = { x: w / 2, dir: 0, items: [], score: 0, t0: performance.now(), last: performance.now(), spawn: 0, w, h, raf: 0 };
    game.current = g; setScore(0); setLeft(TIME); setPhase('play'); setFresh(false);
    const loop = (now) => {
      const dt = Math.min(0.05, (now - g.last) / 1000); g.last = now;
      const elapsed = (now - g.t0) / 1000; const rem = Math.max(0, TIME - elapsed);
      g.x = Math.max(34, Math.min(w - 34, g.x + g.dir * 420 * dt));
      g.spawn -= dt;
      if (g.spawn <= 0) { const r = Math.random(); g.items.push({ x: 20 + Math.random() * (w - 40), y: -20, v: 110 + Math.random() * 110 + elapsed * 3, type: r < 0.15 ? 'coal' : r < 0.25 ? 'gold' : 'gift', rot: Math.random() }); g.spawn = 0.55 - Math.min(0.3, elapsed / 100); }
      ctx.clearRect(0, 0, w, h);
      g.items = g.items.filter((it) => {
        it.y += it.v * dt;
        const caught = it.y > h - 52 && it.y < h - 16 && Math.abs(it.x - g.x) < 40;
        if (caught) { const d = it.type === 'coal' ? -2 : it.type === 'gold' ? 3 : 1; g.score = Math.max(0, g.score + d); setScore(g.score); play(d < 0 ? 'bad' : 'pop'); return false; }
        if (it.y > h + 20) return false;
        if (it.type === 'coal') { ctx.fillStyle = '#2a2a2a'; ctx.beginPath(); ctx.arc(it.x, it.y, 11, 0, 7); ctx.fill(); }
        else { ctx.fillStyle = it.type === 'gold' ? '#D6B36A' : '#9D3547'; ctx.fillRect(it.x - 12, it.y - 12, 24, 24); ctx.fillStyle = it.type === 'gold' ? '#9D3547' : '#D6B36A'; ctx.fillRect(it.x - 2, it.y - 12, 4, 24); ctx.fillRect(it.x - 12, it.y - 2, 24, 4); }
        return true;
      });
      ctx.fillStyle = '#FFF9F0'; ctx.beginPath(); ctx.roundRect(g.x - 38, h - 38, 76, 24, 10); ctx.fill();
      ctx.fillStyle = '#123C32'; ctx.fillRect(g.x - 38, h - 38, 76, 6);
      setLeft(Math.ceil(rem));
      if (rem <= 0) { setPhase('over'); const isBest = g.score > best; setFresh(isBest); onScore(g.score); if (isBest && g.score > 0) { fireConfetti({ count: 100 }); play('win'); } return; }
      g.raf = requestAnimationFrame(loop);
    };
    g.raf = requestAnimationFrame(loop);
  };
  useEffect(() => stop, [stop]);
  useEffect(() => {
    const down = (e) => { if (!game.current) return; if (e.key === 'ArrowLeft') game.current.dir = -1; if (e.key === 'ArrowRight') game.current.dir = 1; };
    const up = (e) => { if (game.current && ['ArrowLeft', 'ArrowRight'].includes(e.key)) game.current.dir = 0; };
    window.addEventListener('keydown', down); window.addEventListener('keyup', up);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); };
  }, []);
  const drag = (e) => { if (!game.current) return; game.current.x = e.clientX - canvas.current.getBoundingClientRect().left; };
  const hold = (d) => ({ onPointerDown: () => { if (game.current) game.current.dir = d; }, onPointerUp: () => { if (game.current) game.current.dir = 0; }, onPointerLeave: () => { if (game.current) game.current.dir = 0; } });

  return (
    <div className="game-panel">
      <div className="game-hud"><span>Score <strong>{score}</strong></span><span>Time <strong>{left}s</strong></span><span>Best <strong>{best}</strong></span></div>
      <div className="game-stage">
        <canvas ref={canvas} className="catch-canvas" onPointerMove={drag} onPointerDown={drag} style={{ touchAction: 'none' }} aria-label="Catch the Gifts play area" />
        {phase !== 'play' && (
          <div className="game-overlay">
            {phase === 'over' && <><h3>{fresh && score > 0 ? 'New best!' : 'Time\'s up!'}</h3><p>You caught {score} points of Christmas cheer.</p></>}
            {phase === 'ready' && <><h3>Catch the Gifts</h3><p>Catch presents (+1) and golden gifts (+3). Dodge the coal (−2). {prefs.reduceMotion ? 'Reduced motion is on, but this game still needs movement; it is optional.' : ''}</p></>}
            <Button variant="gold" icon={phase === 'over' ? RotateCcw : undefined} onClick={start}>{phase === 'over' ? 'Play again' : 'Start'}</Button>
          </div>
        )}
      </div>
      <div className="pad-buttons" aria-hidden={phase !== 'play'}>
        <button {...hold(-1)} aria-label="Move left"><ArrowLeft /></button><button {...hold(1)} aria-label="Move right"><ArrowRight /></button>
      </div>
      <p className="small muted center-text">Drag, use ← → keys, or hold the buttons. Best score is saved on this device only.</p>
    </div>
  );
}
