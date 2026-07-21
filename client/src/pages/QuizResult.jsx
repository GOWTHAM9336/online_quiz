import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/axios';
import Loader from '../components/Loader';
import PageHeader from '../components/PageHeader';

const LETTERS = ['A', 'B', 'C', 'D'];

export default function QuizResult() {
  const { id } = useParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/results/${id}`)
      .then((res) => setResult(res.data.result))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loader label="Grading your quiz…" />;
  if (!result) return null;

  const passed = result.percentage >= 40;

  return (
    <>
      <PageHeader title="Result" subtitle={result.quizId?.title} />

      <div className="glass card fade-in" style={{ maxWidth: 560, margin: '0 auto 1.6rem', textAlign: 'center' }}>
        <span className="label" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Your score</span>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: '3rem', fontWeight: 700, margin: '0.2rem 0' }}>
          {result.score} / {result.totalMarks}
        </div>
        <span className={`badge ${passed ? 'badge-correct' : 'badge-wrong'}`}>
          {result.percentage}% {passed ? '— nice work!' : '— keep practicing'}
        </span>
        <div className="grid grid-3" style={{ marginTop: '1.4rem' }}>
          <div>
            <div className="mono" style={{ fontWeight: 700 }}>{result.totalQuestions}</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Questions</div>
          </div>
          <div>
            <div className="mono" style={{ fontWeight: 700 }}>
              {result.answers.filter((a) => a.isCorrect).length}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Correct</div>
          </div>
          <div>
            <div className="mono" style={{ fontWeight: 700 }}>
              {Math.floor(result.timeTakenSeconds / 60)}m {result.timeTakenSeconds % 60}s
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Time taken</div>
          </div>
        </div>
      </div>

      <h3 style={{ maxWidth: 720, margin: '0 auto 1rem' }}>Answer review</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: 720, margin: '0 auto' }}>
        {result.answers.map((a, i) => (
          <div key={a.questionId} className="glass card">
            <div className="quiz-card-top">
              <h3 style={{ fontSize: '0.98rem' }}>
                {i + 1}. {a.question?.question}
              </h3>
              <span className={`badge ${a.isCorrect ? 'badge-correct' : 'badge-wrong'}`}>
                {a.isCorrect ? 'Correct' : 'Incorrect'}
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.8rem' }}>
              {LETTERS.map((letter) => {
                const text = a.question?.[`option${letter}`];
                if (!text) return null;
                let cls = '';
                if (letter === a.correctAnswer) cls = 'correct';
                else if (letter === a.selected) cls = 'wrong';
                return (
                  <div key={letter} className={`option-row ${cls}`} style={{ cursor: 'default' }}>
                    <span className="option-letter">{letter}</span>
                    <span>{text}</span>
                    {letter === a.selected && letter !== a.correctAnswer ? (
                      <span style={{ marginLeft: 'auto', fontSize: '0.75rem' }}>Your answer</span>
                    ) : null}
                    {letter === a.correctAnswer ? (
                      <span style={{ marginLeft: 'auto', fontSize: '0.75rem' }}>Correct answer</span>
                    ) : null}
                  </div>
                );
              })}
              {!a.selected && (
                <p style={{ fontSize: '0.8rem', color: 'var(--wrong)', margin: 0 }}>You didn't answer this one.</p>
              )}
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '0.8rem', marginTop: '1.8rem' }}>
        <Link className="btn btn-ghost" to="/app/results">View result history</Link>
        <Link className="btn btn-primary" to="/app/dashboard">Back to quizzes</Link>
      </div>
    </>
  );
}
