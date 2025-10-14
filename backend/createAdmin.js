const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// User Schema (simplified)
const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  role: { type: String, default: 'user' },
  isActive: { type: Boolean, default: true },
  stats: {
    totalQuizzes: { type: Number, default: 0 },
    totalCorrect: { type: Number, default: 0 },
    totalIncorrect: { type: Number, default: 0 },
    averagePercentage: { type: Number, default: 0 },
    totalTimeSpent: { type: Number, default: 0 },
    streak: { type: Number, default: 0 },
    longestStreak: { type: Number, default: 0 },
    lastQuizDate: Date
  },
  quizHistory: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Quiz' }],
  badges: [{ type: String }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

async function createAdmin() {
  try {
    // Check if admin exists
    const existingAdmin = await User.findOne({ email: 'admin@test.com' });
    if (existingAdmin) {
      console.log('❌ Admin already exists!');
      console.log('Updating password...');
      const hashedPassword = await bcrypt.hash('admin123', 10);
      existingAdmin.password = hashedPassword;
      existingAdmin.role = 'admin';
      await existingAdmin.save();
      console.log('✅ Admin password updated!');
    } else {
      // Create new admin
      const hashedPassword = await bcrypt.hash('admin123', 10);
      const admin = new User({
        name: 'Admin User',
        email: 'admin@test.com',
        password: hashedPassword,
        role: 'admin'
      });
      await admin.save();
      console.log('✅ Admin created successfully!');
    }
    
    // Create regular user too
    const existingUser = await User.findOne({ email: 'user@test.com' });
    if (!existingUser) {
      const hashedPassword = await bcrypt.hash('user123', 10);
      const user = new User({
        name: 'Test User',
        email: 'user@test.com',
        password: hashedPassword,
        role: 'user'
      });
      await user.save();
      console.log('✅ Regular user created successfully!');
    }

    console.log('\n📝 Login Credentials:');
    console.log('Admin - Email: admin@test.com | Password: admin123');
    console.log('User  - Email: user@test.com  | Password: user123');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

createAdmin();