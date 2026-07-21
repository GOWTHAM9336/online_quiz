import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import PageHeader from '../components/PageHeader';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import { useToast } from '../context/ToastContext';

const emptyForm = { title: '', description: '', category: '', duration: 10, difficulty: 'medium', isPublished: false };

export default function AdminQuizzes() {
  const toast = useToast();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // { mode: 'create'|'edit', data }
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/quizzes');
      setQuizzes(res.data.quizzes);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setForm(emptyForm);
    setModal({ mode: 'create' });
  };

  const openEdit = (q) => {
    setForm({
      title: q.title,
      description: q.description || '',
      category: q.category,
      duration: q.duration,
      difficulty: q.difficulty,
      isPublished: q.isPublished,
    });
    setModal({ mode: 'edit', id: q._id });
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (modal.mode === 'create') {
        await api.post('/admin/quiz', form);
        toast.success('Quiz created.');
      } else {
        await api.put(`/admin/quiz/${modal.id}`, form);
        toast.success('Quiz updated.');
      }
      setModal(null);
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not save quiz.');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (q) => {
    if (!window.confirm(`Delete "${q.title}"? This also deletes its questions and results.`)) return;
    try {
      await api.delete(`/admin/quiz/${q._id}`);
      toast.success('Quiz deleted.');
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not delete quiz.');
    }
  };

  const togglePublish = async (q) => {
    try {
      await api.put(`/admin/quiz/${q._id}`, { isPublished: !q.isPublished });
      load();
    } catch {
      toast.error('Could not update quiz.');
    }
  };

  return (
    <>
      <PageHeader
        title="Quizzes"
        subtitle="Create, publish, and manage every quiz."
        actions={<button className="btn btn-primary" onClick={openCreate}>+ New quiz</button>}
      />

      {loading ? (
        <Loader />
      ) : quizzes.length === 0 ? (
        <EmptyState glyph="📝" title="No quizzes yet" hint="Create your first quiz to get started." />
      ) : (
        <div className="glass table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Duration</th>
                <th>Questions</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {quizzes.map((q) => (
                <tr key={q._id}>
                  <td>{q.title}</td>
                  <td>{q.category}</td>
                  <td>{q.duration} min</td>
                  <td>{q.questionCount}</td>
                  <td>
                    <span
                      className={`badge ${q.isPublished ? 'badge-correct' : 'badge-accent'}`}
                      style={{ cursor: 'pointer' }}
                      onClick={() => togglePublish(q)}
                      title="Click to toggle"
                    >
                      {q.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    <Link className="btn btn-ghost btn-sm" to={`/app/admin/quizzes/${q._id}/questions`}>
                      Questions
                    </Link>
                    <button className="btn btn-ghost btn-sm" onClick={() => openEdit(q)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => remove(q)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <Modal title={modal.mode === 'create' ? 'New quiz' : 'Edit quiz'} onClose={() => setModal(null)}>
          <form onSubmit={save}>
            <div className="field">
              <label>Title</label>
              <input
                className="input"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Description</label>
              <textarea
                className="input"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <div className="grid grid-2">
              <div className="field">
                <label>Category</label>
                <input
                  className="input"
                  required
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Duration (minutes)</label>
                <input
                  type="number"
                  min={1}
                  className="input"
                  required
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })}
                />
              </div>
            </div>
            <div className="grid grid-2">
              <div className="field">
                <label>Difficulty</label>
                <select
                  className="input"
                  value={form.difficulty}
                  onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
              <div className="field">
                <label>Status</label>
                <select
                  className="input"
                  value={form.isPublished ? 'yes' : 'no'}
                  onChange={(e) => setForm({ ...form, isPublished: e.target.value === 'yes' })}
                >
                  <option value="no">Draft</option>
                  <option value="yes">Published</option>
                </select>
              </div>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : 'Save quiz'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
