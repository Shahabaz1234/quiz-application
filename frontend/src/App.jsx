// frontend/src/App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Login from './components/Login';
import UserDashboard from './components/User/UserDashboard';
import TakeQuiz from './components/User/TakeQuiz';
import QuizResult from './components/User/QuizResult';
import QuizHistory from './components/User/QuizHistory';
import AdminDashboard from './components/Admin/AdminDashboard';
import ManageUsers from './components/Admin/ManageUsers';
import CreateQuestionnaire from './components/Admin/CreateQuestionnaire';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Login />} />
          
          {/* User Routes */}
          <Route path="/user/dashboard" element={
            <PrivateRoute>
              <UserDashboard />
            </PrivateRoute>
          } />
          <Route path="/user/quiz/:id" element={
            <PrivateRoute>
              <TakeQuiz />
            </PrivateRoute>
          } />
          <Route path="/user/quiz-result" element={
            <PrivateRoute>
              <QuizResult />
            </PrivateRoute>
          } />
          <Route path="/user/history" element={
            <PrivateRoute>
              <QuizHistory />
            </PrivateRoute>
          } />
          <Route path="/user/history/:id" element={
            <PrivateRoute>
              <QuizHistory />
            </PrivateRoute>
          } />
          
          {/* Admin Routes */}
          <Route path="/admin/dashboard" element={
            <PrivateRoute adminOnly>
              <AdminDashboard />
            </PrivateRoute>
          } />
          <Route path="/admin/users" element={
            <PrivateRoute adminOnly>
              <ManageUsers />
            </PrivateRoute>
          } />
          <Route path="/admin/create-quiz" element={
            <PrivateRoute adminOnly>
              <CreateQuestionnaire />
            </PrivateRoute>
          } />
          <Route path="/admin/edit-quiz/:id" element={
            <PrivateRoute adminOnly>
              <CreateQuestionnaire />
            </PrivateRoute>
          } />
          
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;