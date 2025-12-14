const mongoose = require('mongoose')

const studentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    hostelId: { type: String, required: true },
    room: { type: String, required: true },
    enrollmentNo: { type: String, required: true, unique: true },
    balance: { type: Number, default: 0 },
  },
  { timestamps: true },
)

module.exports = { Student: mongoose.model('Student', studentSchema) }
