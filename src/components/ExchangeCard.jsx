import { CalendarDays, Users, Wallet } from 'lucide-react';
import Button from './Button.jsx';
import StatusBadge from './StatusBadge.jsx';
import TiltCard from './TiltCard.jsx';
import useCountdown from '../hooks/useCountdown.js';
import { GIFT_STEPS } from '../services/constants.js';
import { formatDate, formatMoney } from '../utils/dateUtils.js';

export default function ExchangeCard({ ex }) {
  const c = useCountdown(ex.date);
  const pct = ex.participantCount ? Math.round((ex.readyCount / ex.participantCount) * 100) : 0;
  const giftPct = (GIFT_STEPS.indexOf(ex.myGiftStatus) / (GIFT_STEPS.length - 1)) * 100;
  return (
    <TiltCard as="article" className="card exchange-card">
      <div className="row-between"><StatusBadge status={ex.status} /><StatusBadge status={ex.role} /></div>
      <h3>{ex.name}</h3>
      <ul className="meta-list">
        <li><Users size={16} aria-hidden="true" />{ex.participantCount} participants</li>
        <li><Wallet size={16} aria-hidden="true" />Budget {formatMoney(ex.budget, ex.currency)}</li>
        <li><CalendarDays size={16} aria-hidden="true" />{formatDate(ex.date)} · {c.past ? 'today or past' : `${c.days}d ${c.hours}h to go`}</li>
      </ul>
      {ex.status !== 'drawn' ? (
        <div><div className="row-between small muted"><span>Everyone ready</span><span>{ex.readyCount}/{ex.participantCount}</span></div><div className="progress"><span style={{ width: `${pct}%` }} /></div></div>
      ) : (
        <div><div className="row-between small muted"><span>My gift: {ex.myGiftStatus}</span></div><div className="progress"><span style={{ width: `${giftPct}%` }} /></div></div>
      )}
      <Button to={`/exchange/${ex.id}`} variant="secondary">{ex.role === 'Organizer' ? 'Manage exchange' : 'View exchange'}</Button>
    </TiltCard>
  );
}
