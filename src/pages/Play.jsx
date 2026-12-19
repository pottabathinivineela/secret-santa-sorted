import { useState } from 'react';
import { Gift, HelpCircle, LayoutGrid, Volume2, VolumeX, Zap } from 'lucide-react';
import CatchTheGifts from '../components/games/CatchTheGifts.jsx';
import MemoryMatch from '../components/games/MemoryMatch.jsx';
import SantaQuiz from '../components/games/SantaQuiz.jsx';
import LuckyGiftBox from '../components/games/LuckyGiftBox.jsx';
import { usePrefs } from '../context/PrefsContext.jsx';

const KEY = 'sss_scores_v1'; // personal bests on THIS device (game convenience only)
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
const GAMES = [['catch', 'Catch the Gifts', Zap, CatchTheGifts, 'high'], ['memory', 'Memory Match', LayoutGrid, MemoryMatch, 'low'], ['quiz', "Santa's Quiz", HelpCircle, SantaQuiz, 'high'], ['lucky', 'Lucky Gift Box', Gift, LuckyGiftBox, 'high']];

export default function Play() {
  const [active, setActive] = useState('catch');
  const [scores, setScores] = useState(read);
  const { prefs, set } = usePrefs();
  const save = (id, mode) => (v) => setScores((s) => {
    const cur = s[id] || 0; const better = mode === 'low' ? (!cur || v < cur) : v > cur;
    if (!better) return s;
    const next = { ...s, [id]: v }; try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage unavailable */ } return next;
  });
  const [, , , Game, mode] = GAMES.find((g) => g[0] === active);
  return (
    <div className="container page-pad">
      <div className="row-between wrap"><div><h1>Festive games</h1><p className="muted">Optional fun while you wait for the big reveal. Best scores are saved on this device.</p></div>
        <button className="chip chip-btn" onClick={() => set({ sound: !prefs.sound })} aria-pressed={prefs.sound}>{prefs.sound ? <Volume2 size={14} /> : <VolumeX size={14} />} Sound {prefs.sound ? 'on' : 'off'}</button></div>
      <div className="tabs" role="tablist">
        {GAMES.map(([id, label, Icon]) => <button key={id} role="tab" aria-selected={active === id} className={`tab ${active === id ? 'active' : ''}`} onClick={() => setActive(id)}><Icon size={15} aria-hidden="true" /> {label}</button>)}
      </div>
      <div className="card game-card"><Game key={active} best={scores[active] || 0} onScore={save(active, mode)} /></div>
    </div>
  );
}
