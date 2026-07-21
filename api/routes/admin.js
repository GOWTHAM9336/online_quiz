const express = require('express');
const mongoose = require('mongoose');
const Quiz = require('../../models/Quiz');
const Question = require('../../models/Question');
const User = require('../../models/User');
const Result = require('../../models/Result');
const { verifyToken, requireAdmin } = require('../../middleware/auth');

const router = express.Router();
router.use(verifyToken, requireAdmin);

// ---------- Dashboard stats ----------
// GET /api/admin/stats
router.get('/stats', async (req, res) => {
  try {
    const [totalUsers, totalQuizzes, totalQuestions, totalAttempts] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      Quiz.countDocuments(),
      Question.countDocuments(),
      Result.countDocuments(),
    ]);

    const avgAgg = await Result.aggregate([
      { $group: { _id: null, avgPercentage: { $avg: '$percentage' } } },
    ]);
    const avgPercentage = avgAgg.length ? Math.round(avgAgg[0].avgPercentage * 100) / 100 : 0;

    const byCategory = await Quiz.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    const attemptsPerDay = await Result.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 14 },
    ]);

    return res.json({
      totalUsers,
      totalQuizzes,
      totalQuestions,
      totalAttempts,
      avgPercentage,
      byCategory,
      attemptsPerDay,
    });
  } catch (err) {
    console.error('Admin stats error:', err);
    return res.status(500).json({ message: 'Could not load statistics.' });
  }
});

// ---------- Quizzes ----------
// GET /api/admin/quizzes -> all quizzes (published or not) with question counts
router.get('/quizzes', async (req, res) => {
  try {
    const quizzes = await Quiz.find().sort({ createdAt: -1 }).lean();
    const withCounts = await Promise.all(
      quizzes.map(async (q) => ({
        ...q,
        questionCount: await Question.countDocuments({ quizId: q._id }),
      }))
    );
    return res.json({ quizzes: withCounts });
  } catch (err) {
    console.error('Admin list quizzes error:', err);
    return res.status(500).json({ message: 'Could not load quizzes.' });
  }
});

// POST /api/admin/quiz
router.post('/quiz', async (req, res) => {
  try {
    const { title, description, category, duration, isPublished, difficulty } = req.body || {};
    if (!title || !category || !duration) {
      return res.status(400).json({ message: 'Title, category and duration are required.' });
    }
    const quiz = await Quiz.create({
      title,
      description,
      category,
      duration,
      isPublished: !!isPublished,
      difficulty: difficulty || 'medium',
      createdBy: req.user.id,
    });
    return res.status(201).json({ quiz });
  } catch (err) {
    console.error('Create quiz error:', err);
    return res.status(500).json({ message: 'Could not create quiz.' });
  }
});

// PUT /api/admin/quiz/:id
router.put('/quiz/:id', async (req, res) => {
  try {
    const quiz = await Quiz.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!quiz) return res.status(404).json({ message: 'Quiz not found.' });
    return res.json({ quiz });
  } catch (err) {
    console.error('Update quiz error:', err);
    return res.status(500).json({ message: 'Could not update quiz.' });
  }
});

