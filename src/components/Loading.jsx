/** Animated skeleton placeholder. */
export default function Loading({ text = 'Loading…', cards = 3 }) {
  return (
    <div className="container page-pad" role="status" aria-label={text}>
      <div className="skeleton sk-title" /><div className="skeleton sk-line" />
      <div className="grid grid-3" style={{ marginTop: '2rem' }}>{Array.from({ length: cards }, (_, i) => <div key={i} className="skeleton sk-card" />)}</div>
    </div>
  );
}
