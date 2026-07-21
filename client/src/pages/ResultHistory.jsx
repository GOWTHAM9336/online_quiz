import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import PageHeader from '../components/PageHeader';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';

export default function ResultHistory() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/results')
      .then((res) => setResults(res.data.results))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <PageHeader title="Result history" subtitle="Every quiz you've attempted, most recent first." />

      {loading ? (
        <Loader />
      ) : results.length === 0 ? (
        <EmptyState glyph="📊" title="No attempts yet" hint="Take a quiz to see your results here." />
      ) : (
        <div className="glass table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Quiz</th>
                <th>Category</th>
                <th>Score</th>
                <th>Percentage</th>
                <th>Date</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {results.map((r) => (
                <tr key={r._id}>
                  <td>{r.quizId?.title || 'Deleted quiz'}</td>
                  <td>{r.quizId?.category || '—'}</td>
                  <td className="mono">{r.score} / {r.totalMarks}</td>
                  <td>
                    <span className={`badge ${r.percentage >= 40 ? 'badge-correct' : 'badge-wrong'}`}>
                      {r.percentage}%
                    </span>
                  </td>
                  <td>{new Date(r.createdAt).toLocaleString()}</td>
                  <td>
                    <Link className="btn btn-ghost btn-sm" to={`/app/result/${r._id}`}>Review</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
