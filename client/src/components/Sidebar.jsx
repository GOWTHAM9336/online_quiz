import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const studentLinks = [
  { to: '/app/dashboard', label: 'Browse quizzes', icon: '🗂️' },
  { to: '/app/results', label: 'My results', icon: '📊' },
  { to: '/app/leaderboard', label: 'Leaderboard', icon: '🏆' },
  { to: '/app/profile', label: 'Profile', icon: '👤' },
];

const adminLinks = [
  { to: '/app/admin', label: 'Overview', icon: '📈', end: true },
  { to: '/app/admin/quizzes', label: 'Quizzes', icon: '📝' },
  { to: '/app/admin/attempts', label: 'Attempts', icon: '🧾' },
  { to: '/app/admin/users', label: 'Users', icon: '👥' },
  { to: '/app/leaderboard', label: 'Leaderboard', icon: '🏆' },
];

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const links = user?.role === 'admin' ? adminLinks : studentLinks;

  return (
    <>
      {open && <div className="sidebar-backdrop" onClick={onClose} />}
      <aside className={`sidebar glass ${open ? 'open' : ''}`}>
        <div className="brand">
          <span className="brand-mark"><span /></span>
          Quizzical
        </div>

        <nav className="nav-group">
          <span className="nav-label">{user?.role === 'admin' ? 'Admin' : 'Menu'}</span>
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              onClick={onClose}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <span className="nav-icon">{l.icon}</span>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="nav-link" style={{ cursor: 'default' }}>
            <span
              className="avatar"
              style={{ background: user?.avatarColor || '#ffc857', width: 28, height: 28, fontSize: '0.75rem' }}
            >
              {(user?.name || '?').charAt(0).toUpperCase()}
            </span>
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.name}
            </span>
          </div>
          <button className="btn btn-ghost btn-sm btn-block" onClick={logout}>
            Log out
          </button>
        </div>
      </aside>
    </>
  );
}
