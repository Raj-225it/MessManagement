const mongoose = require('mongoose')

const USER_ROLES = ['manager', 'tender', 'student_rep', 'student']

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: USER_ROLES, default: 'student' },
    status: { type: String, enum: ['active', 'disabled'], default: 'active' },
  },
  { timestamps: true },
)

module.exports = { User: mongoose.model('User', userSchema), USER_ROLES }