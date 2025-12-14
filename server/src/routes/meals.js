const router = require('express').Router()
const { z } = require('zod')
const { Meal } = require('../models/Meal')
const { auth } = require('../middleware/auth')

const mealSchema = z.object({
  date: z.string(),
  mealType: z.enum(['breakfast', 'lunch', 'dinner', 'snack']),
  items: z.array(z.string()).optional(),
  servedCount: z.number().min(0),
  notes: z.string().optional(),
})

// Get meals (filtered by date range optional)
router.get('/', auth(), async (req, res, next) => {
  try {
    const { date } = req.query
    const query = {}
    if (date) {
      const start = new Date(date)
      start.setHours(0, 0, 0, 0)
      const end = new Date(date)
      end.setHours(23, 59, 59, 999)
      query.date = { $gte: start, $lte: end }
    }
    const meals = await Meal.find(query).sort({ date: -1 })
    res.json(meals)
  } catch (err) {
    next(err)
  }
})

// Log a meal (Tender, Student Rep, or Manager)
router.post('/', auth(['tender', 'student_rep', 'manager']), async (req, res, next) => {
  try {
    const data = mealSchema.parse(req.body)
    const meal = await Meal.create({
      date: new Date(data.date),
      mealType: data.mealType,
      items: data.items || [],
      servedCount: data.servedCount,
      notes: data.notes,
    })
    res.status(201).json(meal)
  } catch (err) {
    next(err)
  }
})

module.exports = router
