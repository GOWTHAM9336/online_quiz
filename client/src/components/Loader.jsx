export default function Loader({ label = 'Loading…' }) {
  return (
    <div className="loader-wrap">
      <div className="loader-ring spin" />
      {label ? <span style={{ marginLeft: '0.9rem', color: 'var(--text-muted)' }}>{label}</span> : null}
    </div>
  );
}
