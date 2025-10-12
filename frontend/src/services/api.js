import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api'
});

// Add token to requests
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth APIs
export const login = (data) => API.post('/auth/login', data);
export const register = (data) => API.post('/auth/register', data);

// Admin APIs
export const createUser = (data) => API.post('/admin/users', data);
export const getAllUsers = () => API.get('/admin/users');
export const createQuestionnaire = (data) => API.post('/admin/questionnaire', data);
export const getAllQuestionnaires = () => API.get('/admin/questionnaire');
export const updateQuestionnaire = (id, data) => API.put(`/admin/questionnaire/${id}`, data);
export const deleteQuestionnaire = (id) => API.delete(`/admin/questionnaire/${id}`);

// User APIs
export const getAvailableQuizzes = () => API.get('/user/quiz');
export const getQuizQuestions = (name) => API.get(`/user/quiz/${name}`);
export const submitQuiz = (data) => API.post('/user/quiz/submit', data);
export const getQuizHistory = () => API.get('/user/history');
export const getQuizHistoryDetail = (id) => API.get(`/user/history/${id}`);