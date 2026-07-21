import { useNavigate } from 'react-router-dom';

const difficultyColor = { easy: 'correct', medium: 'accent', hard: 'wrong' };

export default function QuizCard({ quiz }) {
  const navigate = useNavigate();
  return (
    <div className="glass card quiz-card">
      <div className="quiz-card-top">
        <h3>{quiz.title}</h3>
        <span className={`badge badge-${difficultyColor[quiz.difficulty] || 'accent'}`}>
          {quiz.difficulty}
        </span>
      </div>
      <p style={{ margin: 0, fontSize: '0.88rem' }}>{quiz.description || 'No description provided.'}</p>
      <div className="quiz-meta">
        <span>🏷️ {quiz.category}</span>
        <span>⏱️ {quiz.duration} min</span>
        <span>❓ {quiz.questionCount} questions</span>
      </div>
      <button
        className="btn btn-primary btn-block"
        disabled={!quiz.questionCount}
        onClick={() => navigate(`/app/quiz/${quiz._id}`)}
      >
        {quiz.questionCount ? 'Start quiz' : 'No questions yet'}
      </button>
    </div>
  );
}
