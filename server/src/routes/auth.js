const router = require('express').Router()
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { z } = require('zod')
const { User, USER_ROLES } = require('../models/User')

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(USER_ROLES).optional(),
})

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
})

router.post('/register', async (req, res, next) => {
  try {
    const payload = registerSchema.parse(req.body)
    const existing = await User.findOne({ email: payload.email })
    if (existing) {
      return res.status(409).json({ message: 'User already exists' })
    }

    const passwordHash = await bcrypt.hash(payload.password, 10)
    const user = await User.create({
      name: payload.name,
      email: payload.email,
      passwordHash,
      role: payload.role || 'student',
    })

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' },
    )

    res.status(201).json({
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      token,
    })
  } catch (err) {
    return next(err)
  }
})

router.post('/login', async (req, res, next) => {
  try {
    const payload = loginSchema.parse(req.body)
    const user = await User.findOne({ email: payload.email })
    if (!user) return res.status(401).json({ message: 'Invalid credentials' })

    const isValid = await bcrypt.compare(payload.password, user.passwordHash)
    if (!isValid) return res.status(401).json({ message: 'Invalid credentials' })

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' },
    )

    res.json({
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      token,
    })
  } catch (err) {
    return next(err)
  }
})

module.exports = router