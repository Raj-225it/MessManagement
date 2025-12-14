const router = require('express').Router()
const { z } = require('zod')
const { Menu } = require('../models/Menu')
const { auth } = require('../middleware/auth')

const menuSchema = z.object({
  week: z.string(),
  itemsByDay: z.record(z.string(), z.array(z.string())).optional(),
  status: z.enum(['draft', 'published']).optional(),
})

router.get('/', auth(), async (_req, res, next) => {
  try {
    const menus = await Menu.find().sort({ weekOf: -1 }).limit(12)
    const formatted = menus.map(m => ({
      _id: m._id,
      week: m.weekOf.toISOString().split('T')[0],
      itemsByDay: m.itemsByDay,
      createdAt: m.createdAt
    }))
    res.json(formatted)
  } catch (err) {
    next(err)
  }
})

router.post('/', auth(['manager']), async (req, res, next) => {
  try {
    const data = menuSchema.parse(req.body)
    const menu = await Menu.create({
      weekOf: new Date(data.week),
      itemsByDay: data.itemsByDay || {},
      createdBy: req.user.id,
      status: data.status || 'published',
    })
    res.status(201).json({
      _id: menu._id,
      week: menu.weekOf.toISOString().split('T')[0],
      itemsByDay: menu.itemsByDay,
      createdAt: menu.createdAt
    })
  } catch (err) {
    next(err)
  }
})

module.exports = router