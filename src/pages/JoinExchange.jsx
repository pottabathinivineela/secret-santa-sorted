import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { joinByCode, previewByCode } from '../services/exchangeService.js';
import { formatDate, formatMoney } from '../utils/dateUtils.js';
import useCelebrate from '../hooks/useCelebrate.js';
import Button from '../components/Button.jsx';
import Alert from '../components/Alert.jsx';
import Field from '../components/Field.jsx';

export default function JoinExchange() {
  const [params] = useSearchParams();
  const [code, setCode] = useState(params.get('code') || '');
  const [preview, setPreview] = useState(null);
  const [joinedId, setJoinedId] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const celebrate = useCelebrate();

  const lookup = async (c = code) => {
    setError(''); setPreview(null); setBusy(true);
    try { setPreview(await previewByCode(c)); } catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  useEffect(() => { if (params.get('code')) lookup(params.get('code')); /* eslint-disable-next-line */ }, []);
  const join = async () => {
    setBusy(true); setError('');
    try { const r = await joinByCode(code); setJoinedId(r.id); celebrate('joined', { confetti: true }); } catch (e) { setError(e.message); } finally { setBusy(false); }
  };

  if (joinedId) return (
    <section className="container narrow page-pad">
      <motion.div className="card success-card" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
        <h1>You're in!</h1><p className="muted">Welcome to {preview?.name}. Next, add your wishlist and set any private restrictions.</p>
        <div className="btn-row center"><Button to={`/wishlist/${joinedId}`} variant="gold">Add my wishlist</Button><Button to={`/exchange/${joinedId}`} variant="secondary">Open exchange</Button></div>
      </motion.div>
    </section>
  );
  return (
    <section className="container narrow page-pad">
      <h1>Join an exchange</h1>
      <p className="muted">Enter the invitation code the organizer shared with you.</p>
      <form className="card form-grid" onSubmit={(e) => { e.preventDefault(); lookup(); }}>
        <Field label="Invitation code" name="code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="SANTA-XXXXXX" autoComplete="off" />
        <Alert>{error}</Alert>
        <Button type="submit" loading={busy && !preview}>Find exchange</Button>
      </form>
      {preview && (
        <motion.div className="card preview" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <h2>{preview.name}</h2>
          <dl className="detail-list">
            <div><dt>Organizer</dt><dd>{preview.organizerName}</dd></div><div><dt>Budget</dt><dd>{formatMoney(preview.budget, preview.currency)}</dd></div>
            <div><dt>Exchange date</dt><dd>{formatDate(preview.date)}</dd></div><div><dt>Participants</dt><dd>{preview.participantCount}{preview.maxParticipants ? ` of ${preview.maxParticipants}` : ''}</dd></div>
          </dl>
          {preview.alreadyJoined ? <><Alert type="info">You're already part of this exchange.</Alert><Button to={`/exchange/${preview.id}`}>Open exchange</Button></>
            : preview.status !== 'open' ? <Alert>Registration for this exchange is closed.</Alert>
              : <Button variant="gold" onClick={join} loading={busy}>Confirm and join</Button>}
          <p className="muted small">Joining never reveals anyone's assignment. <Link to="/dashboard">Back to dashboard</Link></p>
        </motion.div>
      )}
    </section>
  );
}
