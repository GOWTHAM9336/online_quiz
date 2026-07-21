const express = require('express');
const Quiz = require('../../models/Quiz');
const Question = require('../../models/Question');
const { verifyToken } = require('../../middleware/auth');

const router = express.Router();

// GET /api/quizzes?category=&search=
router.get('/quizzes', verifyToken, async (req, res) => {
  try {
    const { category, search } = req.query;
    const filter = { isPublished: true };
    if (category && category !== 'all') filter.category = category;
    if (search) filter.title = { $regex: search, $options: 'i' };

    const quizzes = await Quiz.find(filter).sort({ createdAt: -1 }).lean();

    const withCounts = await Promise.all(
      quizzes.map(async (q) => {
        const count = await Question.countDocuments({ quizId: q._id });
        return { ...q, questionCount: count };
      })
    );

    const categories = await Quiz.distinct('category', { isPublished: true });

    return res.json({ quizzes: withCounts, categories });
  } catch (err) {
    console.error('List quizzes error:', err);
    return res.status(500).json({ message: 'Could not load quizzes.' });
  }
});

// GET /api/quizzes/:id -> quiz + questions WITHOUT correct answers (for taking the quiz)
router.get('/quizzes/:id', verifyToken, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id).lean();
    if (!quiz) return res.status(404).json({ message: 'Quiz not found.' });

    const questions = await Question.find({ quizId: quiz._id })
      .select('-correctAnswer')
      .lean();

    return res.json({ quiz, questions });
  } catch (err) {
    console.error('Get quiz error:', err);
    return res.status(500).json({ message: 'Could not load quiz.' });
  }
});

module.exports = router;
