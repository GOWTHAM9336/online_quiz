import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
} from 'recharts';
import api from '../api/axios';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import Loader from '../components/Loader';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/admin/stats').then((res) => setStats(res.data));
  }, []);

  if (!stats) return <Loader label="Crunching numbers…" />;

  const axisColor = 'var(--text-muted)';

  return (
    <>
      <PageHeader title="Admin overview" subtitle="A snapshot of how Quizzical is being used." />

      <div className="grid grid-4">
        <StatCard label="Students" value={stats.totalUsers} />
        <StatCard label="Quizzes" value={stats.totalQuizzes} />
        <StatCard label="Questions" value={stats.totalQuestions} />
        <StatCard label="Attempts" value={stats.totalAttempts} hint={`${stats.avgPercentage}% avg score`} />
      </div>

      <div className="grid grid-2" style={{ marginTop: '1.4rem' }}>
        <div className="glass card">
          <h3>Quizzes by category</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={stats.byCategory.map((c) => ({ name: c._id || 'Uncategorized', count: c.count }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis dataKey="name" stroke={axisColor} fontSize={12} />
              <YAxis allowDecimals={false} stroke={axisColor} fontSize={12} />
              <Tooltip contentStyle={{ background: '#1a1440', border: 'none', borderRadius: 8 }} />
              <Bar dataKey="count" fill="#ffc857" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="glass card">
          <h3>Attempts (last 14 days)</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={stats.attemptsPerDay.map((d) => ({ name: d._id, count: d.count }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis dataKey="name" stroke={axisColor} fontSize={11} />
              <YAxis allowDecimals={false} stroke={axisColor} fontSize={12} />
              <Tooltip contentStyle={{ background: '#1a1440', border: 'none', borderRadius: 8 }} />
              <Line type="monotone" dataKey="count" stroke="#3ddc97" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </>
  );
}
