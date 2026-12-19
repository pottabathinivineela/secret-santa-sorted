import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

export default function Alert({ type = 'error', children }) {
  if (!children) return null;
  const Icon = type === 'error' ? AlertCircle : type === 'success' ? CheckCircle2 : Info;
  return <div className={`alert alert-${type}`} role={type === 'error' ? 'alert' : 'status'}><Icon size={18} aria-hidden="true" /><div>{children}</div></div>;
}
