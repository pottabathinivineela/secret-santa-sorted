import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { isDemo, mode } from '../services/config.js';
import { validateRegister } from '../utils/validators.js';
import Button from '../components/Button.jsx';
import Alert from '../components/Alert.jsx';
import Field from '../components/Field.jsx';
import SetupRequired from '../components/SetupRequired.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function Register() {
  const { register, confirm, resend, login } = useAuth();
  const navigate = useNavigate();
  const { success } = useToast();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [code, setCode] = useState('');
  const [step, setStep] = useState('form'); // 'form' | 'code'
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  if (mode === 'unconfigured') return <SetupRequired />;
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const run = async (fn) => { setBusy(true); setError(''); try { await fn(); } catch (err) { setError(err.message); setErrors(err.fields || {}); } finally { setBusy(false); } };

  const submit = (e) => {
    e.preventDefault();
    const v = validateRegister(form); setErrors(v);
    if (Object.keys(v).length) return;
    run(async () => { const r = await register(form); if (r.needsConfirmation) setStep('code'); else navigate('/dashboard', { replace: true }); });
  };
  const verify = (e) => {
    e.preventDefault();
    if (!code.trim()) { setErrors({ code: 'Enter the 6-digit code from your email.' }); return; }
    run(async () => { await confirm(form.email, code); await login({ email: form.email, password: form.password }); navigate('/dashboard', { replace: true }); });
  };

  if (step === 'code') return (
    <section className="auth-wrap">
      <form className="card auth-card" onSubmit={verify} noValidate>
        <h1>Check your email</h1>
        <p className="muted">We sent a verification code to <strong>{form.email}</strong>.</p>
        <Alert>{error}</Alert>
        <Field label="Verification code" name="code" inputMode="numeric" value={code} onChange={(e) => setCode(e.target.value)} error={errors.code} autoComplete="one-time-code" />
        <Button type="submit" variant="gold" loading={busy}>Verify and continue</Button>
        <button type="button" className="link-btn center-text" onClick={() => run(async () => { await resend(form.email); success('A new code is on its way.'); })}>Send a new code</button>
      </form>
    </section>
  );
  return (
    <section className="auth-wrap">
      <form className="card auth-card" onSubmit={submit} noValidate>
        <h1>Create your account</h1>
        <p className="muted">Start or join a Secret Santa in a minute.</p>
        {isDemo && <Alert type="info">DEMO MODE: accounts are stored in this browser only. Do not reuse a real password.</Alert>}
        <Alert>{error}</Alert>
        <Field label="Full name" name="name" value={form.name} onChange={set} error={errors.name} autoComplete="name" />
        <Field label="Email" name="email" type="email" value={form.email} onChange={set} error={errors.email} autoComplete="email" />
        <div className="field-pw">
          <Field label="Password" name="password" type={show ? 'text' : 'password'} value={form.password} onChange={set} error={errors.password} hint="At least 8 characters, with a letter and a number." autoComplete="new-password" />
          <button type="button" className="pw-toggle" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
        </div>
        <Field label="Confirm password" name="confirm" type={show ? 'text' : 'password'} value={form.confirm} onChange={set} error={errors.confirm} autoComplete="new-password" />
        <Button type="submit" variant="gold" loading={busy}>Create account</Button>
        <p className="muted center-text">Already have an account? <Link to="/login">Sign in</Link></p>
      </form>
    </section>
  );
}
