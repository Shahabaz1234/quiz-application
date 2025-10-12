import { useState, useEffect } from 'react';
import { getAvailableQuizzes, getQuizQuestions, submitQuiz } from '../../services/api';

const TakeQuiz = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchQuizzes();
  }, []);

  const fetchQuizzes = async () => {
    try {
      const { data } = await getAvailableQuizzes();
      setQuizzes(data);
    } catch (error) {
      console.error('Failed to fetch quizzes');
    }
  };

  const startQuiz = async (quizName) => {
    try {
      setLoading(true);
      const { data } = await getQuizQuestions(quizName);
      setQuestions(data);
      setSelectedQuiz(quizName);
      setCurrentQuestion(0);
      setAnswers([]);
      setResult(null);
    } catch (error) {
      console.error('Failed to fetch questions');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (answer) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = {
      questionId: questions[currentQuestion]._id,
      selectedAnswer: answer
    };
    setAnswers(newAnswers);
  };

  const nextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const previousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const submitAnswers = async () => {
    try {
      setLoading(true);
      const { data } = await submitQuiz({
        questionnaireName: selectedQuiz,
        answers
      });
      setResult(data);
    } catch (error) {
      console.error('Failed to submit quiz');
    } finally {
      setLoading(false);
    }
  };

  const resetQuiz = () => {
    setSelectedQuiz(null);
    setQuestions([]);
    setCurrentQuestion(0);
    setAnswers([]);
    setResult(null);
    fetchQuizzes();
  };

  if (result) {
    return (
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ background: 'white', padding: '40px', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', textAlign: 'center' }}>
          <div style={{ fontSize: '60px', marginBottom: '20px' }}>🎉</div>
          <h2 style={{ color: '#333', marginBottom: '20px' }}>Quiz Completed!</h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', marginBottom: '30px' }}>
            <div style={{ background: '#e3f2fd', padding: '20px', borderRadius: '10px' }}>
              <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#1976d2' }}>{result.correctAnswers}/{result.totalQuestions}</div>
              <div style={{ color: '#555', marginTop: '5px' }}>Correct Answers</div>
            </div>
            <div style={{ background: '#fff3cd', padding: '20px', borderRadius: '10px' }}>
              <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#856404' }}>{result.earnedPoints}/{result.totalPoints}</div>
              <div style={{ color: '#555', marginTop: '5px' }}>Points Earned</div>
            </div>
            <div style={{ background: '#d4edda', padding: '20px', borderRadius: '10px' }}>
              <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#155724' }}>{result.percentage}%</div>
              <div style={{ color: '#555', marginTop: '5px' }}>Score</div>
            </div>
          </div>

          <div style={{ textAlign: 'left', marginBottom: '30px' }}>
            <h3 style={{ color: '#333', marginBottom: '15px' }}>Review Your Answers:</h3>
            {result.answers.map((ans, idx) => (
              <div key={idx} style={{ background: ans.isCorrect ? '#d4edda' : '#f8d7da', padding: '15px', borderRadius: '8px', marginBottom: '10px', border: `2px solid ${ans.isCorrect ? '#c3e6cb' : '#f5c6cb'}` }}>
                <div style={{ fontWeight: '600', marginBottom: '8px', color: '#333' }}>Q{idx + 1}: {ans.question}</div>
                <div style={{ marginBottom: '5px' }}>
                  <strong>Your answer:</strong> <span style={{ color: ans.isCorrect ? '#155724' : '#721c24' }}>{ans.selectedAnswer}</span>
                </div>
                {!ans.isCorrect && (
                  <div><strong>Correct answer:</strong> <span style={{ color: '#155724' }}>{ans.correctAnswer}</span></div>
                )}
                <div style={{ marginTop: '5px', fontSize: '14px', fontWeight: '600' }}>
                  Points: {ans.points}
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={resetQuiz}
            style={{ background: '#667eea', color: 'white', border: 'none', padding: '12px 30px', borderRadius: '5px', cursor: 'pointer', fontWeight: '600', fontSize: '16px' }}
          >
            Back to Quizzes
          </button>
        </div>
      </div>
    );
  }

  if (selectedQuiz && questions.length > 0) {
    const question = questions[currentQuestion];
    const progress = ((currentQuestion + 1) / questions.length) * 100;

    return (
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ background: 'white', padding: '30px', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
              <span style={{ color: '#666' }}>Question {currentQuestion + 1} of {questions.length}</span>
              <span style={{ color: '#667eea', fontWeight: '600' }}>{question.points} points</span>
            </div>
            <div style={{ height: '8px', background: '#e0e0e0', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ height: '100%', background: '#667eea', width: `${progress}%`, transition: 'width 0.3s' }} />
            </div>
          </div>

          <h3 style={{ color: '#333', marginBottom: '25px', fontSize: '20px' }}>{question.question}</h3>

          <div style={{ display: 'grid', gap: '12px', marginBottom: '30px' }}>
            {question.answerOptions.map((option, idx) => (
              <button
                key={idx}
                onClick={() => handleAnswer(option)}
                style={{ padding: '15px 20px', border: `2px solid ${answers[currentQuestion]?.selectedAnswer === option ? '#667eea' : '#e0e0e0'}`, background: answers[currentQuestion]?.selectedAnswer === option ? '#f0f4ff' : 'white', borderRadius: '8px', cursor: 'pointer', textAlign: 'left', fontSize: '16px', color: '#333', transition: 'all 0.2s' }}
              >
                {option}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <button
              onClick={previousQuestion}
              disabled={currentQuestion === 0}
              style={{ padding: '12px 24px', background: currentQuestion === 0 ? '#e0e0e0' : 'white', color: currentQuestion === 0 ? '#999' : '#667eea', border: '2px solid #667eea', borderRadius: '5px', cursor: currentQuestion === 0 ? 'not-allowed' : 'pointer', fontWeight: '600' }}
            >
              Previous
            </button>

            {currentQuestion === questions.length - 1 ? (
              <button
                onClick={submitAnswers}
                disabled={answers.length !== questions.length || loading}
                style={{ padding: '12px 24px', background: answers.length !== questions.length ? '#e0e0e0' : '#667eea', color: 'white', border: 'none', borderRadius: '5px', cursor: answers.length !== questions.length ? 'not-allowed' : 'pointer', fontWeight: '600' }}
              >
                {loading ? 'Submitting...' : 'Submit Quiz'}
              </button>
            ) : (
              <button
                onClick={nextQuestion}
                style={{ padding: '12px 24px', background: '#667eea', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: '600' }}
              >
                Next
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h2 style={{ marginBottom: '30px', color: '#333' }}>Available Quizzes</h2>
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>Loading...</div>
      ) : quizzes.length === 0 ? (
        <div style={{ background: 'white', padding: '40px', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', textAlign: 'center', color: '#999' }}>
          No quizzes available at the moment
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
          {quizzes.map((quiz, idx) => (
            <div key={idx} style={{ background: 'white', padding: '25px', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', transition: 'transform 0.2s' }}>
              <h3 style={{ color: '#333', marginBottom: '15px' }}>{quiz.name}</h3>
              <div style={{ marginBottom: '15px' }}>
                <div style={{ color: '#666', marginBottom: '8px' }}>
                  <strong>Category:</strong> {quiz.category}
                </div>
                <div style={{ color: '#666', marginBottom: '8px' }}>
                  <strong>Questions:</strong> {quiz.questionCount}
                </div>
                <div style={{ color: '#667eea', fontWeight: '600' }}>
                  <strong>Total Points:</strong> {quiz.totalPoints}
                </div>
              </div>
              <button
                onClick={() => startQuiz(quiz.name)}
                style={{ width: '100%', padding: '12px', background: '#667eea', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: '600' }}
              >
                Start Quiz
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TakeQuiz;