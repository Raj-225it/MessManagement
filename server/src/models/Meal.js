const mongoose = require('mongoose')

const mealSchema = new mongoose.Schema(
  {
    date: { type: Date, required: true },
    mealType: { type: String, enum: ['breakfast', 'lunch', 'dinner', 'snack'], required: true },
    items: [{ type: String }],
    menuId: { type: mongoose.Schema.Types.ObjectId, ref: 'Menu' },
    servedCount: { type: Number, default: 0 },
    notes: { type: String },
  },
  { timestamps: true },
)

module.exports = { Meal: mongoose.model('Meal', mealSchema) }
