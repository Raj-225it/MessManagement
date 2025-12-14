const mongoose = require('mongoose')

const inventorySchema = new mongoose.Schema(
  {
    itemName: { type: String, required: true, unique: true },
    qty: { type: Number, default: 0 },
    unit: { type: String, required: true },
    reorderLevel: { type: Number, default: 10 },
    lastUpdated: { type: Date, default: Date.now },
  },
  { timestamps: true },
)

module.exports = { Inventory: mongoose.model('Inventory', inventorySchema) }
