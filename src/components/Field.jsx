/** Labelled form field with inline error. `as` can be input | textarea | select. */
export default function Field({ label, name, error, hint, as: Tag = 'input', children, ...rest }) {
  return (
    <div className={`field ${error ? 'has-error' : ''}`}>
      <label htmlFor={name}>{label}</label>
      <Tag id={name} name={name} aria-invalid={!!error} aria-describedby={error ? `${name}-err` : undefined} {...rest}>{children}</Tag>
      {hint && !error && <small className="hint">{hint}</small>}
      {error && <small id={`${name}-err`} className="error-text">{error}</small>}
    </div>
  );
}
