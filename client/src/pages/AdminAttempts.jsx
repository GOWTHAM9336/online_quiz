import { useEffect, useState } from 'react';
import api from '../api/axios';
import PageHeader from '../components/PageHeader';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';

export default function AdminAttempts() {
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/attempts')
      .then((res) => setAttempts(res.data.attempts))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <PageHeader title="Quiz attempts" subtitle="Every submission across every quiz, most recent first." />

      {loading ? (
        <Loader />
      ) : attempts.length === 0 ? (
        <EmptyState glyph="🧾" title="No attempts yet" hint="Attempts will show up here once students start taking quizzes." />
      ) : (
        <div className="glass table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Quiz</th>
                <th>Category</th>
                <th>Score</th>
                <th>Percentage</th>
                <th>Time taken</th>
                <th>Submitted</th>
              </tr>
            </thead>
            <tbody>
              {attempts.map((a) => (
                <tr key={a._id}>
                  <td>{a.userId?.name || 'Deleted user'}</td>
                  <td>{a.quizId?.title || 'Deleted quiz'}</td>
                  <td>{a.quizId?.category || '—'}</td>
                  <td className="mono">{a.score} / {a.totalMarks}</td>
                  <td>
                    <span className={`badge ${a.percentage >= 40 ? 'badge-correct' : 'badge-wrong'}`}>
                      {a.percentage}%
                    </span>
                  </td>
                  <td>{Math.floor(a.timeTakenSeconds / 60)}m {a.timeTakenSeconds % 60}s</td>
                  <td>{new Date(a.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
