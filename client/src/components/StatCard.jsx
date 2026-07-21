export default function StatCard({ label, value, hint }) {
  return (
    <div className="glass card stat-card">
      <span className="label">{label}</span>
      <span className="value">{value}</span>
      {hint ? <span className="delta">{hint}</span> : null}
    </div>
  );
}
