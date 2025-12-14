const router = require('express').Router()
const { z } = require('zod')
const { Announcement } = require('../models/Announcement')
const { auth } = require('../middleware/auth')

const announcementSchema = z.object({
  title: z.string().min(3),
  body: z.string().min(5),
  audience: z.enum(['all', 'students', 'staff']).optional(),
  expiresAt: z.string().optional(),
})

// List announcements
router.get('/', auth(), async (req, res, next) => {
  try {
    const announcements = await Announcement.find({
      $or: [{ expiresAt: { $exists: false } }, { expiresAt: { $gte: new Date() } }]
    }).sort({ createdAt: -1 })
    res.json(announcements)
  } catch (err) {
    next(err)
  }
})

// Create announcement (Manager)
router.post('/', auth(['manager']), async (req, res, next) => {
  try {
    const data = announcementSchema.parse(req.body)
    const announcement = await Announcement.create({
      ...data,
      createdBy: req.user.id,
      expiresAt: data.expiresAt ? new Date(data.expiresAt) : undefined,
    })
    res.status(201).json(announcement)
  } catch (err) {
    next(err)
  }
})

// Delete announcement (Manager)
router.delete('/:id', auth(['manager']), async (req, res, next) => {
  try {
    const announcement = await Announcement.findByIdAndDelete(req.params.id)
    if (!announcement) {
      return res.status(404).json({ message: 'Announcement not found' })
    }
    res.json({ message: 'Announcement deleted successfully' })
  } catch (err) {
    next(err)
  }
})

module.exports = router
