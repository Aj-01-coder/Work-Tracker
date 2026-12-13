const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Email is required'],
    lowercase: true,
    trim: true,
    unique: true,
    maxlength: [254, 'Email address is too long'],
  },
  passwordHash: {
    type: String,
    required: true,
    select: false,
  },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
