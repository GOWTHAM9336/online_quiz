import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useTheme } from '../context/ThemeContext';

export default function AppLayout() {
  const [open, setOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="shell">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <div className="main">
        <div className="mobile-topbar">
          <button className="icon-btn" onClick={() => setOpen(true)} aria-label="Open menu">☰</button>
          <span className="brand" style={{ fontSize: '1rem' }}>Quizzical</span>
          <button className="icon-btn" onClick={toggleTheme} aria-label="Toggle theme">
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </div>
        <Outlet context={{ toggleTheme, theme }} />
      </div>
    </div>
  );
}
