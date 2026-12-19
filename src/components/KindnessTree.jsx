import { motion } from 'framer-motion';

const COLORS = ['#B8354F', '#D6B36A', '#9fd3e8', '#E4C98B', '#d94b66', '#fff6df'];
const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
/** A flat SVG tree. Each ornament is one real kind act saved to your account. */
export default function KindnessTree({ ornaments }) {
  return (
    <svg className="kind-tree" viewBox="0 0 300 380" role="img" aria-label={`Christmas tree with ${ornaments.length} kindness ornaments`}>
      <defs><linearGradient id="kt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a8a64" /><stop offset="1" stopColor="#0c4130" /></linearGradient></defs>
      <polygon points="150,18 235,130 65,130" fill="url(#kt)" /><polygon points="150,80 258,220 42,220" fill="url(#kt)" /><polygon points="150,150 280,320 20,320" fill="url(#kt)" />
      <rect x="132" y="318" width="36" height="42" rx="4" fill="#6b3f26" />
      <polygon points="150,2 156,16 172,16 159,25 164,40 150,31 136,40 141,25 128,16 144,16" fill="#D6B36A" className="kt-star" />
      {ornaments.map((o, i) => {
        const h = hash(o.id); const row = 0.14 + ((h % 1000) / 1000) * 0.74;
        const y = 40 + row * 270; const half = 12 + row * 118;
        const x = 150 + (((h >> 10) % 1000) / 1000 - 0.5) * 2 * half * 0.82;
        const c = COLORS[h % COLORS.length];
        return (
          <motion.g key={o.id} initial={{ y: -60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 90, damping: 9, delay: Math.min(i, 12) * 0.03 }}>
            <circle cx={x} cy={y} r="7.5" fill={c} className="kt-orn" style={{ filter: `drop-shadow(0 0 5px ${c})`, animationDelay: `${(i % 6) * 0.4}s` }} />
            <circle cx={x - 2.5} cy={y - 2.5} r="2" fill="#fff" opacity=".8" />
          </motion.g>
        );
      })}
    </svg>
  );
}
