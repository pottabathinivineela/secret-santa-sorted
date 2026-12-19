import { AnimatePresence, motion } from 'framer-motion';
import useCountdown from '../hooks/useCountdown.js';

const Unit = ({ value, label }) => (
  <div className="cd-unit">
    <div className="cd-num"><AnimatePresence mode="popLayout"><motion.span key={value} initial={{ y: -14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 14, opacity: 0 }} transition={{ duration: 0.25 }}>{String(value).padStart(2, '0')}</motion.span></AnimatePresence></div>
    <span>{label}</span>
  </div>
);
/** Ticking countdown to an ISO date (yyyy-mm-dd). */
export default function Countdown({ date, label, compact }) {
  const c = useCountdown(date);
  if (c.past) return <p className="cd-done">{label ? `${label}: ` : ''}the day is here!</p>;
  return (
    <div className={`countdown-tiles ${compact ? 'compact' : ''}`} role="timer" aria-label={`${label || 'Countdown'}: ${c.days} days, ${c.hours} hours, ${c.minutes} minutes`}>
      <Unit value={c.days} label="days" /><Unit value={c.hours} label="hours" /><Unit value={c.minutes} label="min" /><Unit value={c.seconds} label="sec" />
    </div>
  );
}
