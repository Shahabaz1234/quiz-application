// frontend/src/context/AuthContext.jsx
import React, { createContext, useState, useContext, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');
      
      console.log('AuthContext: checkAuth - Token exists:', !!token);
      console.log('AuthContext: checkAuth - Stored user exists:', !!storedUser);
      
      if (token && storedUser) {
        try {
          const parsedUser = JSON.parse(storedUser);
          console.log('AuthContext: checkAuth - Parsed user:', parsedUser);
          
          // SET USER IMMEDIATELY
          setUser(parsedUser);
          
          // If it's the master admin, don't call API
          if (parsedUser._id === 'master-admin') {
            console.log('AuthContext: checkAuth - Master admin detected');
          } else {
            // Regular user - verify with API
            console.log('AuthContext: checkAuth - Regular user, verifying...');
            try {
              const response = await authAPI.getMe();
              setUser(response.data.data);
            } catch (apiError) {
              console.error('AuthContext: checkAuth - API error:', apiError);
            }
          }
        } catch (parseError) {
          console.error('AuthContext: checkAuth - Parse error:', parseError);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setUser(null);
        }
      } else {
        console.log('AuthContext: checkAuth - No token or user found');
        setUser(null);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password, loginAs) => {
    try {
      console.log('AuthContext: Starting login...', { email, loginAs });
      
      const response = await authAPI.login({ email, password, loginAs });
      console.log('AuthContext: Login response:', response);
      console.log('AuthContext: Response data:', response.data);
      
      // Extract token and user from response
      const token = response.data?.data?.token;
      const userData = response.data?.data?.user;
      
      console.log('AuthContext: Extracted token:', token);
      console.log('AuthContext: Extracted user:', userData);
      
      if (!token || !userData) {
        console.error('AuthContext: Missing token or user in response');
        throw new Error('Invalid response structure from server');
      }
      
      // Store in localStorage
      console.log('AuthContext: Saving to localStorage...');
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      
      // Verify it was saved
      const savedToken = localStorage.getItem('token');
      const savedUser = localStorage.getItem('user');
      console.log('AuthContext: Verification - Token saved:', !!savedToken);
      console.log('AuthContext: Verification - User saved:', !!savedUser);
      
      // Update state
      setUser(userData);
      
      console.log('AuthContext: Login complete!');
      
      return response.data;
    } catch (error) {
      console.error('AuthContext: Login error:', error);
      console.error('AuthContext: Error response:', error.response);
      throw error;
    }
  };

  const register = async (name, email, password) => {
    try {
      const response = await authAPI.register({ name, email, password });
      
      const token = response.data?.data?.token;
      const userData = response.data?.data?.user;
      
      if (!token || !userData) {
        throw new Error('Invalid response structure from server');
      }
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      
      setUser(userData);
      
      return response.data;
    } catch (error) {
      console.error('Register error:', error);
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    window.location.href = '/';
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser, checkAuth }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;