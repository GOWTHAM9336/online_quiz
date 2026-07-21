export default function EmptyState({ glyph = '🗒️', title, hint }) {
  return (
    <div className="empty-state glass card">
      <div className="glyph">{glyph}</div>
      <h3>{title}</h3>
      {hint ? <p>{hint}</p> : null}
    </div>
  );
}
