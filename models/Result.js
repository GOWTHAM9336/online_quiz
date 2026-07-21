const mongoose = require('mongoose');

const AnswerSchema = new mongoose.Schema(
  {
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question' },
    selected: { type: String, enum: ['A', 'B', 'C', 'D', null], default: null },
    correctAnswer: { type: String, enum: ['A', 'B', 'C', 'D'] },
    isCorrect: { type: Boolean, default: false },
  },
  { _id: false }
);

const ResultSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    quizId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz',
      required: true,
      index: true,
    },
    score: { type: Number, required: true },
    totalQuestions: { type: Number, required: true },
    totalMarks: { type: Number, default: 0 },
    percentage: { type: Number, required: true },
    answers: [AnswerSchema],
    timeTakenSeconds: { type: Number, default: 0 },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.Result || mongoose.model('Result', ResultSchema);
