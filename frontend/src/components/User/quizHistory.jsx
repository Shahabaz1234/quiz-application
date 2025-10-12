import { useState, useEffect } from 'react';
import { getQuizHistory } from '../../services/api';

const QuizHistory = () => {
  const [history, setHistory] = useState([]);
  const [selectedHistory, setSelectedHistory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const { data } = await getQuizHistory();
      setHistory(data);
    } catch (error) {
      console.error('Failed to fetch history');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (selectedHistory) {
    return (
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        <button
          onClick={() => setSelectedHistory(null)}
          style={{ marginBottom: '20px', padding: '10px 20px', background: '#667eea', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: '600' }}
        >
          ← Back to History
        </button>

        <div style={{ background: 'white', padding: '30px', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
          <h2 style={{ color: '#333', marginBottom: '10px' }}>{selectedHistory.questionnaireName}</h2>
          <p style={{ color: '#666', marginBottom: '25px' }}>Completed on {formatDate(selectedHistory.completedAt)}</p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px', marginBottom: '30px' }}>
            <div style={{ background: '#e3f2fd', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
              <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#1976d2' }}>{selectedHistory.correctAnswers}/{selectedHistory.totalQuestions}</div>
              <div style={{ color: '#555', marginTop: '5px' }}>Correct</div>
            </div>
            <div style={{ background: '#fff3cd', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
              <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#856404' }}>{selectedHistory.earnedPoints}/{selectedHistory.totalPoints}</div>
              <div style={{ color: '#555', marginTop: '5px' }}>Points</div>
            </div>
            <div style={{ background: '#d4edda', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
              <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#155724' }}>{selectedHistory.percentage}%</div>
              <div style={{ color: '#555', marginTop: '5px' }}>Score</div>
            </div>
          </div>

          <h3 style={{ color: '#333', marginBottom: '15px' }}>Detailed Answers:</h3>
          {selectedHistory.answers.map((ans, idx) => (
            <div key={idx} style={{ background: ans.isCorrect ? '#d4edda' : '#f8d7da', padding: '15px', borderRadius: '8px', marginBottom: '12px', border: `2px solid ${ans.isCorrect ? '#c3e6cb' : '#f5c6cb'}` }}>
              <div style={{ fontWeight: '600', marginBottom: '8px', color: '#333' }}>
                Question {idx + 1}: {ans.question}
              </div>
              <div style={{ marginBottom: '5px' }}>
                <strong>Your answer:</strong> <span style={{ color: ans.isCorrect ? '#155724' : '#721c24' }}>{ans.selectedAnswer}</span>
              </div>
              {!ans.isCorrect && (
                <div style={{ marginBottom: '5px' }}>
                  <strong>Correct answer:</strong> <span style={{ color: '#155724' }}>{ans.correctAnswer}</span>
                </div>
              )}
              <div style={{ fontSize: '14px', fontWeight: '600', marginTop: '5px' }}>
                Points earned: {ans.points}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <div style={{ fontSize: '18px', color: '#666' }}>Loading your quiz history...</div>
      </div>
    );
  }

  return (
    <div>
      <h2 style={{ marginBottom: '30px', color: '#333' }}>Quiz History</h2>
      
      {history.length === 0 ? (
        <div style={{ background: 'white', padding: '60px 40px', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', textAlign: 'center' }}>
          <div style={{ fontSize: '60px', marginBottom: '20px' }}>📝</div>
          <h3 style={{ color: '#666', margin: 0 }}>No quiz history yet</h3>
          <p style={{ color: '#999', marginTop: '10px' }}>Start taking quizzes to see your history here!</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '15px' }}>
          {history.map((item) => (
            <div
              key={item._id}
              style={{ background: 'white', padding: '25px', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', cursor: 'pointer', transition: 'transform 0.2s' }}
              onClick={() => setSelectedHistory(item)}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <h3 style={{ color: '#333', margin: '0 0 10px 0' }}>{item.questionnaireName}</h3>
                  <div style={{ display: 'flex', gap: '15px', marginBottom: '10px' }}>
                    <span style={{ background: '#e3f2fd', color: '#1976d2', padding: '4px 12px', borderRadius: '12px', fontSize: '12px', fontWeight: '600' }}>
                      {item.category}
                    </span>
                    <span style={{ color: '#666', fontSize: '14px' }}>
                      {formatDate(item.completedAt)}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '20px', marginTop: '15px' }}>
                    <div>
                      <span style={{ color: '#666' }}>Score: </span>
                      <span style={{ fontWeight: '600', color: '#667eea' }}>{item.percentage}%</span>
                    </div>
                    <div>
                      <span style={{ color: '#666' }}>Correct: </span>
                      <span style={{ fontWeight: '600', color: '#28a745' }}>{item.correctAnswers}/{item.totalQuestions}</span>
                    </div>
                    <div>
                      <span style={{ color: '#666' }}>Points: </span>
                      <span style={{ fontWeight: '600', color: '#ffc107' }}>{item.earnedPoints}/{item.totalPoints}</span>
                    </div>
                  </div>
                </div>
                <div style={{ color: '#667eea', fontSize: '24px' }}>→</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default QuizHistory;