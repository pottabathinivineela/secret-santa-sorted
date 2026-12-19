import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { isDemo, mode } from '../services/config.js';
import { validateLogin } from '../utils/validators.js';
import Button from '../components/Button.jsx';
import Alert from '../components/Alert.jsx';
import Field from '../components/Field.jsx';
import SetupRequired from '../components/SetupRequired.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  if (mode === 'unconfigured') return <SetupRequired />;
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setError('');
    const v = validateLogin(form); setErrors(v);
    if (Object.keys(v).length) return;
    setBusy(true);
    try { await login(form); navigate(location.state?.from || '/dashboard', { replace: true }); }
    catch (err) { setError(err.message); setErrors(err.fields || {}); } finally { setBusy(false); }
  };
  return (
    <section className="auth-wrap">
      <form className="card auth-card" onSubmit={submit} noValidate>
        <h1>Welcome back</h1>
        <p className="muted">Sign in to manage your gift exchanges.</p>
        {isDemo && <Alert type="info">DEMO MODE: sign-in is simulated in this browser. Create a demo account first.</Alert>}
        <Alert>{error}</Alert>
        <Field label="Email" name="email" type="email" value={form.email} onChange={set} error={errors.email} autoComplete="email" />
        <div className="field-pw">
          <Field label="Password" name="password" type={show ? 'text' : 'password'} value={form.password} onChange={set} error={errors.password} autoComplete="current-password" />
          <button type="button" className="pw-toggle" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
        </div>
        <Button type="submit" variant="gold" loading={busy}>Sign in</Button>
        <p className="muted center-text">New here? <Link to="/register">Create an account</Link></p>
      </form>
    </section>
  );
}
