// frontend/src/components/User/QuizResult.jsx
import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const QuizResult = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const result = location.state?.result;

  if (!result) {
    navigate('/user/dashboard');
    return null;
  }

  const {
    score,
    totalPoints,
    percentage,
    correctAnswers,
    totalQuestions,
    passed,
    passingScore,
    timeSpent,
    detailedAnswers,
    newBadges,
    currentStreak
  } = result;

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Result Card */}
        <div className={`rounded-xl shadow-lg p-8 mb-6 text-white ${
          passed ? 'bg-gradient-to-r from-green-500 to-green-600' : 'bg-gradient-to-r from-orange-500 to-orange-600'
        }`}>
          <div className="text-center">
            <div className="text-6xl mb-4">
              {passed ? '🎉' : '📚'}
            </div>
            <h1 className="text-4xl font-bold mb-2">
              {passed ? 'Congratulations!' : 'Keep Practicing!'}
            </h1>
            <p className="text-xl opacity-90 mb-6">
              {passed ? 'You passed the quiz!' : 'You can retake this quiz to improve your score'}
            </p>
            
            <div className="bg-white bg-opacity-20 rounded-lg p-6 inline-block">
              <div className="text-6xl font-bold mb-2">{percentage}%</div>
              <div className="text-lg">Your Score</div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow-sm p-6 text-center">
            <div className="text-3xl font-bold text-blue-600 mb-1">{correctAnswers}/{totalQuestions}</div>
            <div className="text-sm text-gray-600">Correct Answers</div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm p-6 text-center">
            <div className="text-3xl font-bold text-purple-600 mb-1">{score}/{totalPoints}</div>
            <div className="text-sm text-gray-600">Points Earned</div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm p-6 text-center">
            <div className="text-3xl font-bold text-green-600 mb-1">{formatTime(timeSpent)}</div>
            <div className="text-sm text-gray-600">Time Taken</div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm p-6 text-center">
            <div className="text-3xl font-bold text-orange-600 mb-1">{currentStreak} 🔥</div>
            <div className="text-sm text-gray-600">Current Streak</div>
          </div>
        </div>

        {/* New Badges */}
        {newBadges && newBadges.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">🏆 New Badges Earned!</h2>
            <div className="flex flex-wrap gap-3">
              {newBadges.map((badge, index) => (
                <span key={index} className="px-4 py-2 bg-yellow-100 text-yellow-800 rounded-full font-medium">
                  🎖️ {badge}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Detailed Answers */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-6">📝 Detailed Review</h2>
          <div className="space-y-6">
            {detailedAnswers.map((answer, index) => (
              <div key={index} className={`border-l-4 pl-4 py-2 ${
                answer.isCorrect ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50'
              }`}>
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-gray-800">
                    {index + 1}. {answer.question}
                  </h3>
                  <span className={`ml-2 px-2 py-1 rounded text-sm font-medium ${
                    answer.isCorrect ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'
                  }`}>
                    {answer.isCorrect ? '✓ Correct' : '✗ Incorrect'}
                  </span>
                </div>
                
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="font-medium text-gray-700">Your Answer: </span>
                    <span className={answer.isCorrect ? 'text-green-700' : 'text-red-700'}>
                      {answer.userAnswer !== null ? answer.userAnswer : 'Not answered'}
                    </span>
                  </div>
                  
                  {!answer.isCorrect && (
                    <div>
                      <span className="font-medium text-gray-700">Correct Answer: </span>
                      <span className="text-green-700">{answer.correctAnswer}</span>
                    </div>
                  )}
                  
                  {answer.explanation && (
                    <div className="mt-2 p-3 bg-blue-50 rounded">
                      <span className="font-medium text-blue-900">💡 Explanation: </span>
                      <span className="text-blue-800">{answer.explanation}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-center gap-4">
          <button
            onClick={() => navigate('/user/dashboard')}
            className="px-6 py-3 bg-gray-200 text-gray-800 rounded-lg font-medium hover:bg-gray-300 transition"
          >
            Back to Dashboard
          </button>
          <button
            onClick={() => navigate('/user/history')}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
          >
            View History
          </button>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition"
          >
            Retake Quiz
          </button>
        </div>
      </div>
    </div>
  );
};

export default QuizResult;