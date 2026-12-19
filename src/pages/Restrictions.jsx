import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getExchange, getMyRestrictions, saveMyRestrictions } from '../services/exchangeService.js';
import useLoad from '../utils/useLoad.js';
import useCelebrate from '../hooks/useCelebrate.js';
import Button from '../components/Button.jsx';
import Alert from '../components/Alert.jsx';
import Loading from '../components/Loading.jsx';

export default function Restrictions() {
  const { exchangeId } = useParams();
  const { data, loading, error, reload } = useLoad(async () => ({ ex: await getExchange(exchangeId), saved: await getMyRestrictions(exchangeId) }), [exchangeId]);
  const [picked, setPicked] = useState([]);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);
  const celebrate = useCelebrate();
  useEffect(() => { if (data) setPicked(data.saved); }, [data]);

  if (loading && !data) return <Loading />;
  if (error) return <div className="container page-pad"><Alert>{error}</Alert></div>;
  const { ex } = data;
  const locked = ex.status === 'drawn';
  const others = ex.participants.filter((p) => !p.isMe);
  const toggle = (uid) => setPicked((p) => (p.includes(uid) ? p.filter((x) => x !== uid) : [...p, uid]));
  const tooMany = picked.length > others.length - 1;

  const save = async () => {
    setBusy(true); setMsg({ type: '', text: '' });
    try { await saveMyRestrictions(exchangeId, picked); celebrate('restrictions'); setMsg({ type: 'success', text: picked.length ? 'Restrictions saved.' : 'Saved. You have no restrictions.' }); await reload(); }
    catch (e) { setMsg({ type: 'error', text: e.message }); } finally { setBusy(false); }
  };

  return (
    <div className="container narrow page-pad">
      <p className="muted small"><Link to={`/exchange/${exchangeId}`}>← {ex.name}</Link></p>
      <h1>People I shouldn't be matched with</h1>
      <Alert type="info">Private. Your choices are used only by the matching system. Nobody, including the organizer, can see them.</Alert>
      {locked && <Alert>The draw is complete, so restrictions are locked.</Alert>}
      {tooMany && !locked && <Alert>You've excluded almost everyone. The draw may fail. Leave at least two people unselected.</Alert>}
      <Alert type={msg.type || 'info'}>{msg.text}</Alert>
      <div className="card">
        <p className="muted">Select anyone you should not draw: a sibling, a partner, or last year's match. You can't select yourself.</p>
        <ul className="check-list">
          {others.map((p) => (
            <li key={p.userId}>
              <label className={`check ${picked.includes(p.userId) ? 'on' : ''}`}>
                <input type="checkbox" checked={picked.includes(p.userId)} disabled={locked} onChange={() => toggle(p.userId)} />
                <span>{p.name}</span>
              </label>
            </li>
          ))}
        </ul>
        <Button onClick={save} loading={busy} disabled={locked}>Save restrictions</Button>
      </div>
    </div>
  );
}
