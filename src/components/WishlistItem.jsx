import { ExternalLink, Pencil, Trash2 } from 'lucide-react';
import { formatMoney } from '../utils/dateUtils.js';

export default function WishlistItem({ item, currency, onEdit, onDelete }) {
  return (
    <li className="wish-item">
      <div className="wish-main">
        <div className="row-between">
          <strong>{item.name}</strong>
          <span className={`prio prio-${item.priority.toLowerCase()}`}>{item.priority}</span>
        </div>
        {item.description && <p className="muted">{item.description}</p>}
        <div className="wish-meta">
          <span className="chip">{item.category}</span>
          {item.price !== '' && item.price != null && <span className="chip">≈ {formatMoney(item.price, currency)}</span>}
          {item.url && <a className="chip chip-link" href={item.url} target="_blank" rel="noreferrer noopener"><ExternalLink size={13} />Product link</a>}
        </div>
      </div>
      {(onEdit || onDelete) && (
        <div className="wish-actions">
          {onEdit && <button className="icon-btn" onClick={() => onEdit(item)} aria-label={`Edit ${item.name}`}><Pencil size={16} /></button>}
          {onDelete && <button className="icon-btn danger" onClick={() => onDelete(item)} aria-label={`Delete ${item.name}`}><Trash2 size={16} /></button>}
        </div>
      )}
    </li>
  );
}
