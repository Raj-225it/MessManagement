const mongoose = require('mongoose')

const menuSchema = new mongoose.Schema(
  {
    weekOf: { type: Date, required: true },
    itemsByDay: {
      type: Object,
      default: {},
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
  },
  { timestamps: true },
)

module.exports = { Menu: mongoose.model('Menu', menuSchema) }