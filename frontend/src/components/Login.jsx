// frontend/src/components/Login.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [showRoleSelection, setShowRoleSelection] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, register, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  // Redirect when user is logged in - ONLY if not showing success message
  useEffect(() => {
    // IMPORTANT: Only redirect if user exists AND we're not showing success message
    if (user && !authLoading && !successMessage) {
      console.log('✅ Redirecting logged-in user...');
      
      const timer = setTimeout(() => {
        if (user.role === 'admin') {
          window.location.href = '/admin/dashboard';
        } else {
          window.location.href = '/user/dashboard';
        }
      }, 200);

      return () => clearTimeout(timer);
    }
  }, [user, authLoading, successMessage]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
    setSuccessMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (isLogin) {
      // LOGIN LOGIC
      setLoading(true);
      try {
        // Make API call to check user role
        const response = await fetch('http://localhost:5000/api/auth/check-role', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: formData.email })
        });
        
        const data = await response.json();
        
        if (data.success && data.role === 'admin') {
          // User is admin - show role selection (MASTER ADMIN LOGIC - NO CHANGE)
          console.log('User is admin, showing role selection');
          setShowRoleSelection(true);
          setLoading(false);
        } else if (data.success && data.role === 'user') {
          // Regular user exists - try to login
          console.log('Regular user found, attempting login');
          try {
            await login(formData.email, formData.password, 'user');
            // useEffect will handle redirect
          } catch (loginErr) {
            console.error('Login failed:', loginErr);
            setError('❌ Invalid email or password. Please try again.');
            setLoading(false);
          }
        } else {
          // User not found - NEW ERROR MESSAGE
          console.log('User not found');
          setError('❌ Account not found! Please register first, then sign in.');
          setLoading(false);
        }
      } catch (err) {
        console.error('Role check error:', err);
        setError('❌ Account not found! Please register first, then sign in.');
        setLoading(false);
      }
      return;
    }

    // REGISTER LOGIC - DON'T AUTO-LOGIN
    if (!formData.name.trim()) {
      setError('❌ Name is required');
      return;
    }

    if (formData.password.length < 6) {
      setError('❌ Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      // Register but DON'T login automatically
      const response = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password
        })
      });

      const data = await response.json();

      if (data.success) {
        // Show success message WITHOUT logging in
        setSuccessMessage('🎉 Thank you! Your account has been created successfully! Now you can login and enjoy the quizzes.');
        setFormData({ name: '', email: '', password: '' });
        setIsLogin(true); // Switch to login form
        setLoading(false);
      } else {
        setError(data.message || '❌ Registration failed. Please try again.');
        setLoading(false);
      }
      
    } catch (err) {
      console.error('Registration error:', err);
      setError(err.response?.data?.message || '❌ Registration failed. Please try again.');
      setLoading(false);
    }
  };

  const handleRoleLogin = async (role) => {
    setLoading(true);
    setError('');
    
    try {
      console.log('🔵 Logging in as:', role);
      
      await login(formData.email, formData.password, role);
      
      console.log('✅ Login successful - redirecting immediately...');
      
      // DIRECT REDIRECT - Don't wait for useEffect
      setTimeout(() => {
        if (role === 'admin') {
          window.location.href = '/admin/dashboard';
        } else {
          window.location.href = '/user/dashboard';
        }
      }, 300);
      
    } catch (err) {
      console.error('❌ Login error:', err);
      
      let errorMsg = err.response?.data?.message || 'Invalid credentials. Please try again.';
      
      if (errorMsg.includes('admin access')) {
        errorMsg = "⚠️ You don't have admin privileges. Please contact an administrator.";
      }
      
      setError(errorMsg);
      setShowRoleSelection(false);
      setLoading(false);
    }
  };

  // If already logged in, show loading
  if (user && !authLoading && !successMessage) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-white mx-auto"></div>
          <p className="mt-4 text-white font-medium text-lg">Redirecting...</p>
        </div>
      </div>
    );
  }

  // Role Selection Screen (MASTER ADMIN - NO CHANGE)
  if (showRoleSelection) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center" style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
            }}>
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h2 className="text-3xl font-bold text-gray-800">Login As</h2>
            <p className="text-gray-600 mt-2">Choose your access level</p>
            <p className="text-sm text-purple-600 font-medium mt-2">🔒 {formData.email}</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-lg">
              <p className="text-red-700 text-sm font-medium">{error}</p>
            </div>
          )}

          <div className="space-y-4">
            <button
              onClick={() => handleRoleLogin('admin')}
              disabled={loading}
              className="w-full p-6 rounded-xl border-2 border-purple-200 hover:border-purple-500 hover:bg-purple-50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                  }}>
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  </div>
                  <div className="text-left">
                    <h3 className="font-bold text-gray-800 text-lg">Admin Panel</h3>
                    <p className="text-sm text-gray-600">Manage quizzes & users</p>
                  </div>
                </div>
                <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </button>

            <button
              onClick={() => handleRoleLogin('user')}
              disabled={loading}
              className="w-full p-6 rounded-xl border-2 border-blue-200 hover:border-blue-500 hover:bg-blue-50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <div className="text-left">
                    <h3 className="font-bold text-gray-800 text-lg">User Mode</h3>
                    <p className="text-sm text-gray-600">Take quizzes & track progress</p>
                  </div>
                </div>
                <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </button>
          </div>

          {loading && (
            <div className="mt-4 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
              <p className="text-sm text-gray-600 mt-2">Logging in...</p>
            </div>
          )}

          <button
            onClick={() => {
              setShowRoleSelection(false);
              setError('');
            }}
            disabled={loading}
            className="w-full mt-6 py-3 text-gray-600 hover:text-gray-800 font-medium disabled:opacity-50"
          >
            ← Back to Login
          </button>
        </div>
      </div>
    );
  }

  // Main Login/Register Screen
  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    }}>
      <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center" style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
          }}>
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <h1 className="text-4xl font-bold mb-2" style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text'
          }}>
            Health Quiz Master
          </h1>
          <p className="text-gray-600 text-lg">
            {isLogin ? 'Welcome back! Sign in to continue' : 'Create your account to get started'}
          </p>
        </div>

        {successMessage && (
          <div className="mb-6 p-6 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-500 rounded-xl shadow-lg">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="flex-1">
                <p className="text-green-800 font-semibold text-lg leading-relaxed">{successMessage}</p>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-lg">
            <p className="text-red-700 text-sm font-medium">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {!isLogin && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Full Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required={!isLogin}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition"
                placeholder="Enter your full name"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Email Address *
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition"
              placeholder="your.email@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Password *
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition"
              placeholder={isLogin ? "Enter your password" : "Create a strong password (min 6 characters)"}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 text-white font-bold text-lg rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
            }}
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Processing...
              </span>
            ) : (
              isLogin ? 'Sign In' : 'Create Account'
            )}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
              setSuccessMessage('');
              setFormData({ name: '', email: '', password: '' });
            }}
            className="text-purple-600 hover:text-purple-700 font-semibold text-lg"
          >
            {isLogin ? (
              <>
                Don't have an account? <span className="underline">Create one</span>
              </>
            ) : (
              <>
                Already have an account? <span className="underline">Sign in</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
