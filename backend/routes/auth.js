// backend/routes/auth.js
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// 🔑 HARDCODED ADMIN CREDENTIALS
const MASTER_ADMIN = {
  email: 'shahabazh744@gmail.com',
  password: '123456',
  name: 'Shahabaz H'
};

// Generate JWT Token
const generateToken = (id, role) => {
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

// @route   POST /api/auth/check-role
// @desc    Check user role before login
// @access  Public
router.post('/check-role', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.json({
        success: false,
        role: 'user'
      });
    }

    // Check if it's the master admin
    if (email.toLowerCase() === MASTER_ADMIN.email.toLowerCase()) {
      return res.json({
        success: true,
        role: 'admin'
      });
    }

    // Check database for other users
    const user = await User.findOne({ email });

    if (!user) {
      return res.json({
        success: false,
        role: 'user',
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      role: user.role
    });
  } catch (error) {
    console.error('Check role error:', error);
    res.status(500).json({
      success: false,
      role: 'user',
      message: error.message
    });
  }
});

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate input
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Check if trying to register with master admin email
    if (email.toLowerCase() === MASTER_ADMIN.email.toLowerCase()) {
      return res.status(400).json({
        success: false,
        message: 'This email is reserved'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters'
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    // Create new user
    const user = await User.create({
      name,
      email,
      password,
      role: 'user',
      isActive: true
    });

    // Generate token
    const token = generateToken(user._id, user.role);

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: {
        token,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error registering user'
    });
  }
});

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', async (req, res) => {
  try {
    const { email, password, loginAs } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    // 🔑 CHECK IF IT'S THE MASTER ADMIN
    if (email.toLowerCase() === MASTER_ADMIN.email.toLowerCase()) {
      // Verify master admin password
      if (password === MASTER_ADMIN.password) {
        // Check if logging in as admin
        if (loginAs && loginAs !== 'admin') {
          return res.status(403).json({
            success: false,
            message: 'Master admin must login as admin'
          });
        }

        // Generate token for master admin
        const token = generateToken('master-admin', 'admin');

        return res.json({
          success: true,
          message: `Welcome back, ${MASTER_ADMIN.name}!`,
          data: {
            token,
            user: {
              _id: 'master-admin',
              name: MASTER_ADMIN.name,
              email: MASTER_ADMIN.email,
              role: 'admin'
            }
          }
        });
      } else {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password'
        });
      }
    }

    // Regular user login from database
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated. Please contact support.'
      });
    }

    // Verify password
    const isPasswordMatch = await user.comparePassword(password);
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check if user role matches loginAs (if provided)
    if (loginAs && user.role !== loginAs) {
      return res.status(403).json({
        success: false,
        message: `You don't have ${loginAs} access. Please select the correct login type.`
      });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate token
    const token = generateToken(user._id, user.role);

    res.json({
      success: true,
      message: `Welcome back, ${user.name}!`,
      data: {
        token,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error logging in'
    });
  }
});

// @route   GET /api/auth/me
// @desc    Get current logged in user
// @access  Private
router.get('/me', protect, async (req, res) => {
  try {
    // Check if it's master admin
    if (req.user.id === 'master-admin') {
      return res.json({
        success: true,
        data: {
          _id: 'master-admin',
          name: MASTER_ADMIN.name,
          email: MASTER_ADMIN.email,
          role: 'admin',
          stats: {
            totalQuizzes: 0,
            totalCorrect: 0,
            averagePercentage: 0,
            streak: 0,
            longestStreak: 0
          }
        }
      });
    }

    const user = await User.findById(req.user._id).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const stats = user.getStats();

    res.json({
      success: true,
      data: {
        ...user.toObject(),
        stats
      }
    });
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   PUT /api/auth/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', protect, async (req, res) => {
  try {
    const { name, email } = req.body;

    // Can't update master admin
    if (req.user.id === 'master-admin') {
      return res.status(403).json({
        success: false,
        message: 'Cannot update master admin profile'
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (email && email !== user.email) {
      const emailExists = await User.findOne({ email });
      if (emailExists) {
        return res.status(400).json({
          success: false,
          message: 'Email already in use'
        });
      }
      user.email = email;
    }

    if (name) user.name = name;

    user.updatedAt = new Date();
    await user.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   PUT /api/auth/change-password
// @desc    Change user password
// @access  Private
router.put('/change-password', protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    // Can't change master admin password
    if (req.user.id === 'master-admin') {
      return res.status(403).json({
        success: false,
        message: 'Cannot change master admin password through this method'
      });
    }

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide current and new password'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters'
      });
    }

    const user = await User.findById(req.user._id).select('+password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const isPasswordMatch = await user.comparePassword(currentPassword);
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    user.password = newPassword;
    user.updatedAt = new Date();
    await user.save();

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   POST /api/auth/logout
// @desc    Logout user
// @access  Private
router.post('/logout', protect, async (req, res) => {
  try {
    res.json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;