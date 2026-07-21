import { useTheme } from '../context/ThemeContext';

export default function PageHeader({ title, subtitle, actions }) {
  const { theme, toggleTheme } = useTheme();
  return (
    <div className="topbar">
      <div>
        <h1>{title}</h1>
        {subtitle ? <p style={{ margin: 0 }}>{subtitle}</p> : null}
      </div>
      <div className="topbar-actions">
        {actions}
        <button className="icon-btn" onClick={toggleTheme} aria-label="Toggle theme" title="Toggle dark / light mode">
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
      </div>
    </div>
  );
}
