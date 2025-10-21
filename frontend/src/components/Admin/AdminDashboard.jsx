import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    totalQuizzes: 0,
    activeQuizzes: 0,
    totalQuizzesTaken: 0,
    averageScore: 0
  });
  const [recentQuizzes, setRecentQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const { user, logout } = useAuth();

  useEffect(() => {
    if (currentPage === 'dashboard') {
      fetchData();
    }
  }, [currentPage]);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      const statsResponse = await adminAPI.getStats();
      if (statsResponse.data.success) {
        setStats(statsResponse.data.data);
      }

      const quizzesResponse = await adminAPI.getAllQuizzes();
      if (quizzesResponse.data.success) {
        setRecentQuizzes(quizzesResponse.data.data.slice(0, 5));
      }
      
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteQuiz = async (quizId, quizTitle) => {
    if (!window.confirm(`Are you sure you want to delete "${quizTitle}"?\n\nThis action cannot be undone.`)) {
      return;
    }

    try {
      const response = await adminAPI.deleteQuiz(quizId);
      if (response.data.success) {
        alert(`✅ Quiz "${quizTitle}" deleted successfully!`);
        fetchData(); // Refresh the list
      }
    } catch (err) {
      console.error('Error deleting quiz:', err);
      alert('❌ Failed to delete quiz. Please try again.');
    }
  };

  const renderContent = () => {
    if (currentPage === 'users') {
      return <ManageUsersPage />;
    }

    if (currentPage === 'createQuiz') {
      return <CreateQuizComponent onQuizCreated={fetchData} />;
    }

    if (loading) {
      return (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading dashboard...</p>
          </div>
        </div>
      );
    }

    return (
      <div>
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">Welcome back, {user?.name}!</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm font-medium">Total Users</p>
                <p className="text-3xl font-bold mt-2">{stats.totalUsers || 0}</p>
                <p className="text-blue-100 text-xs mt-2">{stats.activeUsers || 0} active</p>
              </div>
              <div className="bg-white bg-opacity-20 rounded-full p-3">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm font-medium">Total Quizzes</p>
                <p className="text-3xl font-bold mt-2">{stats.totalQuizzes || 0}</p>
                <p className="text-green-100 text-xs mt-2">{stats.activeQuizzes || 0} active</p>
              </div>
              <div className="bg-white bg-opacity-20 rounded-full p-3">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm font-medium">Quizzes Taken</p>
                <p className="text-3xl font-bold mt-2">{stats.totalQuizzesTaken || 0}</p>
                <p className="text-purple-100 text-xs mt-2">Total attempts</p>
              </div>
              <div className="bg-white bg-opacity-20 rounded-full p-3">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-sm font-medium">Average Score</p>
                <p className="text-3xl font-bold mt-2">{stats.averageScore || 0}%</p>
                <p className="text-orange-100 text-xs mt-2">Platform-wide</p>
              </div>
              <div className="bg-white bg-opacity-20 rounded-full p-3">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Recent Quizzes</h2>
          {recentQuizzes.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">No quizzes created yet</h3>
              <p className="text-gray-600 mb-4">Create your first quiz to get started!</p>
              <button onClick={() => setCurrentPage('createQuiz')} className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all font-semibold">
                ➕ Create Your First Quiz
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {recentQuizzes.map((quiz) => (
                <div key={quiz._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-800 text-lg">{quiz.title}</h3>
                      <p className="text-gray-600 text-sm mt-1">{quiz.description || 'No description'}</p>
                      <div className="flex items-center gap-3 mt-3 flex-wrap">
                        <span className="text-xs px-3 py-1 bg-blue-100 text-blue-700 rounded-full font-medium">
                          {Array.isArray(quiz.category) ? quiz.category.join(', ') : quiz.category || 'General'}
                        </span>
                        <span className="text-xs px-3 py-1 bg-purple-100 text-purple-700 rounded-full font-medium">
                          {quiz.difficulty || 'Medium'}
                        </span>
                        <span className="text-xs text-gray-500">{quiz.questions?.length || 0} questions</span>
                        <span className="text-xs text-gray-500">⏱️ {quiz.timeLimit || 10} min</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteQuiz(quiz._id, quiz.title)}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium text-sm flex items-center gap-2 whitespace-nowrap"
                      title="Delete this quiz"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <div className="w-64 bg-gradient-to-b from-purple-600 to-blue-600 text-white flex flex-col">
        <div className="p-6">
          <h2 className="text-2xl font-bold">Admin Panel</h2>
          <p className="text-purple-200 text-sm mt-1">{user?.email}</p>
        </div>

        <nav className="flex-1 px-4">
          <button onClick={() => setCurrentPage('dashboard')} className={`w-full text-left px-4 py-3 rounded-lg mb-2 transition-colors ${currentPage === 'dashboard' ? 'bg-white text-purple-600' : 'hover:bg-purple-700'}`}>
            📊 Dashboard
          </button>
          
          <button onClick={() => setCurrentPage('users')} className={`w-full text-left px-4 py-3 rounded-lg mb-2 transition-colors ${currentPage === 'users' ? 'bg-white text-purple-600' : 'hover:bg-purple-700'}`}>
            👥 Manage Users
          </button>

          <button onClick={() => setCurrentPage('createQuiz')} className={`w-full text-left px-4 py-3 rounded-lg mb-2 transition-colors ${currentPage === 'createQuiz' ? 'bg-white text-purple-600' : 'hover:bg-purple-700'}`}>
            ➕ Create Quiz
          </button>
        </nav>

        <div className="p-4">
          <button onClick={logout} className="w-full px-4 py-3 bg-red-500 hover:bg-red-600 rounded-lg transition-colors font-medium">
            🚪 Logout
          </button>
        </div>
      </div>

      <div className="flex-1 p-8 overflow-y-auto">
        {renderContent()}
      </div>
    </div>
  );
};

const ManageUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getAllUsers();
      const filteredUsers = response.data.data?.filter(u => u._id !== 'master-admin') || [];
      setUsers(filteredUsers);
    } catch (err) {
      console.error('Error:', err);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const handlePromote = async (userId, currentRole) => {
    try {
      const newRole = currentRole === 'admin' ? 'user' : 'admin';
      await adminAPI.updateUserRole(userId, newRole);
      setMessage(`✅ User ${newRole === 'admin' ? 'promoted to' : 'demoted to'} ${newRole}!`);
      fetchUsers();
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage('❌ Failed to update user role');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const handleDelete = async (userId, userName) => {
    if (!window.confirm(`Are you sure you want to delete ${userName}?`)) return;
    try {
      await adminAPI.deleteUser(userId);
      setMessage(`✅ User ${userName} deleted successfully!`);
      fetchUsers();
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage('❌ Failed to delete user');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">👥 Manage Users</h1>
        <p className="text-gray-600 mt-2">View and manage all registered users</p>
      </div>

      {message && (
        <div className={`mb-6 p-4 rounded-lg ${message.includes('✅') ? 'bg-green-50 border-l-4 border-green-500' : 'bg-red-50 border-l-4 border-red-500'}`}>
          <p className={`font-medium ${message.includes('✅') ? 'text-green-700' : 'text-red-700'}`}>{message}</p>
        </div>
      )}

      {users.length === 0 ? (
        <div className="bg-white rounded-xl shadow-lg p-12 text-center">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <h3 className="text-2xl font-bold text-gray-800 mb-2">No Users Found</h3>
          <p className="text-gray-600">No users have registered yet.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-purple-600 to-blue-600 text-white">
              <tr>
                <th className="px-6 py-4 text-left font-semibold">Name</th>
                <th className="px-6 py-4 text-left font-semibold">Email</th>
                <th className="px-6 py-4 text-left font-semibold">Role</th>
                <th className="px-6 py-4 text-center font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center text-white font-bold mr-3">
                        {u.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-medium text-gray-800">{u.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{u.email}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${u.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                      {u.role === 'admin' ? '👑 Admin' : '👤 User'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <button onClick={() => handlePromote(u._id, u.role)} className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${u.role === 'user' ? 'bg-purple-600 text-white hover:bg-purple-700' : 'bg-gray-600 text-white hover:bg-gray-700'}`}>
                        {u.role === 'user' ? '↑ Promote' : '↓ Demote'}
                      </button>
                      <button onClick={() => handleDelete(u._id, u.name)} className="px-4 py-2 bg-red-600 text-white rounded-lg font-medium text-sm hover:bg-red-700 transition-colors">
                        🗑️ Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

const CreateQuizComponent = ({ onQuizCreated }) => {
  const [quizData, setQuizData] = useState({
    title: '',
    description: '',
    category: [],
    difficulty: 'Medium',
    timeLimit: 10,
    questions: []
  });

  const [currentQuestion, setCurrentQuestion] = useState({
    question: '',
    options: ['', '', '', ''],
    correctAnswer: 0
  });

  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const categories = [
    { id: 'nutrition', label: '🥗 Nutrition', icon: '🥗' },
    { id: 'fitness', label: '💪 Fitness', icon: '💪' },
    { id: 'mental-health', label: '🧠 Mental Health', icon: '🧠' },
    { id: 'sleep', label: '😴 Sleep', icon: '😴' },
    { id: 'hydration', label: '💧 Hydration', icon: '💧' },
    { id: 'cardio', label: '❤️ Cardiovascular', icon: '❤️' },
    { id: 'immunity', label: '🛡️ Immunity', icon: '🛡️' },
    { id: 'stress', label: '😌 Stress Management', icon: '😌' },
    { id: 'general', label: '🏥 General Health', icon: '🏥' },
    { id: 'lifestyle', label: '🌟 Lifestyle', icon: '🌟' }
  ];

  const difficulties = ['Easy', 'Medium', 'Hard'];

  const toggleCategory = (categoryId) => {
    setQuizData(prev => ({
      ...prev,
      category: prev.category.includes(categoryId)
        ? prev.category.filter(c => c !== categoryId)
        : [...prev.category, categoryId]
    }));
  };

  const handleQuestionChange = (field, value) => {
    setCurrentQuestion(prev => ({ ...prev, [field]: value }));
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...currentQuestion.options];
    newOptions[index] = value;
    setCurrentQuestion(prev => ({ ...prev, options: newOptions }));
  };

  const addQuestion = () => {
    if (!currentQuestion.question.trim()) {
      setMessage('⚠️ Please enter a question');
      setTimeout(() => setMessage(''), 3000);
      return;
    }
    if (currentQuestion.options.some(opt => !opt.trim())) {
      setMessage('⚠️ Please fill all options');
      setTimeout(() => setMessage(''), 3000);
      return;
    }
    setQuizData(prev => ({
      ...prev,
      questions: [...prev.questions, { ...currentQuestion }]
    }));
    setCurrentQuestion({
      question: '',
      options: ['', '', '', ''],
      correctAnswer: 0
    });
    setMessage('✅ Question added!');
    setTimeout(() => setMessage(''), 2000);
  };

  const removeQuestion = (index) => {
    setQuizData(prev => ({
      ...prev,
      questions: prev.questions.filter((_, i) => i !== index)
    }));
  };

  const createQuiz = async () => {
    if (!quizData.title.trim()) {
      setMessage('⚠️ Please enter quiz title');
      setTimeout(() => setMessage(''), 3000);
      return;
    }
    if (quizData.category.length === 0) {
      setMessage('⚠️ Please select at least one category');
      setTimeout(() => setMessage(''), 3000);
      return;
    }
    if (quizData.questions.length === 0) {
      setMessage('⚠️ Please add at least one question');
      setTimeout(() => setMessage(''), 3000);
      return;
    }
    try {
      setLoading(true);
      await adminAPI.createQuiz(quizData);
      setMessage('🎉 Quiz created successfully!');
      setTimeout(() => {
        setQuizData({
          title: '',
          description: '',
          category: [],
          difficulty: 'Medium',
          timeLimit: 10,
          questions: []
        });
        setMessage('');
        if (onQuizCreated) onQuizCreated();
      }, 2000);
    } catch (err) {
      console.error('Error creating quiz:', err);
      setMessage('❌ Failed to create quiz. Please try again.');
      setTimeout(() => setMessage(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">➕ Create Quiz</h1>
        <p className="text-gray-600 mt-2">Create a new health quiz for users</p>
      </div>

      {message && (
        <div className={`mb-6 p-4 rounded-lg ${message.includes('✅') || message.includes('🎉') ? 'bg-green-50 border-l-4 border-green-500' : 'bg-yellow-50 border-l-4 border-yellow-500'}`}>
          <p className={`font-medium ${message.includes('✅') || message.includes('🎉') ? 'text-green-700' : 'text-yellow-700'}`}>{message}</p>
        </div>
      )}

      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">📝 Quiz Details</h2>
          
          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Quiz Title *</label>
            <input type="text" value={quizData.title} onChange={(e) => setQuizData({...quizData, title: e.target.value})} className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none" placeholder="e.g., Nutrition Basics Quiz" />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
            <textarea value={quizData.description} onChange={(e) => setQuizData({...quizData, description: e.target.value})} className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none" rows="3" placeholder="Brief description of the quiz..." />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-3">Categories * (Select one or more)</label>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
              {categories.map(cat => (
                <button key={cat.id} onClick={() => toggleCategory(cat.id)} className={`p-3 rounded-lg border-2 transition-all font-medium text-sm ${quizData.category.includes(cat.id) ? 'bg-purple-600 text-white border-purple-600 shadow-lg' : 'bg-white text-gray-700 border-gray-200 hover:border-purple-400'}`}>
                  <div className="text-2xl mb-1">{cat.icon}</div>
                  <div className="text-xs">{cat.label.split(' ')[1]}</div>
                </button>
              ))}
            </div>
            {quizData.category.length > 0 && (
              <p className="text-smtext-purple-600 mt-2">Selected: {quizData.category.length} categories</p>
            )}
          </div>

          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Difficulty Level *</label>
            <div className="flex gap-3">
              {difficulties.map(diff => (
                <button key={diff} onClick={() => setQuizData({...quizData, difficulty: diff})} className={`px-6 py-3 rounded-lg font-medium transition-all ${quizData.difficulty === diff ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
                  {diff === 'Easy' && '🟢'} {diff === 'Medium' && '🟡'} {diff === 'Hard' && '🔴'} {diff}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Time Limit (minutes) *</label>
            <input type="number" min="1" max="60" value={quizData.timeLimit} onChange={(e) => setQuizData({...quizData, timeLimit: parseInt(e.target.value) || 10})} className="w-32 px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none" />
            <span className="ml-2 text-gray-600">minutes</span>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">❓ Add Question</h2>
          
          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Question Text *</label>
            <input type="text" value={currentQuestion.question} onChange={(e) => handleQuestionChange('question', e.target.value)} className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none" placeholder="Enter your question here..." />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-3">Answer Options * (Select correct answer)</label>
            <div className="space-y-3">
              {currentQuestion.options.map((option, index) => (
                <div key={index} className="flex items-center gap-3">
                  <input type="radio" name="correctAnswer" checked={currentQuestion.correctAnswer === index} onChange={() => handleQuestionChange('correctAnswer', index)} className="w-5 h-5 text-purple-600" />
                  <input type="text" value={option} onChange={(e) => handleOptionChange(index, e.target.value)} className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none" placeholder={`Option ${index + 1}`} />
                  {currentQuestion.correctAnswer === index && (
                    <span className="text-green-600 font-bold">✓ Correct</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <button onClick={addQuestion} className="w-full py-3 bg-gradient-to-r from-green-500 to-green-600 text-white font-bold rounded-lg hover:from-green-600 hover:to-green-700 transition-all shadow-lg">
            ➕ Add Question
          </button>
        </div>

        {quizData.questions.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">📋 Questions Added ({quizData.questions.length})</h2>
            <div className="space-y-4">
              {quizData.questions.map((q, index) => (
                <div key={index} className="border-2 border-gray-200 rounded-lg p-4 hover:border-purple-400 transition-colors">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-gray-800">{index + 1}. {q.question}</h3>
                    <button onClick={() => removeQuestion(index)} className="text-red-600 hover:text-red-700 font-bold">🗑️</button>
                  </div>
                  <div className="ml-4 space-y-1">
                    {q.options.map((opt, i) => (
                      <p key={i} className={`text-sm ${i === q.correctAnswer ? 'text-green-600 font-semibold' : 'text-gray-600'}`}>
                        {i === q.correctAnswer ? '✓' : '○'} {opt}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <button onClick={createQuiz} disabled={loading} className="w-full py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold text-lg rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all shadow-xl disabled:opacity-50 disabled:cursor-not-allowed">
          {loading ? (
            <span className="flex items-center justify-center">
              <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Creating Quiz...
            </span>
          ) : (
            '🎉 Create Quiz'
          )}
        </button>
      </div>
    </div>
  );
};

export default AdminDashboard;

