import { Link } from 'react-router-dom';

/** variant: primary | secondary | ghost | gold | danger. Pass `to` to render a router link. */
export default function Button({ variant = 'primary', to, href, size, loading, children, className = '', icon: Icon, ...rest }) {
  const cls = `btn btn-${variant} ${size === 'lg' ? 'btn-lg' : ''} ${size === 'sm' ? 'btn-sm' : ''} ${className}`;
  const content = (<>{Icon && <Icon size={size === 'sm' ? 15 : 18} aria-hidden="true" />}{loading ? 'Please wait…' : children}</>);
  if (to) return <Link to={to} className={cls} {...rest}>{content}</Link>;
  if (href) return <a href={href} className={cls} {...rest}>{content}</a>;
  return <button className={cls} disabled={loading || rest.disabled} {...rest}>{content}</button>;
}
