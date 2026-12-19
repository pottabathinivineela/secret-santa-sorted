import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, ShieldCheck, Link2, ClipboardList } from 'lucide-react';
import { createExchange } from '../services/exchangeService.js';
import { validateExchange } from '../utils/validators.js';
import { CURRENCIES, formatDate, formatMoney, todayIso } from '../utils/dateUtils.js';
import useCelebrate from '../hooks/useCelebrate.js';
import Button from '../components/Button.jsx';
import Alert from '../components/Alert.jsx';
import Field from '../components/Field.jsx';

const STEPS = ['Details', 'Invite', 'Restrictions', 'Review'];
const STEP1_FIELDS = ['name', 'description', 'budget', 'date', 'deadline', 'deliveryDeadline', 'maxParticipants'];

export default function CreateExchange() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ name: '', description: '', budget: '500', currency: 'INR', maxParticipants: '', deadline: '', date: '', deliveryDeadline: '', location: '', instructions: '', mutualRestrictions: true });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState(null);
  const [copied, setCopied] = useState(false);
  const celebrate = useCelebrate();
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const next = () => {
    const v = validateExchange(form, todayIso()); setErrors(v);
    if (step === 0 && STEP1_FIELDS.some((k) => v[k])) return;
    setStep(step + 1);
  };
  const submit = async () => {
    const v = validateExchange(form, todayIso());
    if (Object.keys(v).length) { setErrors(v); setStep(0); return; }
    setBusy(true); setError('');
    try { const r = await createExchange(form); setCreated(r); }
    catch (err) { setError(err.message); setErrors(err.fields || {}); if (err.fields) setStep(0); }
    finally { setBusy(false); }
  };
  useEffect(() => { if (created) celebrate('created', { confetti: true }); /* eslint-disable-next-line */ }, [created]);

  if (created) {
    const link = `${window.location.origin}/join-exchange?code=${created.code}`;
    const text = `You're invited to "${created.name}" on Secret Santa, Sorted!\nJoin with code ${created.code}\n${link}`;
    const copy = async () => { try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { setError('Copying was blocked by your browser. Select the text and copy it manually.'); } };
    return (
      <section className="container narrow page-pad">
        <motion.div className="card success-card" initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <h1>Your exchange is ready</h1>
          <p className="muted">{created.name} is open. You're the first participant. Share the invitation with your people.</p>
          <div className="code-box" aria-label="Invitation code">{created.code}</div>
          <Alert>{error}</Alert>
          <pre className="invite-text">{text}</pre>
          <div className="btn-row center"><Button variant="secondary" onClick={copy} icon={copied ? Check : Copy}>{copied ? 'Copied' : 'Copy invite link'}</Button><Button to={`/exchange/${created.id}`} variant="gold">Go to exchange</Button></div>
          <p className="small muted">Next: add your own wishlist, and ask everyone to set theirs and their private restrictions.</p>
        </motion.div>
      </section>
    );
  }

  return (
    <section className="container narrow page-pad">
      <h1>Create an exchange</h1>
      <ol className="stepper" aria-label="Progress">
        {STEPS.map((s, i) => <li key={s} className={i === step ? 'current' : i < step ? 'done' : ''}><span>{i < step ? <Check size={14} /> : i + 1}</span>{s}</li>)}
      </ol>
      <div className="card">
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.22 }}>
            {step === 0 && (
              <div className="form-grid">
                <Field label="Exchange name" name="name" value={form.name} onChange={set} error={errors.name} placeholder="Office Christmas 2026" />
                <Field label="Description" name="description" as="textarea" rows={3} value={form.description} onChange={set} error={errors.description} />
                <div className="two-col">
                  <Field label="Gift budget" name="budget" type="number" min="1" value={form.budget} onChange={set} error={errors.budget} />
                  <Field label="Currency" name="currency" as="select" value={form.currency} onChange={set}>{Object.entries(CURRENCIES).map(([c, s]) => <option key={c} value={c}>{c} ({s})</option>)}</Field>
                </div>
                <div className="two-col">
                  <Field label="Exchange date" name="date" type="date" min={todayIso()} value={form.date} onChange={set} error={errors.date} />
                  <Field label="Gift delivery deadline (optional)" name="deliveryDeadline" type="date" max={form.date || undefined} value={form.deliveryDeadline} onChange={set} error={errors.deliveryDeadline} hint="When gifts should arrive by." />
                </div>
                <div className="two-col">
                  <Field label="Joining deadline (optional)" name="deadline" type="date" max={form.date || undefined} value={form.deadline} onChange={set} error={errors.deadline} />
                  <Field label="Maximum participants (optional)" name="maxParticipants" type="number" min="3" value={form.maxParticipants} onChange={set} error={errors.maxParticipants} />
                </div>
                <Field label="Location (optional)" name="location" value={form.location} onChange={set} placeholder="Office pantry, or 'ship to each person'" />
                <Field label="Additional instructions (optional)" name="instructions" as="textarea" rows={2} value={form.instructions} onChange={set} />
              </div>
            )}
            {step === 1 && (
              <div className="explain">
                <Link2 size={28} aria-hidden="true" /><h2 className="h3">Invite your people</h2>
                <p>When you create the exchange, we generate a <strong>unique invite code</strong> and a shareable link. Unique codes are guaranteed by the backend, so the code appears on the next screen after creation.</p>
                <ul className="plain-list"><li>Share the link or code with friends, family or colleagues.</li><li>They sign in, see the exchange name, budget and date, and confirm joining.</li><li>Nobody can join twice, and joining closes when you close registration (or the deadline passes).</li></ul>
              </div>
            )}
            {step === 2 && (
              <div className="explain">
                <ShieldCheck size={28} aria-hidden="true" /><h2 className="h3">Restrictions stay private</h2>
                <p>Each participant privately chooses people they should <strong>not</strong> be matched with: a sibling, a partner, last year's match. No one else, including you as organizer, can see these choices.</p>
                <p>Participants set theirs after they join, so there's nothing to enter yet. You can set your own from the exchange page once created.</p>
                <label className="inline-check"><input type="checkbox" name="mutualRestrictions" checked={form.mutualRestrictions} onChange={set} /> Treat restrictions as mutual (recommended): if Asha avoids Ben, Ben also won't draw Asha.</label>
              </div>
            )}
            {step === 3 && (
              <div className="review">
                <ClipboardList size={28} aria-hidden="true" /><h2 className="h3">Review and create</h2>
                <dl className="detail-list">
                  <div><dt>Name</dt><dd>{form.name}</dd></div><div><dt>Budget</dt><dd>{formatMoney(form.budget, form.currency)}</dd></div>
                  <div><dt>Exchange date</dt><dd>{formatDate(form.date)}</dd></div><div><dt>Delivery deadline</dt><dd>{form.deliveryDeadline ? formatDate(form.deliveryDeadline) : 'Not set'}</dd></div>
                  <div><dt>Joining deadline</dt><dd>{form.deadline ? formatDate(form.deadline) : 'Until you close registration'}</dd></div><div><dt>Max participants</dt><dd>{form.maxParticipants || 'No limit'}</dd></div>
                  <div><dt>Restrictions</dt><dd>{form.mutualRestrictions ? 'Mutual' : 'One-way'}</dd></div><div><dt>Location</dt><dd>{form.location || '—'}</dd></div>
                </dl>
                <p className="muted">{form.description}</p><Alert>{error}</Alert>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
        <div className="row-between wizard-nav">
          <Button variant="ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</Button>
          {step < 3 ? <Button onClick={next}>Continue</Button> : <Button variant="gold" loading={busy} onClick={submit}>Create exchange</Button>}
        </div>
      </div>
    </section>
  );
}
