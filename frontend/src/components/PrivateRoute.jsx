// frontend/src/components/PrivateRoute.jsx
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PrivateRoute = ({ children, adminOnly = false }) => {
  const { user, loading } = useAuth();

  console.log('🔒 PrivateRoute: Checking auth...', { 
    user: user ? { _id: user._id, email: user.email, role: user.role } : null, 
    loading, 
    adminOnly 
  });

  if (loading) {
    console.log('🔒 PrivateRoute: Still loading...');
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-purple-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  // Check if user is logged in
  if (!user) {
    console.log('🔒 PrivateRoute: ❌ No user found, redirecting to login');
    return <Navigate to="/" replace />;
  }

  // Check if admin-only route
  if (adminOnly && user.role !== 'admin') {
    console.log('🔒 PrivateRoute: ❌ User not admin, redirecting to user dashboard');
    return <Navigate to="/user/dashboard" replace />;
  }

  console.log('🔒 PrivateRoute: ✅ Access granted!');
  return children;
};

export default PrivateRoute;