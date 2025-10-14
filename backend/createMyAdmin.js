// backend/createMyAdmin.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

// User Schema (simplified)
const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  role: { type: String, default: 'user' },
  isActive: { type: Boolean, default: true },
  quizzesTaken: [{ 
    quizId: mongoose.Schema.Types.ObjectId,
    score: Number,
    percentage: Number,
    completedAt: Date
  }],
  streak: { type: Number, default: 0 },
  longestStreak: { type: Number, default: 0 },
  badges: [String],
  lastLogin: Date,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

async function createMyAdmin() {
  try {
    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: 'shahabazh744@gmail.com' });
    
    if (existingAdmin) {
      console.log('❌ Admin already exists!');
      console.log('Updating password...');
      
      // Update existing admin
      const hashedPassword = await bcrypt.hash('123456', 10);
      existingAdmin.password = hashedPassword;
      existingAdmin.role = 'admin';
      existingAdmin.isActive = true;
      await existingAdmin.save();
      
      console.log('✅ Admin password updated!');
    } else {
      // Create new admin
      const hashedPassword = await bcrypt.hash('123456', 10);
      
      const admin = await User.create({
        name: 'Shahabaz H',
        email: 'shahabazh744@gmail.com',
        password: hashedPassword,
        role: 'admin',
        isActive: true
      });
      
      console.log('✅ Admin created successfully!');
    }
    
    console.log('\n📝 Admin Credentials:');
    console.log('Email: shahabazh744@gmail.com');
    console.log('Password: 123456');
    console.log('Role: admin');
    
    console.log('\n🎉 You can now login and promote other users!');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

createMyAdmin();