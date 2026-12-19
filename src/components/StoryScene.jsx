/** Small original SVG illustrations for the story chapters. */
const Sky = ({ children }) => (
  <svg viewBox="0 0 320 200" className="story-svg" aria-hidden="true">
    <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#071b2e" /><stop offset="1" stopColor="#14503f" /></linearGradient></defs>
    <rect width="320" height="200" rx="18" fill="url(#sky)" />
    {[[30, 30], [80, 60], [250, 40], [290, 90], [200, 25], [120, 20]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.6" fill="#fff" opacity=".8" />)}
    {children}
  </svg>
);
const star = (cx, cy, s = 1) => <polygon transform={`translate(${cx} ${cy}) scale(${s})`} points="0,-18 4,-5 18,-5 7,3 11,16 0,8 -11,16 -7,3 -18,-5 -4,-5" fill="#D6B36A" style={{ filter: 'drop-shadow(0 0 8px #D6B36A)' }} />;
export default function StoryScene({ kind }) {
  switch (kind) {
    case 'star': return <Sky>{star(160, 52, 1.6)}<path d="M0 160 Q80 120 160 155 T320 150 V200 H0Z" fill="#0b2e25" /><path d="M120 158 l40 -26 l40 26 v20 h-80z" fill="#1d1a14" /><rect x="152" y="160" width="16" height="18" fill="#D6B36A" opacity=".85" /></Sky>;
    case 'calendar': return <Sky><rect x="100" y="50" width="120" height="110" rx="12" fill="#FFF9F0" /><rect x="100" y="50" width="120" height="28" rx="12" fill="#9D3547" /><text x="160" y="132" textAnchor="middle" fontFamily="Fraunces, serif" fontSize="48" fontWeight="700" fill="#123C32">25</text></Sky>;
    case 'candle': return <Sky>{[0, 1, 2, 3].map((i) => <g key={i}><rect x={80 + i * 50} y="100" width="18" height="60" rx="3" fill={i === 3 ? '#9D3547' : '#FFF9F0'} /><ellipse cx={89 + i * 50} cy="90" rx="6" ry="11" fill="#D6B36A" style={{ filter: 'drop-shadow(0 0 8px #D6B36A)' }} /></g>)}</Sky>;
    case 'globe': return <Sky><circle cx="160" cy="100" r="62" fill="#14503f" stroke="#D6B36A" strokeWidth="2" /><ellipse cx="160" cy="100" rx="28" ry="62" fill="none" stroke="#D6B36A" opacity=".6" /><line x1="98" y1="100" x2="222" y2="100" stroke="#D6B36A" opacity=".6" /><path d="M110 70 Q160 84 210 70M110 130 Q160 116 210 130" fill="none" stroke="#D6B36A" opacity=".6" />{star(160, 24, 0.7)}</Sky>;
    default: return <Sky><path d="M160 150 C80 100 100 50 135 62 C150 68 158 82 160 90 C162 82 170 68 185 62 C220 50 240 100 160 150Z" fill="#B8354F" style={{ filter: 'drop-shadow(0 0 14px #B8354F)' }} /></Sky>;
  }
}
