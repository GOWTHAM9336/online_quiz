import { useEffect, useState } from 'react';
import api from '../api/axios';
import PageHeader from '../components/PageHeader';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';

const medals = ['🥇', '🥈', '🥉'];

export default function Leaderboard() {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/leaderboard')
      .then((res) => setRows(res.data.leaderboard))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <PageHeader title="Leaderboard" subtitle="Top scorers across all quizzes." />

      {loading ? (
        <Loader />
      ) : rows.length === 0 ? (
        <EmptyState glyph="🏆" title="No attempts yet" hint="Be the first to complete a quiz!" />
      ) : (
        <div className="glass table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Student</th>
                <th>Best score</th>
                <th>Attempts</th>
                <th>Total points</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr
                  key={r.userId}
                  style={user?.id === r.userId ? { background: 'rgba(255,200,87,0.1)' } : undefined}
                >
                  <td>{medals[i] || `#${i + 1}`}</td>
                  <td style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <span className="avatar" style={{ width: 30, height: 30, fontSize: '0.75rem', background: r.avatarColor }}>
                      {r.name.charAt(0).toUpperCase()}
                    </span>
                    {r.name}
                  </td>
                  <td>
                    <span className="badge badge-accent">{r.bestPercentage}%</span>
                  </td>
                  <td>{r.totalAttempts}</td>
                  <td className="mono">{r.totalScore}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
