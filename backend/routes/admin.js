const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/auth');
const User = require('../models/User');
const Questionnaire = require('../models/Questionnaire');

// @route   POST /api/admin/users
// @desc    Create new user (Admin or Non-Admin)
// @access  Private/Admin
router.post('/users', protect, admin, async (req, res) => {
  try {
    const { name, contactNumber, email, address, password, role } = req.body;

    const userExists = await User.findOne({ contactNumber });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists with this contact number' });
    }

    const user = await User.create({
      name,
      contactNumber,
      email,
      address,
      password,
      role: role || 'user'
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      contactNumber: user.contactNumber,
      email: user.email,
      role: user.role
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/admin/users
// @desc    Get all users
// @access  Private/Admin
router.get('/users', protect, admin, async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/admin/questionnaire
// @desc    Create questionnaire
// @access  Private/Admin
router.post('/questionnaire', protect, admin, async (req, res) => {
  try {
    const {
      questionnaireName,
      question,
      points,
      category,
      status,
      answerOptions,
      correctAnswer
    } = req.body;

    const questionnaire = await Questionnaire.create({
      questionnaireName,
      question,
      points,
      category,
      status: status || 'active',
      answerOptions,
      correctAnswer,
      createdBy: req.user._id
    });

    res.status(201).json(questionnaire);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/admin/questionnaire
// @desc    Get all questionnaires
// @access  Private/Admin
router.get('/questionnaire', protect, admin, async (req, res) => {
  try {
    const questionnaires = await Questionnaire.find({}).populate('createdBy', 'name');
    res.json(questionnaires);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/admin/questionnaire/:id
// @desc    Update questionnaire
// @access  Private/Admin
router.put('/questionnaire/:id', protect, admin, async (req, res) => {
  try {
    const questionnaire = await Questionnaire.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!questionnaire) {
      return res.status(404).json({ message: 'Questionnaire not found' });
    }

    res.json(questionnaire);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/admin/questionnaire/:id
// @desc    Delete questionnaire
// @access  Private/Admin
router.delete('/questionnaire/:id', protect, admin, async (req, res) => {
  try {
    const questionnaire = await Questionnaire.findByIdAndDelete(req.params.id);

    if (!questionnaire) {
      return res.status(404).json({ message: 'Questionnaire not found' });
    }

    res.json({ message: 'Questionnaire deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;