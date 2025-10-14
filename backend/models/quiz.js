// backend/models/Quiz.js
const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  question: {
    type: String,
    required: [true, 'Question text is required']
  },
  questionType: {
    type: String,
    enum: ['single-choice', 'multiple-choice', 'true-false'],
    default: 'single-choice'
  },
  options: [{
    type: String,
    required: [true, 'Options are required']
  }],
  correctAnswer: {
    type: mongoose.Schema.Types.Mixed,
    required: [true, 'Correct answer is required']
  },
  explanation: {
    type: String,
    default: ''
  },
  points: {
    type: Number,
    default: 1,
    min: [1, 'Points must be at least 1']
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    default: 'Medium'
  },
  imageUrl: {
    type: String,
    default: ''
  }
});

const quizSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Quiz title is required'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Quiz description is required'],
    maxlength: [500, 'Description cannot be more than 500 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: [
      'General Health',
      'Nutrition',
      'Mental Health',
      'Fitness',
      'Diseases',
      'First Aid',
      'Anatomy',
      'Preventive Care',
      'Pediatric Health',
      'Women Health',
      'Men Health',
      'Senior Health',
      'Other'
    ]
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    default: 'Medium'
  },
  timeLimit: {
    type: Number,
    default: 30,
    min: [1, 'Time limit must be at least 1 minute']
  },
  passingScore: {
    type: Number,
    default: 70,
    min: [0, 'Passing score cannot be negative'],
    max: [100, 'Passing score cannot exceed 100']
  },
  questions: [questionSchema],
  tags: [{
    type: String,
    trim: true
  }],
  thumbnailUrl: {
    type: String,
    default: ''
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  attemptCount: {
    type: Number,
    default: 0
  },
  averageScore: {
    type: Number,
    default: 0
  },
  averageTimeSpent: {
    type: Number,
    default: 0
  },
  ratings: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    review: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  averageRating: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt timestamp before saving
quizSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Calculate total points
quizSchema.virtual('totalPoints').get(function() {
  return this.questions.reduce((total, question) => total + question.points, 0);
});

// Update quiz statistics
quizSchema.methods.updateStats = async function(score, timeSpent) {
  this.attemptCount += 1;
  this.averageScore = ((this.averageScore * (this.attemptCount - 1)) + score) / this.attemptCount;
  this.averageTimeSpent = ((this.averageTimeSpent * (this.attemptCount - 1)) + timeSpent) / this.attemptCount;
  await this.save();
};

// Calculate average rating
quizSchema.methods.calculateAverageRating = function() {
  if (this.ratings.length === 0) {
    this.averageRating = 0;
  } else {
    const sum = this.ratings.reduce((total, rating) => total + rating.rating, 0);
    this.averageRating = (sum / this.ratings.length).toFixed(1);
  }
};

// Get quiz analytics
quizSchema.methods.getAnalytics = function() {
  return {
    totalAttempts: this.attemptCount,
    averageScore: this.averageScore.toFixed(2),
    averageTimeSpent: Math.floor(this.averageTimeSpent),
    averageRating: this.averageRating,
    totalRatings: this.ratings.length,
    totalQuestions: this.questions.length,
    totalPoints: this.questions.reduce((total, q) => total + q.points, 0)
  };
};

module.exports = mongoose.model('Quiz', quizSchema);