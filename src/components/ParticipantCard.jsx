import { Check, Clock } from 'lucide-react';
import StatusBadge from './StatusBadge.jsx';

export default function ParticipantCard({ p, showReadiness }) {
  const initials = p.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  return (
    <div className="participant">
      <span className="avatar" aria-hidden="true">{initials}</span>
      <div className="participant-main">
        <strong>{p.name}{p.isMe ? ' (you)' : ''}</strong>
        {p.role === 'Organizer' && <StatusBadge status="Organizer" />}
      </div>
      {showReadiness && (
        <div className="ready-chips">
          <span className={`chip ${p.wishlistDone ? 'chip-ok' : ''}`}>{p.wishlistDone ? <Check size={13} /> : <Clock size={13} />}Wishlist</span>
          <span className={`chip ${p.restrictionsDone ? 'chip-ok' : ''}`}>{p.restrictionsDone ? <Check size={13} /> : <Clock size={13} />}Restrictions</span>
        </div>
      )}
    </div>
  );
}
