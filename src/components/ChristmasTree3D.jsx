import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

/** A CSS-3D Christmas tree: layered cones built from rotated slices, glowing ornaments, twinkling lights, presents. No external assets. */
const LAYERS = [{ w: 150, h: 130, top: 46 }, { w: 210, h: 150, top: 118 }, { w: 270, h: 170, top: 200 }, { w: 330, h: 180, top: 292 }];
const BAUBLES = ['#B8354F', '#D6B36A', '#9fd3e8', '#E4C98B', '#d94b66', '#fff6df'];
const SLICE_ANGLES = [0, 60, 120];

const Present = ({ x, size, color, ribbon, rot }) => (
  <div className="present" style={{ left: x, width: size, height: size, '--s': `${size}px`, '--c': color, '--r': ribbon, transform: `rotateY(${rot}deg)` }}>
    {['front', 'back', 'left', 'right', 'top'].map((f) => <i key={f} className={`face ${f}`} />)}
  </div>
);

export default function ChristmasTree3D() {
  const mx = useMotionValue(0); const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 16 }); const sy = useSpring(my, { stiffness: 60, damping: 16 });
  const rotY = useTransform(sx, [-1, 1], [-18, 18]); const rotX = useTransform(sy, [-1, 1], [10, -10]);
  const onMove = (e) => { const r = e.currentTarget.getBoundingClientRect(); mx.set(((e.clientX - r.left) / r.width - 0.5) * 2); my.set(((e.clientY - r.top) / r.height - 0.5) * 2); };
  const onLeave = () => { mx.set(0); my.set(0); };
  return (
    <div className="tree-scene" onPointerMove={onMove} onPointerLeave={onLeave} aria-hidden="true">
      <div className="tree-glow" />
      <motion.div className="tree-rig" style={{ rotateY: rotY, rotateX: rotX }}>
        <div className="tree3d">
          <svg className="tree-star" viewBox="-20 -20 40 40"><polygon points="0,-18 4,-5 18,-5 7,3 11,16 0,8 -11,16 -7,3 -18,-5 -4,-5" fill="#E4C98B" /></svg>
          {LAYERS.map((L, i) => SLICE_ANGLES.map((a, j) => (
            <div key={`${i}-${a}`} className="tree-slice" style={{ width: L.w, height: L.h, top: L.top, transform: `translateX(-50%) rotateY(${a}deg)`, filter: `brightness(${0.85 + j * 0.12})` }}>
              {[0, 1, 2].map((k) => {
                const seed = i * 7 + j * 3 + k;
                return <span key={k} className="bauble" style={{ left: `${36 + ((seed * 37) % 28)}%`, top: `${58 + ((seed * 23) % 32)}%`, background: `radial-gradient(circle at 30% 30%, #fff 0 10%, ${BAUBLES[seed % BAUBLES.length]} 40%)`, boxShadow: `0 0 12px ${BAUBLES[seed % BAUBLES.length]}`, animationDelay: `${(seed % 6) * 0.4}s` }} />;
              })}
              {[0, 1, 2, 3].map((k) => <span key={`l${k}`} className="light" style={{ left: `${34 + k * 10}%`, top: `${52 + ((i + j + k) % 3) * 14}%`, animationDelay: `${((i + k) % 5) * 0.3}s` }} />)}
            </div>
          )))}
          <div className="tree-trunk" />
        </div>
        <div className="presents">
          <Present x={10} size={58} color="#9D3547" ribbon="#D6B36A" rot={-24} />
          <Present x={92} size={44} color="#123C32" ribbon="#E4C98B" rot={18} />
          <Present x={170} size={64} color="#D6B36A" ribbon="#9D3547" rot={-12} />
          <Present x={252} size={40} color="#9fd3e8" ribbon="#FFF9F0" rot={22} />
        </div>
      </motion.div>
    </div>
  );
}
