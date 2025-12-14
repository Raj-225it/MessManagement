const router = require('express').Router()
const { z } = require('zod')
const { Feedback } = require('../models/Feedback')
const { auth } = require('../middleware/auth')

const feedbackSchema = z.object({
  category: z.enum(['food', 'hygiene', 'service', 'other']),
  message: z.string().min(5),
})

// List feedback
router.get('/', auth(), async (req, res, next) => {
  try {
    const feedbacks = await Feedback.find()
      .populate('studentId', 'name email')
      .sort({ createdAt: -1 })

    const formatted = feedbacks.map(f => ({
      _id: f._id,
      message: f.message,
      category: f.category,
      status: f.status,
      student: f.studentId,
      createdAt: f.createdAt
    }))

    res.json(formatted)
  } catch (err) {
    next(err)
  }
})

// Submit feedback
router.post('/', auth(), async (req, res, next) => {
  try {
    const data = feedbackSchema.parse(req.body)
    const feedback = await Feedback.create({
      ...data,
      studentId: req.user.id,
    })

    const populated = await Feedback.findById(feedback._id)
      .populate('studentId', 'name email')

    res.status(201).json({
      _id: populated._id,
      message: populated.message,
      category: populated.category,
      status: populated.status,
      student: populated.studentId,
      createdAt: populated.createdAt
    })
  } catch (err) {
    next(err)
  }
})

// Update status (Manager or Rep)
router.patch('/:id', auth(['manager', 'student_rep']), async (req, res, next) => {
  try {
    const { status, resolutionNote } = z.object({
      status: z.enum(['open', 'in-progress', 'resolved']).optional(),
      resolutionNote: z.string().optional(),
    }).parse(req.body)

    const feedback = await Feedback.findByIdAndUpdate(
      req.params.id,
      {
        ...(status && { status }),
        ...(resolutionNote && { resolutionNote }),
        ...(req.user.role === 'student_rep' ? { repId: req.user.id } : {})
      },
      { new: true }
    ).populate('studentId', 'name email')

    if (!feedback) return res.status(404).json({ message: 'Feedback not found' })

    res.json({
      _id: feedback._id,
      message: feedback.message,
      category: feedback.category,
      status: feedback.status,
      student: feedback.studentId,
      createdAt: feedback.createdAt
    })
  } catch (err) {
    next(err)
  }
})

module.exports = router
