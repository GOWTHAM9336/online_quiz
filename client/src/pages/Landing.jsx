import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

export default function Landing() {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();

  return (
    <div className="hero">
      <div className="hero-nav">
        <div className="brand">
          <span className="brand-mark"><span /></span>
          Quizzical
        </div>
        <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
          <button className="icon-btn" onClick={toggleTheme} aria-label="Toggle theme">
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          {user ? (
            <Link className="btn btn-primary" to="/app/dashboard">Go to dashboard</Link>
          ) : (
            <>
              <Link className="btn btn-ghost" to="/login">Log in</Link>
              <Link className="btn btn-primary" to="/register">Get started</Link>
            </>
          )}
        </div>
      </div>

      <div className="hero-main">
        <div className="fade-in">
          <span className="badge badge-accent" style={{ marginBottom: '1rem', display: 'inline-flex' }}>
            Timed · Scored · Instant results
          </span>
          <h1>Quizzes that feel like a game, graded like an exam.</h1>
          <p className="lead">
            Browse quizzes by category, race the clock, and see exactly which answers you got
            right the second you submit. Climb the leaderboard, track your history, and get
            better one attempt at a time.
          </p>
          <div className="hero-actions">
            <Link className="btn btn-primary" to="/register">Create free account</Link>
            <Link className="btn btn-ghost" to="/login">I already have an account</Link>
          </div>
          <div className="hero-pills">
            <span className="badge">⏱️ Auto-submit on timeout</span>
            <span className="badge">✅ Instant answer review</span>
            <span className="badge">🏆 Live leaderboard</span>
            <span className="badge">📊 Result history</span>
          </div>
        </div>
      </div>
    </div>
  );
}
