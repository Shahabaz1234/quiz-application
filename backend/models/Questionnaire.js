const mongoose = require('mongoose');

const questionnaireSchema = new mongoose.Schema({
  questionnaireName: {
    type: String,
    required: true
  },
  question: {
    type: String,
    required: true
  },
  points: {
    type: Number,
    required: true,
    default: 1
  },
  category: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
  },
  answerOptions: [{
    type: String,
    required: true
  }],
  correctAnswer: {
    type: String,
    required: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Questionnaire', questionnaireSchema);