// DELETE /api/admin/quiz/:id
router.delete('/quiz/:id', async (req, res) => {
  try {
    const quiz = await Quiz.findByIdAndDelete(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found.' });
    await Question.deleteMany({ quizId: req.params.id });
    await Result.deleteMany({ quizId: req.params.id });
    return res.json({ message: 'Quiz deleted.' });
  } catch (err) {
    console.error('Delete quiz error:', err);
    return res.status(500).json({ message: 'Could not delete quiz.' });
  }
});

// ---------- Questions ----------
// GET /api/admin/questions?quizId=
router.get('/questions', async (req, res) => {
  try {
    const { quizId } = req.query;
    if (!quizId) return res.status(400).json({ message: 'quizId query param is required.' });
    const questions = await Question.find({ quizId }).sort({ createdAt: 1 }).lean();
    return res.json({ questions });
  } catch (err) {
    console.error('List questions error:', err);
    return res.status(500).json({ message: 'Could not load questions.' });
  }
});

// POST /api/admin/question
router.post('/question', async (req, res) => {
  try {
    const { quizId, question, optionA, optionB, optionC, optionD, correctAnswer, marks } =
      req.body || {};
    if (!quizId || !question || !optionA || !optionB || !optionC || !optionD || !correctAnswer) {
      return res.status(400).json({ message: 'All question fields are required.' });
    }
    if (!mongoose.Types.ObjectId.isValid(quizId)) {
      return res.status(400).json({ message: 'Invalid quiz id.' });
    }
    const quiz = await Quiz.findById(quizId);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found.' });

    const q = await Question.create({
      quizId,
      question,
      optionA,
      optionB,
      optionC,
      optionD,
      correctAnswer,
      marks: marks || 1,
    });

    const count = await Question.countDocuments({ quizId });
    const marksAgg = await Question.aggregate([
      { $match: { quizId: new mongoose.Types.ObjectId(quizId) } },
      { $group: { _id: null, total: { $sum: '$marks' } } },
    ]);
    quiz.totalMarks = marksAgg.length ? marksAgg[0].total : 0;
    await quiz.save();

    return res.status(201).json({ question: q, questionCount: count });
  } catch (err) {
    console.error('Create question error:', err);
    return res.status(500).json({ message: 'Could not create question.' });
  }
});

// PUT /api/admin/question/:id
router.put('/question/:id', async (req, res) => {
  try {
    const q = await Question.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!q) return res.status(404).json({ message: 'Question not found.' });

    const marksAgg = await Question.aggregate([
      { $match: { quizId: q.quizId } },
      { $group: { _id: null, total: { $sum: '$marks' } } },
    ]);
    await Quiz.findByIdAndUpdate(q.quizId, {
      totalMarks: marksAgg.length ? marksAgg[0].total : 0,
    });

    return res.json({ question: q });
  } catch (err) {
    console.error('Update question error:', err);
    return res.status(500).json({ message: 'Could not update question.' });
  }
});

// DELETE /api/admin/question/:id
router.delete('/question/:id', async (req, res) => {
  try {
    const q = await Question.findByIdAndDelete(req.params.id);
    if (!q) return res.status(404).json({ message: 'Question not found.' });

    const marksAgg = await Question.aggregate([
      { $match: { quizId: q.quizId } },
      { $group: { _id: null, total: { $sum: '$marks' } } },
    ]);
    await Quiz.findByIdAndUpdate(q.quizId, {
      totalMarks: marksAgg.length ? marksAgg[0].total : 0,
    });

    return res.json({ message: 'Question deleted.' });
  } catch (err) {
    console.error('Delete question error:', err);
    return res.status(500).json({ message: 'Could not delete question.' });
  }
});

// ---------- Users ----------
// GET /api/admin/users
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 }).lean();
    return res.json({ users });
  } catch (err) {
    console.error('List users error:', err);
    return res.status(500).json({ message: 'Could not load users.' });
  }
});

// DELETE /api/admin/user/:id
router.delete('/user/:id', async (req, res) => {
  try {
    if (String(req.params.id) === String(req.user.id)) {
      return res.status(400).json({ message: 'You cannot delete your own account.' });
    }
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    return res.json({ message: 'User deleted.' });
  } catch (err) {
    console.error('Delete user error:', err);
    return res.status(500).json({ message: 'Could not delete user.' });
  }
});

// PUT /api/admin/user/:id -> update role
router.put('/user/:id', async (req, res) => {
  try {
    const { role } = req.body || {};
    if (!['admin', 'student'].includes(role)) {
      return res.status(400).json({ message: 'Role must be admin or student.' });
    }
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
    if (!user) return res.status(404).json({ message: 'User not found.' });
    return res.json({ user });
  } catch (err) {
    console.error('Update user error:', err);
    return res.status(500).json({ message: 'Could not update user.' });
  }
});

// ---------- Quiz attempts ----------
// GET /api/admin/attempts?quizId=optional
router.get('/attempts', async (req, res) => {
  try {
    const { quizId } = req.query;
    const filter = {};
    if (quizId) filter.quizId = quizId;
    const attempts = await Result.find(filter)
      .populate('userId', 'name email')
      .populate('quizId', 'title category')
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();
    return res.json({ attempts });
  } catch (err) {
    console.error('Attempts error:', err);
    return res.status(500).json({ message: 'Could not load attempts.' });
  }
});

module.exports = router;
