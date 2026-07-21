import { useEffect, useState } from 'react';
import api from '../api/axios';
import PageHeader from '../components/PageHeader';
import Loader from '../components/Loader';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/results').then((res) => {
      const results = res.data.results;
      const attempts = results.length;
      const avg = attempts
        ? Math.round((results.reduce((s, r) => s + r.percentage, 0) / attempts) * 100) / 100
        : 0;
      const best = attempts ? Math.max(...results.map((r) => r.percentage)) : 0;
      setStats({ attempts, avg, best });
    });
  }, []);

  return (
    <>
      <PageHeader title="Profile" subtitle="Your account details and quiz activity." />

      <div className="glass card fade-in" style={{ maxWidth: 560, display: 'flex', gap: '1.2rem', alignItems: 'center' }}>
        <span className="avatar" style={{ width: 64, height: 64, fontSize: '1.6rem', background: user?.avatarColor }}>
          {(user?.name || '?').charAt(0).toUpperCase()}
        </span>
        <div>
          <h2 style={{ margin: 0 }}>{user?.name}</h2>
          <p style={{ margin: '0.2rem 0' }}>{user?.email}</p>
          <span className="badge badge-accent">{user?.role}</span>
        </div>
      </div>

      <h3 style={{ marginTop: '1.8rem' }}>Activity</h3>
      {!stats ? (
        <Loader />
      ) : (
        <div className="grid grid-3">
          <div className="glass card stat-card">
            <span className="label">Quizzes attempted</span>
            <span className="value">{stats.attempts}</span>
          </div>
          <div className="glass card stat-card">
            <span className="label">Average score</span>
            <span className="value">{stats.avg}%</span>
          </div>
          <div className="glass card stat-card">
            <span className="label">Best score</span>
            <span className="value">{stats.best}%</span>
          </div>
        </div>
      )}
    </>
  );
}
