import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CalendarDays, Copy, MapPin, Pencil, Wallet } from 'lucide-react';
import { closeRegistration, deleteExchange, demoAddParticipants, getExchange, removeParticipant, updateExchange } from '../services/exchangeService.js';
import { runDraw } from '../services/matchingService.js';
import { isDemo } from '../services/config.js';
import { validateExchange } from '../utils/validators.js';
import { formatDate, formatMoney } from '../utils/dateUtils.js';
import useLoad from '../utils/useLoad.js';
import useCelebrate from '../hooks/useCelebrate.js';
import { useToast } from '../context/ToastContext.jsx';
import Button from '../components/Button.jsx';
import Alert from '../components/Alert.jsx';
import Field from '../components/Field.jsx';
import Loading from '../components/Loading.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import Countdown from '../components/Countdown.jsx';
import ExchangeWall from '../components/ExchangeWall.jsx';
import ParticipantCard from '../components/ParticipantCard.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';

export default function ExchangeDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: ex, loading, error, reload } = useLoad(() => getExchange(id), [id]);
  const [confirm, setConfirm] = useState(null); // close | draw | delete | leave
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState('');
  const celebrate = useCelebrate();
  const { success, error: toastError } = useToast();

  if (loading && !ex) return <Loading />;
  if (error) return <div className="container page-pad"><Alert>{error}</Alert><Button to="/dashboard" variant="secondary">Back to dashboard</Button></div>;

  const drawn = ex.status === 'drawn';
  const ready = ex.participants.filter((p) => p.wishlistDone && p.restrictionsDone).length;
  const allReady = ready === ex.participants.length;
  const run = async (fn, after) => {
    setBusy(true); setMsg('');
    try { await fn(); setConfirm(null); after?.(); await reload(); return true; }
    catch (e) { setMsg(e.message); setConfirm(null); toastError(e.message); return false; } finally { setBusy(false); }
  };
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const saveEdit = async (e) => {
    e.preventDefault();
    const v = validateExchange(form, ''); setErrors(v);
    if (Object.keys(v).length) return;
    if (await run(() => updateExchange(id, form), () => success('Exchange details updated.'))) setEditing(false);
  };
  const copyInvite = async () => { try { await navigator.clipboard.writeText(`${window.location.origin}/join-exchange?code=${ex.code}`); success('Invite link copied.'); } catch { toastError('Copying was blocked. Copy the code manually.'); } };

  return (
    <div className="container page-pad">
      <div className="row-between wrap">
        <div><StatusBadge status={ex.status} /><h1>{ex.name}</h1><p className="muted">{ex.description}</p></div>
        {ex.isOrganizer && <button className="code-pill" onClick={copyInvite} title="Copy invite link">Code: <strong>{ex.code}</strong> <Copy size={14} aria-hidden="true" /></button>}
      </div>
      <Alert type="error">{msg}</Alert>

      <div className="grid grid-3 info-grid">
        <div className="card info"><Wallet size={18} aria-hidden="true" /><span>Budget</span><strong>{formatMoney(ex.budget, ex.currency)}</strong></div>
        <div className="card info"><CalendarDays size={18} aria-hidden="true" /><span>Exchange date</span><strong>{formatDate(ex.date)}</strong><Countdown date={ex.date} compact label="Exchange" />{ex.deliveryDeadline && <small>Gifts arrive by {formatDate(ex.deliveryDeadline)}</small>}</div>
        <div className="card info"><MapPin size={18} aria-hidden="true" /><span>Location</span><strong>{ex.location || 'Not specified'}</strong>{ex.deadline && <small>Join by {formatDate(ex.deadline)}</small>}</div>
      </div>
      {ex.instructions && <Alert type="info">{ex.instructions}</Alert>}

      <div className="two-panels">
        <section className="card">
          <h2 className="h3">Your next steps</h2>
          <div className="btn-stack">
            <Button to={`/wishlist/${id}`} variant="secondary">{ex.me.wishlistDone ? 'Edit my wishlist' : 'Add my wishlist'}</Button>
            <Button to={`/restrictions/${id}`} variant="secondary">{ex.me.restrictionsDone ? 'Edit my restrictions' : 'Set my restrictions'}</Button>
            {drawn && <Button to={`/my-secret-santa/${id}`} variant="gold">Reveal my Secret Santa</Button>}
            {drawn && <Button to={`/gift-status/${id}`} variant="secondary">Track my gift</Button>}
            {!drawn && !ex.isOrganizer && <Button variant="ghost" onClick={() => setConfirm('leave')}>Leave this exchange</Button>}
          </div>
          {!drawn && <p className="muted small">Wishlists stay private. They're shown only to the person who draws you, after the draw.</p>}
        </section>
        <section className="card">
          <div className="row-between"><h2 className="h3">Participants ({ex.participants.length})</h2><small className="muted">{ready}/{ex.participants.length} ready</small></div>
          <div className="progress" role="progressbar" aria-valuenow={ready} aria-valuemin={0} aria-valuemax={ex.participants.length}><span style={{ width: `${(ready / ex.participants.length) * 100}%` }} /></div>
          <div className="participant-list">{ex.participants.map((p) => (
            <div key={p.userId} className="p-row"><ParticipantCard p={p} showReadiness={!drawn} />
              {ex.isOrganizer && !drawn && !p.isMe && <button className="link-btn small" onClick={() => setConfirm({ remove: p })}>Remove</button>}</div>
          ))}</div>
        </section>
      </div>

      {ex.isOrganizer && (
        <section className="card organizer">
          <h2 className="h3">Organizer controls</h2>
          <p className="muted small">You can see who is ready, but never who is assigned to whom.</p>
          {editing ? (
            <form className="form-grid" onSubmit={saveEdit} noValidate>
              <Field label="Exchange name" name="name" value={form.name} onChange={set} error={errors.name} />
              <Field label="Description" name="description" as="textarea" rows={3} value={form.description} onChange={set} error={errors.description} />
              <div className="two-col"><Field label="Budget" name="budget" type="number" value={form.budget} onChange={set} error={errors.budget} /><Field label="Max participants" name="maxParticipants" type="number" value={form.maxParticipants} onChange={set} error={errors.maxParticipants} /></div>
              <div className="two-col"><Field label="Joining deadline" name="deadline" type="date" value={form.deadline} onChange={set} error={errors.deadline} /><Field label="Exchange date" name="date" type="date" value={form.date} onChange={set} error={errors.date} /></div>
              <Field label="Delivery deadline" name="deliveryDeadline" type="date" value={form.deliveryDeadline || ''} onChange={set} error={errors.deliveryDeadline} />
              <Field label="Location" name="location" value={form.location || ''} onChange={set} />
              <Field label="Instructions" name="instructions" as="textarea" rows={2} value={form.instructions || ''} onChange={set} />
              <div className="btn-row"><Button type="submit" loading={busy}>Save changes</Button><Button variant="ghost" type="button" onClick={() => setEditing(false)}>Cancel</Button></div>
            </form>
          ) : (
            <div className="btn-row wrap">
              {!drawn && <Button variant="secondary" icon={Pencil} onClick={() => { setForm({ ...ex, maxParticipants: ex.maxParticipants ?? '' }); setErrors({}); setEditing(true); }}>Edit details</Button>}
              {ex.status === 'open' && <Button variant="secondary" onClick={() => setConfirm('close')}>Close registration</Button>}
              {ex.status === 'closed' && <Button variant="gold" disabled={!allReady} onClick={() => setConfirm('draw')}>Generate Secret Santa draw</Button>}
              {drawn && <StatusBadge status="drawn" label="Draw complete. Assignments are private." />}
              <Button variant="ghost" onClick={() => setConfirm('delete')}>Delete exchange</Button>
            </div>
          )}
          {ex.status === 'closed' && !allReady && <p className="muted small">The draw unlocks when all {ex.participants.length} participants have finished their wishlist and restrictions.</p>}
          {isDemo && ex.status === 'open' && (
            <details className="demo-tools"><summary>DEMO MODE tools</summary>
              <p className="muted small">Only in demo mode: adds clearly labelled simulated participants so one person can try the draw. They are not real accounts.</p>
              <Button size="sm" variant="ghost" onClick={() => run(() => demoAddParticipants(id, 3), () => success('Added 3 simulated participants.'))}>Add 3 simulated participants</Button>
            </details>
          )}
        </section>
      )}

      <ExchangeWall exchangeId={id} isOrganizer={ex.isOrganizer} />

      <ConfirmDialog open={confirm === 'close'} title="Close registration?" message="No one else will be able to join. You can still edit details until the draw." confirmLabel="Close registration" loading={busy} onCancel={() => setConfirm(null)} onConfirm={() => run(() => closeRegistration(id), () => success('Registration closed.'))} />
      <ConfirmDialog open={confirm === 'draw'} title="Generate the draw?" message="Assignments are created privately on the backend and cannot be redone. Restrictions will lock." confirmLabel="Generate draw" danger loading={busy} onCancel={() => setConfirm(null)} onConfirm={() => run(() => runDraw(id), () => celebrate('drawn', { confetti: true }))} />
      <ConfirmDialog open={confirm === 'delete'} title="Delete this exchange?" message="This permanently deletes the exchange, wishlists and assignments for everyone. It cannot be undone." confirmLabel="Delete exchange" danger loading={busy} onCancel={() => setConfirm(null)} onConfirm={() => run(() => deleteExchange(id), () => navigate('/dashboard'))} />
      <ConfirmDialog open={confirm === 'leave'} title="Leave this exchange?" message="Your wishlist and restrictions will be removed. You can rejoin with the invite code until registration closes." confirmLabel="Leave" danger loading={busy} onCancel={() => setConfirm(null)} onConfirm={() => run(() => removeParticipant(id, ex.me.userId), () => navigate('/dashboard'))} />
      <ConfirmDialog open={!!confirm?.remove} title="Remove participant?" message={confirm?.remove ? `${confirm.remove.name} will be removed from the exchange.` : ''} confirmLabel="Remove" danger loading={busy} onCancel={() => setConfirm(null)} onConfirm={() => run(() => removeParticipant(id, confirm.remove.userId), () => success('Participant removed.'))} />
      <p className="muted small"><Link to="/dashboard">← Back to dashboard</Link></p>
    </div>
  );
}
