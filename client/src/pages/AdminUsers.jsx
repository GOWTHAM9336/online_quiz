import { useEffect, useState } from 'react';
import api from '../api/axios';
import PageHeader from '../components/PageHeader';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

export default function AdminUsers() {
  const { user: me } = useAuth();
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/users');
      setUsers(res.data.users);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleRole = async (u) => {
    const role = u.role === 'admin' ? 'student' : 'admin';
    try {
      await api.put(`/admin/user/${u._id}`, { role });
      toast.success(`${u.name} is now ${role === 'admin' ? 'an admin' : 'a student'}.`);
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not update role.');
    }
  };

  const remove = async (u) => {
    if (!window.confirm(`Delete ${u.name}'s account? This cannot be undone.`)) return;
    try {
      await api.delete(`/admin/user/${u._id}`);
      toast.success('User deleted.');
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not delete user.');
    }
  };

  return (
    <>
      <PageHeader title="Users" subtitle="Manage student and admin accounts." />

      {loading ? (
        <Loader />
      ) : users.length === 0 ? (
        <EmptyState glyph="👥" title="No users yet" />
      ) : (
        <div className="glass table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <span className="avatar" style={{ width: 30, height: 30, fontSize: '0.75rem', background: u.avatarColor }}>
                      {u.name.charAt(0).toUpperCase()}
                    </span>
                    {u.name} {u._id === me?.id ? <span style={{ color: 'var(--text-faint)' }}> (you)</span> : null}
                  </td>
                  <td>{u.email}</td>
                  <td><span className={`badge ${u.role === 'admin' ? 'badge-accent' : ''}`}>{u.role}</span></td>
                  <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td style={{ display: 'flex', gap: '0.4rem' }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => toggleRole(u)} disabled={u._id === me?.id}>
                      Make {u.role === 'admin' ? 'student' : 'admin'}
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => remove(u)} disabled={u._id === me?.id}>
                      Delete
                    </button>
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
