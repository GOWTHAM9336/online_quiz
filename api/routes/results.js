const express = require('express');
const mongoose = require('mongoose');
const Question = require('../../models/Question');
const Quiz = require('../../models/Quiz');
const Result = require('../../models/Result');
const { verifyToken } = require('../../middleware/auth');

const router = express.Router();

// POST /api/submit  { quizId, answers: [{ questionId, selected }], timeTakenSeconds }
router.post('/submit', verifyToken, async (req, res) => {
  try {
    const { quizId, answers, timeTakenSeconds } = req.body || {};
    if (!quizId || !Array.isArray(answers)) {
      return res.status(400).json({ message: 'quizId and answers[] are required.' });
    }
    if (!mongoose.Types.ObjectId.isValid(quizId)) {
      return res.status(400).json({ message: 'Invalid quiz id.' });
    }

    const quiz = await Quiz.findById(quizId);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found.' });

    const questions = await Question.find({ quizId });
    const qMap = new Map(questions.map((q) => [String(q._id), q]));

    let score = 0;
    let totalMarks = 0;
    const gradedAnswers = questions.map((q) => {
      const found = answers.find((a) => String(a.questionId) === String(q._id));
      const selected = found ? found.selected : null;
      const isCorrect = selected === q.correctAnswer;
      totalMarks += q.marks || 1;
      if (isCorrect) score += q.marks || 1;
      return {
        questionId: q._id,
        selected,
        correctAnswer: q.correctAnswer,
        isCorrect,
      };
    });

    const percentage = totalMarks > 0 ? Math.round((score / totalMarks) * 10000) / 100 : 0;

    const result = await Result.create({
      userId: req.user.id,
      quizId,
      score,
      totalQuestions: questions.length,
      totalMarks,
      percentage,
      answers: gradedAnswers,
      timeTakenSeconds: timeTakenSeconds || 0,
    });

    return res.status(201).json({ result });
  } catch (err) {
    console.error('Submit error:', err);
    return res.status(500).json({ message: 'Could not submit quiz.' });
  }
});

// GET /api/results -> history for logged-in user
router.get('/results', verifyToken, async (req, res) => {
  try {
    const results = await Result.find({ userId: req.user.id })
      .populate('quizId', 'title category duration')
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ results });
  } catch (err) {
    console.error('Results history error:', err);
    return res.status(500).json({ message: 'Could not load result history.' });
  }
});

// GET /api/results/:id -> detailed review (with questions + correct answers)
router.get('/results/:id', verifyToken, async (req, res) => {
  try {
    const result = await Result.findById(req.params.id).populate('quizId').lean();
    if (!result) return res.status(404).json({ message: 'Result not found.' });

    if (String(result.userId) !== String(req.user.id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You cannot view this result.' });
    }

    const questionIds = result.answers.map((a) => a.questionId);
    const questions = await Question.find({ _id: { $in: questionIds } }).lean();
    const qMap = new Map(questions.map((q) => [String(q._id), q]));

    const review = result.answers.map((a) => ({
      ...a,
      question: qMap.get(String(a.questionId)) || null,
    }));

    return res.json({ result: { ...result, answers: review } });
  } catch (err) {
    console.error('Result detail error:', err);
    return res.status(500).json({ message: 'Could not load result.' });
  }
});

module.exports = router;
