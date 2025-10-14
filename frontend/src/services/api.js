// frontend/src/services/api.js
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data)
};

export const adminAPI = {
  // Quiz management
  createQuiz: (quizData) => api.post('/admin/quizzes', quizData),
  getAllQuizzes: () => api.get('/admin/quizzes'),
  getQuiz: (id) => api.get(`/admin/quizzes/${id}`),
  updateQuiz: (id, quizData) => api.put(`/admin/quizzes/${id}`, quizData),
  deleteQuiz: (id) => api.delete(`/admin/quizzes/${id}`),

  // User management
  getAllUsers: () => api.get('/admin/users'),
  updateUserRole: (userId, role) => api.put(`/admin/users/${userId}/role`, { role }),
  toggleUserStatus: (userId) => api.put(`/admin/users/${userId}/toggle-status`),
  deleteUser: (userId) => api.delete(`/admin/users/${userId}`),

  // Stats
  getStats: () => api.get('/admin/stats')
};

export const userAPI = {
  getAvailableQuizzes: () => api.get('/user/quizzes'),
  getQuiz: (id) => api.get(`/user/quizzes/${id}`),
  submitQuiz: (id, answers) => api.post(`/user/quizzes/${id}/submit`, { answers }),
  getQuizHistory: () => api.get('/user/quiz-history'),
  getLeaderboard: (quizId) => api.get(`/user/leaderboard${quizId ? `?quizId=${quizId}` : ''}`),
  getStats: () => api.get('/user/stats')
};

export default api;