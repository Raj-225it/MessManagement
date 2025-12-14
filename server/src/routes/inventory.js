const router = require('express').Router()
const { z } = require('zod')
const { Inventory } = require('../models/Inventory')
const { auth } = require('../middleware/auth')

const inventorySchema = z.object({
  itemName: z.string(),
  qty: z.number().min(0),
  unit: z.string(),
})

// Get inventory (all authenticated users can view)
router.get('/', auth(), async (req, res, next) => {
  try {
    const items = await Inventory.find().sort({ itemName: 1 })
    res.json(items)
  } catch (err) {
    next(err)
  }
})

// Create inventory item (manager and student_rep only)
router.post('/', auth(['manager', 'student_rep']), async (req, res, next) => {
  try {
    const data = inventorySchema.parse(req.body)
    const item = await Inventory.create({
      ...data,
      lastUpdated: new Date()
    })
    res.status(201).json(item)
  } catch (err) {
    next(err)
  }
})

// Update inventory item (manager and student_rep only)
router.patch('/:id', auth(['manager', 'student_rep']), async (req, res, next) => {
  try {
    const { qty } = z.object({ qty: z.number().min(0) }).parse(req.body)
    const item = await Inventory.findByIdAndUpdate(
      req.params.id,
      { qty, lastUpdated: new Date() },
      { new: true }
    )
    if (!item) return res.status(404).json({ message: 'Item not found' })
    res.json(item)
  } catch (err) {
    next(err)
  }
})

// Delete inventory item (manager and student_rep only)
router.delete('/:id', auth(['manager', 'student_rep']), async (req, res, next) => {
  try {
    const item = await Inventory.findByIdAndDelete(req.params.id)
    if (!item) return res.status(404).json({ message: 'Item not found' })
    res.json({ message: 'Item deleted successfully' })
  } catch (err) {
    next(err)
  }
})

module.exports = router
