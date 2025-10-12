import { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import TakeQuiz from './TakeQuiz';
import QuizHistory from './QuizHistory';

const UserDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('quiz');

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5' }}>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', padding: '20px 40px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', maxWidth: '1200px', margin: '0 auto' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '24px' }}>User Dashboard</h1>
            <p style={{ margin: '5px 0 0 0', opacity: 0.9 }}>Welcome, {user?.name}</p>
          </div>
          <button
            onClick={handleLogout}
            style={{ background: 'rgba(255,255,255,0.2)', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '5px', cursor: 'pointer', fontWeight: '500' }}
          >
            Logout
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div style={{ background: 'white', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 40px', display: 'flex', gap: '30px' }}>
          <button
            onClick={() => setActiveTab('quiz')}
            style={{ padding: '15px 0', background: 'none', border: 'none', borderBottom: activeTab === 'quiz' ? '3px solid #667eea' : '3px solid transparent', color: activeTab === 'quiz' ? '#667eea' : '#666', fontWeight: '600', cursor: 'pointer' }}
          >
            Take Quiz
          </button>
          <button
            onClick={() => setActiveTab('history')}
            style={{ padding: '15px 0', background: 'none', border: 'none', borderBottom: activeTab === 'history' ? '3px solid #667eea' : '3px solid transparent', color: activeTab === 'history' ? '#667eea' : '#666', fontWeight: '600', cursor: 'pointer' }}
          >
            Quiz History
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px' }}>
        {activeTab === 'quiz' && <TakeQuiz />}
        {activeTab === 'history' && <QuizHistory />}
      </div>
    </div>
  );
};

export default UserDashboard;