export default function Field({ label, error, as = "input", children, ...rest }) {
  const Tag = as;
  return (
    <label className={`field ${error ? "has-error" : ""}`}>
      <span>{label}</span>
      <Tag {...rest}>{children}</Tag>
      {error && <small className="error" role="alert">{error}</small>}
    </label>
  );
}
