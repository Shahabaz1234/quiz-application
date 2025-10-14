// backend/models/User.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a name'],
    trim: true,
    maxlength: [50, 'Name cannot be more than 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Please provide an email'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please provide a valid email'
    ]
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  profilePicture: {
    type: String,
    default: ''
  },
  phone: {
    type: String,
    default: ''
  },
  dateOfBirth: {
    type: Date
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other', ''],
    default: ''
  },
  healthProfile: {
    height: Number,
    weight: Number,
    bloodGroup: String,
    allergies: [String],
    medicalConditions: [String]
  },
  quizzesTaken: [{
    quizId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz'
    },
    score: Number,
    totalQuestions: Number,
    percentage: Number,
    completedAt: Date,
    timeTaken: Number,
    answers: [{
      questionIndex: Number,
      selectedAnswer: Number,
      isCorrect: Boolean
    }]
  }],
  badges: [{
    name: String,
    icon: String,
    earnedAt: Date,
    description: String
  }],
  streak: {
    current: {
      type: Number,
      default: 0
    },
    longest: {
      type: Number,
      default: 0
    },
    lastQuizDate: Date
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date,
    default: Date.now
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
userSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Get user statistics
userSchema.methods.getStats = function() {
  const totalQuizzes = this.quizzesTaken.length;
  const totalScore = this.quizzesTaken.reduce((acc, quiz) => acc + quiz.score, 0);
  const averageScore = totalQuizzes > 0 ? (totalScore / totalQuizzes).toFixed(2) : 0;
  const averagePercentage = totalQuizzes > 0 
    ? (this.quizzesTaken.reduce((acc, quiz) => acc + quiz.percentage, 0) / totalQuizzes).toFixed(2) 
    : 0;
  
  return {
    totalQuizzes,
    averageScore,
    averagePercentage,
    totalScore,
    badges: this.badges.length,
    currentStreak: this.streak.current,
    longestStreak: this.streak.longest
  };
};

// Update streak
userSchema.methods.updateStreak = function() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const lastQuiz = this.streak.lastQuizDate ? new Date(this.streak.lastQuizDate) : null;
  
  if (lastQuiz) {
    lastQuiz.setHours(0, 0, 0, 0);
    const daysDiff = Math.floor((today - lastQuiz) / (1000 * 60 * 60 * 24));
    
    if (daysDiff === 0) {
      // Same day, no change
      return;
    } else if (daysDiff === 1) {
      // Consecutive day
      this.streak.current += 1;
      if (this.streak.current > this.streak.longest) {
        this.streak.longest = this.streak.current;
      }
    } else {
      // Streak broken
      this.streak.current = 1;
    }
  } else {
    this.streak.current = 1;
    this.streak.longest = 1;
  }
  
  this.streak.lastQuizDate = today;
};

// Award badge
userSchema.methods.awardBadge = function(badgeName, icon, description) {
  const existingBadge = this.badges.find(b => b.name === badgeName);
  if (!existingBadge) {
    this.badges.push({
      name: badgeName,
      icon,
      earnedAt: new Date(),
      description
    });
  }
};

// Check and award achievement badges
userSchema.methods.checkAchievements = function() {
  const stats = this.getStats();
  
  // First Quiz Badge
  if (stats.totalQuizzes === 1) {
    this.awardBadge('First Steps', '🎯', 'Completed your first quiz');
  }
  
  // 10 Quizzes Badge
  if (stats.totalQuizzes === 10) {
    this.awardBadge('Quiz Enthusiast', '⭐', 'Completed 10 quizzes');
  }
  
  // 50 Quizzes Badge
  if (stats.totalQuizzes === 50) {
    this.awardBadge('Quiz Master', '👑', 'Completed 50 quizzes');
  }
  
  // Perfect Score Badge
  const perfectScores = this.quizzesTaken.filter(q => q.percentage === 100);
  if (perfectScores.length >= 5) {
    this.awardBadge('Perfectionist', '💯', 'Achieved 5 perfect scores');
  }
  
  // Week Streak Badge
  if (this.streak.current >= 7) {
    this.awardBadge('Week Warrior', '🔥', 'Maintained a 7-day streak');
  }
  
  // Month Streak Badge
  if (this.streak.current >= 30) {
    this.awardBadge('Month Master', '🏆', 'Maintained a 30-day streak');
  }
};

module.exports = mongoose.model('User', userSchema);