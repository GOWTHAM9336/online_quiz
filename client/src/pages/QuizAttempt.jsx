import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import Loader from '../components/Loader';
import Timer from '../components/Timer';
import { useToast } from '../context/ToastContext';

const LETTERS = ['A', 'B', 'C', 'D'];

export default function QuizAttempt() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const startedAt = useRef(Date.now());
  const submittedRef = useRef(false);

  useEffect(() => {
    api
      .get(`/quizzes/${id}`)
      .then((res) => {
        setQuiz(res.data.quiz);
        setQuestions(res.data.questions);
        startedAt.current = Date.now();
      })
      .catch(() => toast.error('Could not load this quiz.'))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const submit = useCallback(
    async (auto = false) => {
      if (submittedRef.current) return;
      submittedRef.current = true;
      setSubmitting(true);
      const timeTakenSeconds = Math.round((Date.now() - startedAt.current) / 1000);
      const payload = {
        quizId: id,
        timeTakenSeconds,
        answers: Object.entries(answers).map(([questionId, selected]) => ({ questionId, selected })),
      };
      try {
        const res = await api.post('/submit', payload);
        toast[auto ? 'info' : 'success'](auto ? "Time's up — quiz submitted!" : 'Quiz submitted!');
        navigate(`/app/result/${res.data.result._id}`, { replace: true });
      } catch (err) {
        submittedRef.current = false;
        setSubmitting(false);
        toast.error(err?.response?.data?.message || 'Could not submit quiz.');
      }
    },
    [answers, id, navigate, toast]
  );

  if (loading) return <Loader label="Preparing your quiz…" />;
  if (!quiz) return null;

  const q = questions[index];
  const answeredCount = Object.keys(answers).length;

  return (
    <>
      <div className="topbar">
        <div>
          <h1>{quiz.title}</h1>
          <p style={{ margin: 0 }}>Question {index + 1} of {questions.length}</p>
        </div>
        <Timer durationSeconds={quiz.duration * 60} onExpire={() => submit(true)} />
      </div>

      <div className="progress-track" style={{ marginBottom: '1.4rem' }}>
        <div className="progress-fill" style={{ width: `${((index + 1) / questions.length) * 100}%` }} />
      </div>

      <div className="glass card fade-in" key={q._id} style={{ maxWidth: 720, margin: '0 auto' }}>
        <span className="badge badge-accent" style={{ marginBottom: '0.9rem', display: 'inline-flex' }}>
          {q.marks} mark{q.marks > 1 ? 's' : ''}
        </span>
        <h3>{q.question}</h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem', margin: '1.2rem 0' }}>
          {LETTERS.map((letter) => {
            const optionText = q[`option${letter}`];
            if (!optionText) return null;
            const selected = answers[q._id] === letter;
            return (
              <div
                key={letter}
                className={`option-row ${selected ? 'selected' : ''}`}
                onClick={() => setAnswers((a) => ({ ...a, [q._id]: letter }))}
              >
                <span className="option-letter">{letter}</span>
                <span>{optionText}</span>
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.8rem', flexWrap: 'wrap' }}>
          <button className="btn btn-ghost" disabled={index === 0} onClick={() => setIndex((i) => i - 1)}>
            ← Previous
          </button>
          <span style={{ alignSelf: 'center', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            {answeredCount} / {questions.length} answered
          </span>
          {index < questions.length - 1 ? (
            <button className="btn btn-primary" onClick={() => setIndex((i) => i + 1)}>
              Next →
            </button>
          ) : (
            <button className="btn btn-primary" disabled={submitting} onClick={() => submit(false)}>
              {submitting ? 'Submitting…' : 'Submit quiz'}
            </button>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', marginTop: '1.4rem', flexWrap: 'wrap' }}>
        {questions.map((qq, i) => (
          <button
            key={qq._id}
            className="btn btn-sm"
            style={{
              width: 38,
              padding: 0,
              background: i === index ? 'var(--accent)' : answers[qq._id] ? 'var(--surface-strong)' : 'var(--surface)',
              color: i === index ? 'var(--accent-ink)' : 'var(--text)',
              border: '1px solid var(--border-strong)',
            }}
            onClick={() => setIndex(i)}
          >
            {i + 1}
          </button>
        ))}
      </div>
    </>
  );
}
