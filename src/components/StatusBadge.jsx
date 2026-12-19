const MAP = {
  open: ['Open for joining', 'badge-green'], closed: ['Registration closed', 'badge-gold'], drawn: ['Draw complete', 'badge-burgundy'],
  Organizer: ['Organizer', 'badge-gold'], Participant: ['Participant', 'badge-gray'],
  done: ['Done', 'badge-green'], pending: ['Pending', 'badge-gray'],
};
export default function StatusBadge({ status, label }) {
  const [text, cls] = MAP[status] || [status, 'badge-gray'];
  return <span className={`badge ${cls}`}>{label || text}</span>;
}
