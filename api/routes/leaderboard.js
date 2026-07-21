const express = require('express');
const mongoose = require('mongoose');
const Result = require('../../models/Result');
const { verifyToken } = require('../../middleware/auth');

const router = express.Router();

// GET /api/leaderboard?quizId=optional
router.get('/leaderboard', verifyToken, async (req, res) => {
  try {
    const { quizId } = req.query;
    const match = {};
    if (quizId && mongoose.Types.ObjectId.isValid(quizId)) {
      match.quizId = new mongoose.Types.ObjectId(quizId);
    }

    const pipeline = [
      { $match: match },
      {
        $group: {
          _id: '$userId',
          bestPercentage: { $max: '$percentage' },
          totalAttempts: { $sum: 1 },
          totalScore: { $sum: '$score' },
        },
      },
      { $sort: { bestPercentage: -1, totalAttempts: -1 } },
      { $limit: 50 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: '$user' },
      {
        $project: {
          _id: 0,
          userId: '$_id',
          name: '$user.name',
          avatarColor: '$user.avatarColor',
          bestPercentage: 1,
          totalAttempts: 1,
          totalScore: 1,
        },
      },
    ];

    const leaderboard = await Result.aggregate(pipeline);
    return res.json({ leaderboard });
  } catch (err) {
    console.error('Leaderboard error:', err);
    return res.status(500).json({ message: 'Could not load leaderboard.' });
  }
});

module.exports = router;
