// backend/routes/user.js
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Quiz = require('../models/Quiz');
const QuizHistory = require('../models/QuizHistory');
const { protect } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// @route   GET /api/user/quizzes
// @desc    Get all active quizzes for users
// @access  Private
router.get('/quizzes', async (req, res) => {
  try {
    const { category, difficulty, search } = req.query;
    
    let query = { isActive: true };
    
    if (category && category !== 'all') {
      query.category = category;
    }
    
    if (difficulty && difficulty !== 'all') {
      query.difficulty = difficulty;
    }
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    const quizzes = await Quiz.find(query)
      .select('-questions.correctAnswer -questions.explanation')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: quizzes.length,
      data: quizzes
    });
  } catch (error) {
    console.error('Get quizzes error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   GET /api/user/quizzes/:id
// @desc    Get single quiz with questions (but without answers)
// @access  Private
router.get('/quizzes/:id', async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    if (!quiz.isActive) {
      return res.status(403).json({
        success: false,
        message: 'This quiz is not currently available'
      });
    }

    // Remove correct answers and explanations from questions
    const quizData = quiz.toObject();
    quizData.questions = quizData.questions.map(q => ({
      _id: q._id,
      question: q.question,
      questionType: q.questionType,
      options: q.options,
      points: q.points,
      difficulty: q.difficulty,
      imageUrl: q.imageUrl
    }));

    res.json({
      success: true,
      data: quizData
    });
  } catch (error) {
    console.error('Get quiz error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   POST /api/user/quizzes/:id/submit
// @desc    Submit quiz answers
// @access  Private
router.post('/quizzes/:id/submit', async (req, res) => {
  try {
    const { answers, timeSpent } = req.body;
    const quizId = req.params.id;

    const quiz = await Quiz.findById(quizId);

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    // Calculate score
    let correctAnswers = 0;
    let totalPoints = 0;
    let earnedPoints = 0;
    const detailedAnswers = [];

    quiz.questions.forEach((question, index) => {
      const userAnswer = answers[index];
      const isCorrect = JSON.stringify(userAnswer) === JSON.stringify(question.correctAnswer);
      
      if (isCorrect) {
        correctAnswers++;
        earnedPoints += question.points;
      }
      
      totalPoints += question.points;

      detailedAnswers.push({
        questionId: question._id,
        question: question.question,
        userAnswer,
        correctAnswer: question.correctAnswer,
        isCorrect,
        points: isCorrect ? question.points : 0,
        explanation: question.explanation
      });
    });

    const percentage = Math.round((earnedPoints / totalPoints) * 100);
    const passed = percentage >= quiz.passingScore;

    // Save to quiz history
    const quizHistory = await QuizHistory.create({
      userId: req.user._id,
      quizId: quiz._id,
      answers: detailedAnswers,
      score: earnedPoints,
      totalQuestions: quiz.questions.length,
      correctAnswers,
      percentage,
      timeSpent,
      passed
    });

    // Update user stats
    const user = await User.findById(req.user._id);
    
    user.quizzesTaken.push({
      quizId: quiz._id,
      score: earnedPoints,
      percentage,
      completedAt: new Date()
    });

    // Update streak
    const today = new Date().setHours(0, 0, 0, 0);
    const lastQuizDate = user.quizzesTaken.length > 1 
      ? new Date(user.quizzesTaken[user.quizzesTaken.length - 2].completedAt).setHours(0, 0, 0, 0)
      : null;

    if (lastQuizDate) {
      const daysDiff = Math.floor((today - lastQuizDate) / (1000 * 60 * 60 * 24));
      if (daysDiff === 1) {
        user.streak += 1;
        if (user.streak > user.longestStreak) {
          user.longestStreak = user.streak;
        }
      } else if (daysDiff > 1) {
        user.streak = 1;
      }
    } else {
      user.streak = 1;
      user.longestStreak = 1;
    }

    // Award badges
    if (user.quizzesTaken.length === 1 && !user.badges.includes('First Quiz')) {
      user.badges.push('First Quiz');
    }
    if (user.quizzesTaken.length === 10 && !user.badges.includes('Quiz Master')) {
      user.badges.push('Quiz Master');
    }
    if (percentage === 100 && !user.badges.includes('Perfect Score')) {
      user.badges.push('Perfect Score');
    }
    if (user.streak === 7 && !user.badges.includes('Week Warrior')) {
      user.badges.push('Week Warrior');
    }

    await user.save();

    // Update quiz stats
    await quiz.updateStats(percentage, timeSpent);

    res.json({
      success: true,
      message: passed ? 'Congratulations! You passed!' : 'Keep practicing!',
      data: {
        quizHistory,
        score: earnedPoints,
        totalPoints,
        percentage,
        correctAnswers,
        totalQuestions: quiz.questions.length,
        passed,
        passingScore: quiz.passingScore,
        timeSpent,
        detailedAnswers,
        newBadges: user.badges.slice(-1),
        currentStreak: user.streak
      }
    });
  } catch (error) {
    console.error('Submit quiz error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   GET /api/user/history
// @desc    Get user's quiz history
// @access  Private
router.get('/history', async (req, res) => {
  try {
    const history = await QuizHistory.find({ userId: req.user._id })
      .populate('quizId', 'title category difficulty')
      .sort({ completedAt: -1 });

    res.json({
      success: true,
      count: history.length,
      data: history
    });
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   GET /api/user/history/:id
// @desc    Get detailed quiz history
// @access  Private
router.get('/history/:id', async (req, res) => {
  try {
    const history = await QuizHistory.findOne({
      _id: req.params.id,
      userId: req.user._id
    }).populate('quizId', 'title category difficulty passingScore');

    if (!history) {
      return res.status(404).json({
        success: false,
        message: 'Quiz history not found'
      });
    }

    res.json({
      success: true,
      data: history
    });
  } catch (error) {
    console.error('Get history detail error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   GET /api/user/leaderboard
// @desc    Get leaderboard
// @access  Private
router.get('/leaderboard', async (req, res) => {
  try {
    const users = await User.find({ isActive: true })
      .select('name email')
      .lean();

    const leaderboard = users.map(user => {
      const stats = User.schema.methods.getStats.call({
        quizzesTaken: user.quizzesTaken || []
      });
      
      return {
        userId: user._id,
        name: user.name,
        email: user.email,
        totalQuizzes: stats.totalQuizzes,
        averageScore: stats.averagePercentage,
        totalPoints: stats.totalCorrect
      };
    }).sort((a, b) => b.averageScore - a.averageScore);

    res.json({
      success: true,
      data: leaderboard.slice(0, 50) // Top 50
    });
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   GET /api/user/profile
// @desc    Get user profile with stats
// @access  Private
router.get('/profile', async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    const stats = user.getStats();

    res.json({
      success: true,
      data: {
        ...user.toObject(),
        stats
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;