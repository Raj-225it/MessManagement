const mongoose = require('mongoose')

const feedbackSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Can be anonymous if null, but usually linked
    repId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    category: { type: String, enum: ['food', 'hygiene', 'service', 'other'], required: true },
    message: { type: String, required: true },
    status: { type: String, enum: ['open', 'in-progress', 'resolved'], default: 'open' },
    resolutionNote: { type: String },
  },
  { timestamps: true },
)

module.exports = { Feedback: mongoose.model('Feedback', feedbackSchema) }
