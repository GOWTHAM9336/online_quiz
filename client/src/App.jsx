import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './components/AppLayout';

import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import NotFound from './pages/NotFound';

import Dashboard from './pages/Dashboard';
import QuizAttempt from './pages/QuizAttempt';
import QuizResult from './pages/QuizResult';
import ResultHistory from './pages/ResultHistory';
import Profile from './pages/Profile';
import Leaderboard from './pages/Leaderboard';

import AdminDashboard from './pages/AdminDashboard';
import AdminQuizzes from './pages/AdminQuizzes';
import AdminQuestions from './pages/AdminQuestions';
import AdminUsers from './pages/AdminUsers';
import AdminAttempts from './pages/AdminAttempts';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/app" element={<Navigate to="/app/dashboard" replace />} />
          <Route path="/app/dashboard" element={<Dashboard />} />
          <Route path="/app/quiz/:id" element={<QuizAttempt />} />
          <Route path="/app/result/:id" element={<QuizResult />} />
          <Route path="/app/results" element={<ResultHistory />} />
          <Route path="/app/leaderboard" element={<Leaderboard />} />
          <Route path="/app/profile" element={<Profile />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute role="admin" />}>
        <Route element={<AppLayout />}>
          <Route path="/app/admin" element={<AdminDashboard />} />
          <Route path="/app/admin/quizzes" element={<AdminQuizzes />} />
          <Route path="/app/admin/quizzes/:quizId/questions" element={<AdminQuestions />} />
          <Route path="/app/admin/users" element={<AdminUsers />} />
          <Route path="/app/admin/attempts" element={<AdminAttempts />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
