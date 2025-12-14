const mongoose = require('mongoose')

const purchaseSchema = new mongoose.Schema(
  {
    vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [
      {
        name: { type: String, required: true },
        qty: { type: Number, required: true },
        unit: { type: String, required: true },
        price: { type: Number, required: true },
      },
    ],
    total: { type: Number, required: true },
    invoiceUrl: { type: String },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    approvedAt: { type: Date },
  },
  { timestamps: true },
)

module.exports = { Purchase: mongoose.model('Purchase', purchaseSchema) }
