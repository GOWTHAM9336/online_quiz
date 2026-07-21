// Seeds the database with an admin account and a few sample quizzes.
// Run with: npm run seed
require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('../lib/mongodb');
const User = require('../models/User');
const Quiz = require('../models/Quiz');
const Question = require('../models/Question');

async function run() {
  await connectDB();
  console.log('Connected to MongoDB. Seeding...');

  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@example.com').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMe123';

  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    const hashed = await bcrypt.hash(adminPassword, 10);
    admin = await User.create({
      name: 'Admin',
      email: adminEmail,
      password: hashed,
      role: 'admin',
      avatarColor: '#6c63ff',
    });
    console.log(`Created admin account: ${adminEmail} / ${adminPassword}`);
  } else {
    console.log('Admin account already exists, skipping.');
  }

  const existingQuiz = await Quiz.findOne({ title: 'General Knowledge Basics' });
  if (!existingQuiz) {
    const quiz = await Quiz.create({
      title: 'General Knowledge Basics',
      description: 'A quick warm-up quiz covering general knowledge topics.',
      category: 'General Knowledge',
      duration: 5,
      isPublished: true,
      difficulty: 'easy',
      createdBy: admin._id,
    });

    const questions = [
      {
        question: 'What is the capital of France?',
        optionA: 'Berlin',
        optionB: 'Madrid',
        optionC: 'Paris',
        optionD: 'Rome',
        correctAnswer: 'C',
      },
      {
        question: 'Which planet is known as the Red Planet?',
        optionA: 'Venus',
        optionB: 'Mars',
        optionC: 'Jupiter',
        optionD: 'Saturn',
        correctAnswer: 'B',
      },
      {
        question: 'How many continents are there on Earth?',
        optionA: '5',
        optionB: '6',
        optionC: '7',
        optionD: '8',
        correctAnswer: 'C',
      },
      {
        question: 'What is the largest ocean on Earth?',
        optionA: 'Atlantic',
        optionB: 'Indian',
        optionC: 'Arctic',
        optionD: 'Pacific',
        correctAnswer: 'D',
      },
      {
        question: 'Who wrote "Romeo and Juliet"?',
        optionA: 'Charles Dickens',
        optionB: 'William Shakespeare',
        optionC: 'Mark Twain',
        optionD: 'Jane Austen',
        correctAnswer: 'B',
      },
    ];

    await Question.insertMany(questions.map((q) => ({ ...q, quizId: quiz._id, marks: 1 })));
    quiz.totalMarks = questions.length;
    await quiz.save();
    console.log('Created sample quiz: General Knowledge Basics');
  } else {
    console.log('Sample quiz already exists, skipping.');
  }

  const existingScience = await Quiz.findOne({ title: 'JavaScript Fundamentals' });
  if (!existingScience) {
    const quiz = await Quiz.create({
      title: 'JavaScript Fundamentals',
      description: 'Test your core JavaScript knowledge.',
      category: 'Programming',
      duration: 8,
      isPublished: true,
      difficulty: 'medium',
      createdBy: admin._id,
    });

    const questions = [
      {
        question: 'Which keyword declares a block-scoped variable in JavaScript?',
        optionA: 'var',
        optionB: 'let',
        optionC: 'function',
        optionD: 'global',
        correctAnswer: 'B',
      },
      {
        question: 'What does "===" check in JavaScript?',
        optionA: 'Value only',
        optionB: 'Type only',
        optionC: 'Value and type',
        optionD: 'Reference only',
        correctAnswer: 'C',
      },
      {
        question: 'Which method converts JSON text into a JS object?',
        optionA: 'JSON.parse()',
        optionB: 'JSON.stringify()',
        optionC: 'JSON.object()',
        optionD: 'JSON.convert()',
        correctAnswer: 'A',
      },
      {
        question: 'What is the output of typeof null in JavaScript?',
        optionA: 'null',
        optionB: 'undefined',
        optionC: 'object',
        optionD: 'number',
        correctAnswer: 'C',
      },
    ];

    await Question.insertMany(questions.map((q) => ({ ...q, quizId: quiz._id, marks: 1 })));
    quiz.totalMarks = questions.length;
    await quiz.save();
    console.log('Created sample quiz: JavaScript Fundamentals');
  } else {
    console.log('Sample quiz already exists, skipping.');
  }

  console.log('Seeding complete.');
  await mongoose.disconnect();
  process.exit(0);
}

run().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
