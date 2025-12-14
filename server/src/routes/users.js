const router = require('express').Router()
const { z } = require('zod')
const { User } = require('../models/User')
const { auth } = require('../middleware/auth')

// Get all users (Manager only)
router.get('/', auth(['manager']), async (req, res, next) => {
  try {
    const users = await User.find().select('-passwordHash').sort({ createdAt: -1 })
    res.json(users)
  } catch (err) {
    next(err)
  }
})

// Update user role (Manager only)
const roleSchema = z.object({
  role: z.enum(['manager', 'tender', 'student_rep', 'student']),
})

router.patch('/:id/role', auth(['manager']), async (req, res, next) => {
  try {
    const { role } = roleSchema.parse(req.body)

    // Prevent changing own role
    if (req.params.id === req.user.id) {
      return res.status(403).json({ message: 'Cannot change your own role' })
    }

    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-passwordHash')
    if (!user) return res.status(404).json({ message: 'User not found' })
    res.json(user)
  } catch (err) {
    next(err)
  }
})

// Update user status (Manager only)
const statusSchema = z.object({
  status: z.enum(['active', 'inactive']),
})

router.patch('/:id', auth(['manager']), async (req, res, next) => {
  try {
    const { status } = statusSchema.parse(req.body)

    // Prevent deactivating own account
    if (req.params.id === req.user.id && status === 'inactive') {
      return res.status(403).json({ message: 'Cannot deactivate your own account' })
    }

    const user = await User.findByIdAndUpdate(req.params.id, { status }, { new: true }).select('-passwordHash')
    if (!user) return res.status(404).json({ message: 'User not found' })
    res.json(user)
  } catch (err) {
    next(err)
  }
})

// Get current user profile
router.get('/me', auth(), async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-passwordHash')
    if (!user) return res.status(404).json({ message: 'User not found' })
    res.json(user)
  } catch (err) {
    next(err)
  }
})

module.exports = router
