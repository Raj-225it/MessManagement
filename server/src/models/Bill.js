const mongoose = require('mongoose')

const billSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    month: { type: String, required: true }, // Format: YYYY-MM or "January 2024"
    lineItems: [
      {
        label: { type: String, required: true },
        amount: { type: Number, required: true },
      },
    ],
    total: { type: Number, required: true },
    status: { type: String, enum: ['pending', 'paid', 'partial', 'submitted', 'rejected'], default: 'pending' },
    payments: [
      {
        amount: { type: Number, required: true },
        date: { type: Date, default: Date.now },
        method: { type: String },
        transactionId: { type: String },
        screenshot: { type: String }, // Cloudinary URL
        submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        verifiedAt: { type: Date },
        status: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },
        rejectionReason: { type: String },
      },
    ],
  },
  { timestamps: true },
)

module.exports = { Bill: mongoose.model('Bill', billSchema) }
