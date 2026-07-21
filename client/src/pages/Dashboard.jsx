import { useEffect, useState } from 'react';
import api from '../api/axios';
import PageHeader from '../components/PageHeader';
import QuizCard from '../components/QuizCard';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const [quizzes, setQuizzes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (category !== 'all') params.category = category;
      if (search) params.search = search;
      const res = await api.get('/quizzes', { params });
      setQuizzes(res.data.quizzes);
      setCategories(res.data.categories);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, search]);

  return (
    <>
      <PageHeader
        title={`Hey, ${user?.name?.split(' ')[0] || 'there'} 👋`}
        subtitle="Pick a quiz below and start whenever you're ready."
      />

      <div className="section-title">
        <div className="pill-tabs">
          <button
            className={`pill-tab ${category === 'all' ? 'active' : ''}`}
            onClick={() => setCategory('all')}
          >
            All categories
          </button>
          {categories.map((c) => (
            <button
              key={c}
              className={`pill-tab ${category === c ? 'active' : ''}`}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <input
          className="input"
          style={{ maxWidth: 260 }}
          placeholder="Search quizzes…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <Loader label="Loading quizzes…" />
      ) : quizzes.length === 0 ? (
        <EmptyState
          glyph="🔍"
          title="No quizzes found"
          hint="Try a different category or search term."
        />
      ) : (
        <div className="grid grid-3">
          {quizzes.map((q) => (
            <QuizCard key={q._id} quiz={q} />
          ))}
        </div>
      )}
    </>
  );
}
