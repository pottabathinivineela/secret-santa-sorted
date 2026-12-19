import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { GIFT_STEPS, getMyGiftStatus, setMyGiftStatus } from '../services/assignmentService.js';
import useCelebrate from '../hooks/useCelebrate.js';
import useLoad from '../utils/useLoad.js';
import Button from '../components/Button.jsx';
import Alert from '../components/Alert.jsx';
import Loading from '../components/Loading.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function GiftTracking() {
  const { exchangeId } = useParams();
  const { data, loading, error, reload } = useLoad(() => getMyGiftStatus(exchangeId), [exchangeId]);
  const [busy, setBusy] = useState(false);
  const celebrate = useCelebrate();
  const { error: toastError } = useToast();
  if (loading && !data) return <Loading cards={1} />;
  if (error) return <div className="container page-pad"><Alert>{error}</Alert></div>;
  const idx = GIFT_STEPS.indexOf(data.status);

  const update = async (s) => {
    setBusy(true);
    try { await setMyGiftStatus(exchangeId, s); await reload(); celebrate(s === 'Delivered' ? 'delivered' : 'status', { confetti: s === 'Delivered' }); }
    catch (e) { toastError(e.message); } finally { setBusy(false); }
  };
  return (
    <section className="container narrow page-pad">
      <p className="muted small"><Link to={`/exchange/${exchangeId}`}>← Back to exchange</Link></p>
      <h1>Gift progress</h1>
      <Alert type="info">Only you can see your gift progress. It's never shown to your recipient or other participants.</Alert>
      {!data.drawn && <Alert>Gift tracking opens after the organizer makes the draw.</Alert>}
      <div className="card">
        <div className="progress big"><motion.span initial={{ width: 0 }} animate={{ width: `${(idx / (GIFT_STEPS.length - 1)) * 100}%` }} transition={{ duration: 0.7, ease: 'easeOut' }} /></div>
        <ol className="tracker">
          {GIFT_STEPS.map((s, i) => <li key={s} className={i < idx ? 'done' : i === idx ? 'current' : ''}><span className="dot">{i < idx || (i === idx && idx === GIFT_STEPS.length - 1) ? <Check size={14} /> : i + 1}</span><span>{s}</span></li>)}
        </ol>
        <div className="btn-row wrap">{GIFT_STEPS.map((s) => <Button key={s} size="sm" variant={s === data.status ? 'gold' : 'secondary'} disabled={!data.drawn || busy} onClick={() => update(s)}>{s}</Button>)}</div>
      </div>
    </section>
  );
}
