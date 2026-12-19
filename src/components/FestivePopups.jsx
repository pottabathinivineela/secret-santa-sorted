import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Gift, Heart, Lightbulb, Sparkles, X } from 'lucide-react';
import { usePrefs } from '../context/PrefsContext.jsx';
import { FUN_FACTS, GIFT_TIPS, KINDNESS_ACTS, LUCKY, WISHES } from '../content/festive.js';
import { nextChristmas } from '../hooks/useCountdown.js';
import { countdown } from '../utils/dateUtils.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const today = () => new Date().toISOString().slice(0, 10);
const QUIET = ['/my-secret-santa', '/play', '/login', '/register', '/create-exchange', '/join-exchange'];

function build(kind) {
  if (kind === 'daily') { localStorage.setItem('sss_daily_v1', today()); const l = pick(LUCKY); return { icon: Sparkles, title: `Today's surprise · ${l.kind}`, text: l.text }; }
  if (kind === 'wish') return { icon: Heart, title: 'A Christmas wish', text: pick(WISHES) };
  if (kind === 'fact') return { icon: Sparkles, title: 'Around the world', text: pick(FUN_FACTS) };
  if (kind === 'kindness') { const a = pick(KINDNESS_ACTS); return { icon: Heart, title: 'Kindness challenge', text: `${a.title}. ${a.detail}`, cta: ['/kindness', 'Hang an ornament'] }; }
  if (kind === 'tip') return { icon: Gift, title: 'Gift-giving inspiration', text: pick(GIFT_TIPS) };
  if (kind === 'countdown') {
    const c = countdown(nextChristmas());
    if (c.past) return null;
    return { icon: Lightbulb, title: 'Countdown', text: c.days === 0 ? 'Christmas is today. Make someone smile!' : `${c.days} ${c.days === 1 ? 'day' : 'days'} until Christmas. Plenty of time to make someone feel remembered.` };
  }
  return null;
}
const ORDER = ['wish', 'countdown', 'fact', 'kindness', 'tip'];

/** Non-intrusive, dismissible nudges. Max 4 per visit, never on the reveal, games or forms. Can be turned off in settings. */
export default function FestivePopups() {
  const { prefs, set } = usePrefs();
  const { pathname } = useLocation();
  const [item, setItem] = useState(null);
  const shown = useRef(0);
  const idx = useRef(Math.floor(Math.random() * ORDER.length));
  const quiet = QUIET.some((p) => pathname.startsWith(p));

  useEffect(() => {
    if (!prefs.popups || quiet) { setItem(null); return undefined; }
    if (item) { const t = setTimeout(() => setItem(null), 15000); return () => clearTimeout(t); }
    if (shown.current >= 4) return undefined;
    const t = setTimeout(() => {
      const daily = localStorage.getItem('sss_daily_v1') !== today();
      const next = build(daily ? 'daily' : ORDER[idx.current++ % ORDER.length]);
      if (next) { shown.current += 1; setItem(next); }
    }, shown.current === 0 ? 14000 : 70000);
    return () => clearTimeout(t);
  }, [prefs.popups, quiet, item, pathname]);

  const Icon = item?.icon;
  return (
    <AnimatePresence>
      {item && (
        <motion.aside className="festive-pop" role="status" aria-live="polite" initial={{ opacity: 0, y: 30, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20 }}>
          <button className="pop-x" onClick={() => setItem(null)} aria-label="Dismiss"><X size={14} /></button>
          <div className="pop-icon"><Icon size={18} aria-hidden="true" /></div>
          <div><strong>{item.title}</strong><p>{item.text}</p>
            <div className="pop-actions">
              {item.cta && <a href={item.cta[0]}>{item.cta[1]}</a>}
              <button onClick={() => set({ popups: false })}>Turn off pop-ups</button>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
