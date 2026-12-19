import { useState } from 'react';
import { Heart } from 'lucide-react';
import KindnessTree from '../components/KindnessTree.jsx';
import Button from '../components/Button.jsx';
import Alert from '../components/Alert.jsx';
import Loading from '../components/Loading.jsx';
import { KINDNESS_ACTS } from '../content/festive.js';
import { addOrnament, listOrnaments } from '../services/communityService.js';
import { useToast } from '../context/ToastContext.jsx';
import useCelebrate from '../hooks/useCelebrate.js';
import useLoad from '../utils/useLoad.js';

export default function Kindness() {
  const { data, loading, error, reload } = useLoad(listOrnaments, []);
  const [busy, setBusy] = useState('');
  const { error: toastError } = useToast();
  const celebrate = useCelebrate();
  if (loading && !data) return <Loading cards={1} />;
  if (error) return <div className="container page-pad"><Alert>{error}</Alert></div>;
  const today = new Date().toISOString().slice(0, 10);
  const doneToday = new Set(data.filter((o) => o.at.slice(0, 10) === today).map((o) => o.actId));
  const challenge = KINDNESS_ACTS[new Date().getDate() % KINDNESS_ACTS.length];

  const hang = async (id) => {
    setBusy(id);
    try { const r = await addOrnament(id); await reload(); celebrate('ornament', { count: r.total }); }
    catch (e) { toastError(e.message); } finally { setBusy(''); }
  };
  return (
    <div className="container page-pad">
      <h1>Spread some kindness</h1>
      <p className="muted">Do a real act of kindness, then hang an ornament on your tree to mark it. Your tree is saved to your account.</p>
      <div className="kind-layout">
        <div className="card tree-card"><KindnessTree ornaments={data} /><p className="center-text"><strong>{data.length}</strong> {data.length === 1 ? 'ornament' : 'ornaments'} hung</p></div>
        <div>
          <div className="card challenge"><p className="eyebrow">Today's challenge</p><h2 className="h3">{challenge.title}</h2><p className="muted">{challenge.detail}</p>
            <Button variant="gold" icon={Heart} disabled={doneToday.has(challenge.id)} loading={busy === challenge.id} onClick={() => hang(challenge.id)}>{doneToday.has(challenge.id) ? 'Ornament hung today' : 'I did it, hang an ornament'}</Button></div>
          <h2 className="h3">More small acts</h2>
          <ul className="acts">
            {KINDNESS_ACTS.filter((a) => a.id !== challenge.id).map((a) => (
              <li key={a.id} className="card act"><div><strong>{a.title}</strong><p className="muted small">{a.detail}</p></div>
                <Button size="sm" variant="secondary" disabled={doneToday.has(a.id)} loading={busy === a.id} onClick={() => hang(a.id)}>{doneToday.has(a.id) ? 'Done today' : 'I did this'}</Button></li>
            ))}
          </ul>
          <p className="small muted">Ornaments are on the honour system. The point is the kindness, not the score.</p>
        </div>
      </div>
    </div>
  );
}
