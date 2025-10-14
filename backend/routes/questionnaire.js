// backend/routes/questionnaire.js
const express = require('express');
const router = express.Router();
const Quiz = require('../models/Quiz');
const { protect, admin } = require('../middleware/auth');

// @route   POST /api/questionnaire
// @desc    Create new quiz
// @access  Private/Admin
router.post('/', protect, admin, async (req, res) => {
  try {
    const { 
      title, 
      description, 
      category, 
      difficulty, 
      timeLimit, 
      passingScore,
      questions,
      tags,
      isFeatured
    } = req.body;

    // Validation
    if (!questions || questions.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Quiz must have at least one question'
      });
    }

    if (questions.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Quiz cannot have more than 100 questions'
      });
    }

    // Validate each question
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.question || !q.options || q.options.length < 2) {
        return res.status(400).json({
          success: false,
          message: `Question ${i + 1} is invalid. Must have text and at least 2 options.`
        });
      }
    }

    const quiz = await Quiz.create({
      title,
      description,
      category,
      difficulty,
      timeLimit,
      passingScore: passingScore || 70,
      questions,
      tags: tags || [],
      isFeatured: isFeatured || false,
      createdBy: req.user._id
    });

    res.status(201).json({
      success: true,
      message: 'Quiz created successfully!',
      data: quiz
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   GET /api/questionnaire
// @desc    Get all quizzes (admin view with all details)
// @access  Private/Admin
router.get('/', protect, admin, async (req, res) => {
  try {
    const quizzes = await Quiz.find()
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: quizzes.length,
      data: quizzes
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   GET /api/questionnaire/:id
// @desc    Get single quiz with all details (admin)
// @access  Private/Admin
router.get('/:id', protect, admin, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('ratings.userId', 'name email');

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    const analytics = quiz.getAnalytics();

    res.json({
      success: true,
      data: {
        ...quiz.toObject(),
        analytics
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   PUT /api/questionnaire/:id
// @desc    Update quiz
// @access  Private/Admin
router.put('/:id', protect, admin, async (req, res) => {
  try {
    const { 
      title, 
      description, 
      category, 
      difficulty, 
      timeLimit, 
      passingScore,
      questions, 
      isActive,
      isFeatured,
      tags
    } = req.body;

    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    // Update fields
    if (title) quiz.title = title;
    if (description) quiz.description = description;
    if (category) quiz.category = category;
    if (difficulty) quiz.difficulty = difficulty;
    if (timeLimit) quiz.timeLimit = timeLimit;
    if (passingScore) quiz.passingScore = passingScore;
    if (questions) {
      if (questions.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Quiz must have at least one question'
        });
      }
      quiz.questions = questions;
    }
    if (typeof isActive !== 'undefined') quiz.isActive = isActive;
    if (typeof isFeatured !== 'undefined') quiz.isFeatured = isFeatured;
    if (tags) quiz.tags = tags;

    await quiz.save();

    res.json({
      success: true,
      message: 'Quiz updated successfully',
      data: quiz
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   DELETE /api/questionnaire/:id
// @desc    Delete quiz
// @access  Private/Admin
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    await quiz.deleteOne();

    res.json({
      success: true,
      message: 'Quiz deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   POST /api/questionnaire/:id/duplicate
// @desc    Duplicate a quiz
// @access  Private/Admin
router.post('/:id/duplicate', protect, admin, async (req, res) => {
  try {
    const originalQuiz = await Quiz.findById(req.params.id);

    if (!originalQuiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    const duplicatedQuiz = new Quiz({
      title: `${originalQuiz.title} (Copy)`,
      description: originalQuiz.description,
      category: originalQuiz.category,
      difficulty: originalQuiz.difficulty,
      timeLimit: originalQuiz.timeLimit,
      passingScore: originalQuiz.passingScore,
      questions: originalQuiz.questions,
      tags: originalQuiz.tags,
      createdBy: req.user._id,
      isActive: false
    });

    await duplicatedQuiz.save();

    res.status(201).json({
      success: true,
      message: 'Quiz duplicated successfully',
      data: duplicatedQuiz
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   GET /api/questionnaire/:id/analytics
// @desc    Get detailed quiz analytics
// @access  Private/Admin
router.get('/:id/analytics', protect, admin, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    const QuizHistory = require('../models/QuizHistory');

    // Get all attempts for this quiz
    const attempts = await QuizHistory.find({ quizId: quiz._id })
      .populate('userId', 'name email');

    // Question-level analytics
    const questionAnalytics = quiz.questions.map((question, index) => {
      const questionAttempts = attempts.map(a => a.answers[index]).filter(Boolean);
      const correctCount = questionAttempts.filter(a => a.isCorrect).length;
      const totalAttempts = questionAttempts.length;
      
      return {
        questionNumber: index + 1,
        question: question.question,
        correctRate: totalAttempts > 0 ? ((correctCount / totalAttempts) * 100).toFixed(2) : 0,
        totalAttempts
      };
    });

    // Score distribution
    const scoreRanges = {
      '0-20': 0,
      '21-40': 0,
      '41-60': 0,
      '61-80': 0,
      '81-100': 0
    };

    attempts.forEach(attempt => {
      const percentage = attempt.percentage;
      if (percentage <= 20) scoreRanges['0-20']++;
      else if (percentage <= 40) scoreRanges['21-40']++;
      else if (percentage <= 60) scoreRanges['41-60']++;
      else if (percentage <= 80) scoreRanges['61-80']++;
      else scoreRanges['81-100']++;
    });

    // Time analytics
    const avgTime = attempts.length > 0
      ? attempts.reduce((sum, a) => sum + a.timeTaken, 0) / attempts.length
      : 0;

    const analytics = quiz.getAnalytics();

    res.json({
      success: true,
      data: {
        ...analytics,
        questionAnalytics,
        scoreDistribution: scoreRanges,
        averageTimeSpent: Math.floor(avgTime),
        recentAttempts: attempts.slice(-10).reverse()
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;