const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Questionnaire = require('../models/Questionnaire');
const QuizHistory = require('../models/QuizHistory');

// @route   GET /api/user/quiz
// @desc    Get all active quizzes grouped by questionnaire name
// @access  Private
router.get('/quiz', protect, async (req, res) => {
  try {
    const questionnaires = await Questionnaire.find({ status: 'active' });
    
    // Group by questionnaire name
    const grouped = questionnaires.reduce((acc, q) => {
      if (!acc[q.questionnaireName]) {
        acc[q.questionnaireName] = {
          name: q.questionnaireName,
          category: q.category,
          questionCount: 0,
          totalPoints: 0
        };
      }
      acc[q.questionnaireName].questionCount++;
      acc[q.questionnaireName].totalPoints += q.points;
      return acc;
    }, {});

    res.json(Object.values(grouped));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/user/quiz/:name
// @desc    Get specific quiz questions
// @access  Private
router.get('/quiz/:name', protect, async (req, res) => {
  try {
    const questions = await Questionnaire.find({
      questionnaireName: req.params.name,
      status: 'active'
    }).select('-correctAnswer');

    res.json(questions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/user/quiz/submit
// @desc    Submit quiz answers
// @access  Private
router.post('/quiz/submit', protect, async (req, res) => {
  try {
    const { questionnaireName, answers } = req.body;

    // Get all questions for this quiz
    const questions = await Questionnaire.find({
      questionnaireName,
      status: 'active'
    });

    let correctAnswers = 0;
    let earnedPoints = 0;
    const totalPoints = questions.reduce((sum, q) => sum + q.points, 0);
    
    const detailedAnswers = questions.map(q => {
      const userAnswer = answers.find(a => a.questionId === q._id.toString());
      const isCorrect = userAnswer && userAnswer.selectedAnswer === q.correctAnswer;
      
      if (isCorrect) {
        correctAnswers++;
        earnedPoints += q.points;
      }

      return {
        questionId: q._id,
        question: q.question,
        selectedAnswer: userAnswer ? userAnswer.selectedAnswer : 'Not answered',
        correctAnswer: q.correctAnswer,
        isCorrect,
        points: isCorrect ? q.points : 0
      };
    });

    const percentage = (correctAnswers / questions.length) * 100;

    const history = await QuizHistory.create({
      user: req.user._id,
      questionnaireName,
      category: questions[0].category,
      totalQuestions: questions.length,
      correctAnswers,
      totalPoints,
      earnedPoints,
      percentage: percentage.toFixed(2),
      answers: detailedAnswers
    });

    res.status(201).json(history);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/user/history
// @desc    Get quiz history for logged in user
// @access  Private
router.get('/history', protect, async (req, res) => {
  try {
    const history = await QuizHistory.find({ user: req.user._id })
      .sort({ completedAt: -1 });
    res.json(history);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/user/history/:id
// @desc    Get detailed quiz history
// @access  Private
router.get('/history/:id', protect, async (req, res) => {
  try {
    const history = await QuizHistory.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!history) {
      return res.status(404).json({ message: 'History not found' });
    }

    res.json(history);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;