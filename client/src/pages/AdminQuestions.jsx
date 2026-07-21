import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/axios';
import PageHeader from '../components/PageHeader';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import { useToast } from '../context/ToastContext';

const emptyForm = {
  question: '',
  optionA: '',
  optionB: '',
  optionC: '',
  optionD: '',
  correctAnswer: 'A',
  marks: 1,
};

export default function AdminQuestions() {
  const { quizId } = useParams();
  const toast = useToast();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/questions', { params: { quizId } });
      setQuestions(res.data.questions);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quizId]);

  const openCreate = () => {
    setForm(emptyForm);
    setModal({ mode: 'create' });
  };

  const openEdit = (q) => {
    setForm({
      question: q.question,
      optionA: q.optionA,
      optionB: q.optionB,
      optionC: q.optionC,
      optionD: q.optionD,
      correctAnswer: q.correctAnswer,
      marks: q.marks,
    });
    setModal({ mode: 'edit', id: q._id });
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (modal.mode === 'create') {
        await api.post('/admin/question', { ...form, quizId });
        toast.success('Question added.');
      } else {
        await api.put(`/admin/question/${modal.id}`, form);
        toast.success('Question updated.');
      }
      setModal(null);
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not save question.');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (q) => {
    if (!window.confirm('Delete this question?')) return;
    try {
      await api.delete(`/admin/question/${q._id}`);
      toast.success('Question deleted.');
      load();
    } catch {
      toast.error('Could not delete question.');
    }
  };

  return (
    <>
      <PageHeader
        title="Questions"
        subtitle={<Link to="/app/admin/quizzes">← Back to all quizzes</Link>}
        actions={<button className="btn btn-primary" onClick={openCreate}>+ Add question</button>}
      />

      {loading ? (
        <Loader />
      ) : questions.length === 0 ? (
        <EmptyState glyph="❓" title="No questions yet" hint="Add your first question to this quiz." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {questions.map((q, i) => (
            <div key={q._id} className="glass card">
              <div className="quiz-card-top">
                <h3 style={{ fontSize: '0.98rem' }}>{i + 1}. {q.question}</h3>
                <span className="badge badge-accent">{q.marks} mark{q.marks > 1 ? 's' : ''}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', margin: '0.7rem 0' }}>
                {['A', 'B', 'C', 'D'].map((letter) => (
                  <div
                    key={letter}
                    className={`option-row ${letter === q.correctAnswer ? 'correct' : ''}`}
                    style={{ cursor: 'default', padding: '0.6rem 0.9rem' }}
                  >
                    <span className="option-letter">{letter}</span>
                    <span>{q[`option${letter}`]}</span>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button className="btn btn-ghost btn-sm" onClick={() => openEdit(q)}>Edit</button>
                <button className="btn btn-danger btn-sm" onClick={() => remove(q)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <Modal title={modal.mode === 'create' ? 'Add question' : 'Edit question'} onClose={() => setModal(null)}>
          <form onSubmit={save}>
            <div className="field">
              <label>Question</label>
              <textarea
                className="input"
                required
                value={form.question}
                onChange={(e) => setForm({ ...form, question: e.target.value })}
              />
            </div>
            {['A', 'B', 'C', 'D'].map((letter) => (
              <div className="field" key={letter}>
                <label>Option {letter}</label>
                <input
                  className="input"
                  required
                  value={form[`option${letter}`]}
                  onChange={(e) => setForm({ ...form, [`option${letter}`]: e.target.value })}
                />
              </div>
            ))}
            <div className="grid grid-2">
              <div className="field">
                <label>Correct answer</label>
                <select
                  className="input"
                  value={form.correctAnswer}
                  onChange={(e) => setForm({ ...form, correctAnswer: e.target.value })}
                >
                  {['A', 'B', 'C', 'D'].map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Marks</label>
                <input
                  type="number"
                  min={1}
                  className="input"
                  value={form.marks}
                  onChange={(e) => setForm({ ...form, marks: Number(e.target.value) })}
                />
              </div>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : 'Save question'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
