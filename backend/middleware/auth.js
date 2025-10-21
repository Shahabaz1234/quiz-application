// backend/middleware/auth.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  try {
    let token;

    // Get token from header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this route - No token'
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    console.log('Auth middleware - Decoded token:', decoded);

    // Check if it's master admin
    if (decoded.id === 'master-admin') {
      console.log('Auth middleware - Master admin detected');
      req.user = {
        _id: 'master-admin',
        id: 'master-admin',
        role: 'admin',
        email: 'shahabazh744@gmail.com',
        name: 'Shahabaz H'
      };
      return next();
    }

    // Regular user - find in database
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route - Invalid token'
    });
  }
};

// Admin only middleware
const adminOnly = (req, res, next) => {
  console.log('Admin middleware - User role:', req.user?.role);
  
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({
      success: false,
      message: 'Not authorized - Admin access required'
    });
  }
};

module.exports = { protect, adminOnly };