const router = require('express').Router()
const { z } = require('zod')
const { Bill } = require('../models/Bill')
const { Student } = require('../models/Student')
const { User } = require('../models/User')
const { auth } = require('../middleware/auth')
const { upload } = require('../config/cloudinary')

// Get bills (Student sees own, Manager/Rep sees all)
router.get('/', auth(), async (req, res, next) => {
  try {
    const query = {}
    // Students only see their own bills
    // Managers and Student Reps see all bills (for verification)
    if (req.user.role === 'student') {
      query.studentId = req.user.id
    } else if (req.query.studentId) {
      query.studentId = req.query.studentId
    }

    const bills = await Bill.find(query)
      .populate('studentId', 'name email')
      .populate('payments.submittedBy', 'name email')
      .populate('payments.verifiedBy', 'name email')
      .sort({ createdAt: -1 })

    // Format response with student info
    const formattedBills = bills.map(bill => ({
      _id: bill._id,
      student: bill.studentId,
      month: bill.month,
      lineItems: bill.lineItems,
      total: bill.total,
      status: bill.status,
      payments: bill.payments,
      createdAt: bill.createdAt
    }))

    res.json(formattedBills)
  } catch (err) {
    next(err)
  }
})

// Generate bill (Manager) - Simplified for single student
const billSchema = z.object({
  studentId: z.string(),
  month: z.string(),
  total: z.number().positive().optional(),
  lineItems: z.array(z.object({ label: z.string(), amount: z.number() })).optional(),
})

router.post('/', auth(['manager']), async (req, res, next) => {
  try {
    const data = billSchema.parse(req.body)

    // Calculate total from lineItems if provided, otherwise use total
    let total = data.total || 0
    let lineItems = data.lineItems || []

    if (data.lineItems && data.lineItems.length > 0) {
      total = data.lineItems.reduce((sum, item) => sum + item.amount, 0)
    } else if (data.total) {
      // If only total provided, create a single line item
      lineItems = [{ label: 'Monthly Mess Fee', amount: data.total }]
    }

    const bill = await Bill.create({
      studentId: data.studentId,
      month: data.month,
      lineItems,
      total,
      status: 'pending',
    })

    const populated = await Bill.findById(bill._id).populate('studentId', 'name email')

    res.status(201).json({
      _id: populated._id,
      student: populated.studentId,
      month: populated.month,
      lineItems: populated.lineItems,
      total: populated.total,
      status: populated.status,
      payments: populated.payments,
      createdAt: populated.createdAt
    })
  } catch (err) {
    next(err)
  }
})

// Record payment
router.post('/:id/payment', auth(['manager', 'student']), async (req, res, next) => {
  try {
    const { amount, method } = z.object({
      amount: z.number().positive(),
      method: z.string()
    }).parse(req.body)

    const bill = await Bill.findById(req.params.id)
    if (!bill) return res.status(404).json({ message: 'Bill not found' })

    // If student, verify ownership
    if (req.user.role === 'student') {
      if (bill.studentId.toString() !== req.user.id) {
        return res.status(403).json({ message: 'Forbidden' })
      }
    }

    // Manager can directly mark as verified
    const payment = {
      amount,
      method,
      date: new Date(),
      status: req.user.role === 'manager' ? 'verified' : 'verified',
      verifiedBy: req.user.role === 'manager' ? req.user.id : null,
      verifiedAt: req.user.role === 'manager' ? new Date() : null,
    }

    bill.payments.push(payment)
    const totalPaid = bill.payments.filter(p => p.status === 'verified').reduce((sum, p) => sum + p.amount, 0)

    if (totalPaid >= bill.total) {
      bill.status = 'paid'
    } else if (totalPaid > 0) {
      bill.status = 'partial'
    }

    await bill.save()

    const populated = await Bill.findById(bill._id)
      .populate('studentId', 'name email')
      .populate('payments.submittedBy', 'name email')
      .populate('payments.verifiedBy', 'name email')

    res.json({
      _id: populated._id,
      student: populated.studentId,
      month: populated.month,
      lineItems: populated.lineItems,
      total: populated.total,
      status: populated.status,
      payments: populated.payments,
      createdAt: populated.createdAt
    })
  } catch (err) {
    next(err)
  }
})

// Submit payment with screenshot (Student and Student Rep)
router.post('/:id/submit-payment', auth(['student', 'student_rep']), upload.single('screenshot'), async (req, res, next) => {
  try {
    const { amount, method, transactionId } = req.body

    if (!amount || !method || !transactionId) {
      return res.status(400).json({ message: 'Amount, method, and transaction ID are required' })
    }

    if (!req.file) {
      return res.status(400).json({ message: 'Payment screenshot is required' })
    }

    const bill = await Bill.findById(req.params.id)
    if (!bill) return res.status(404).json({ message: 'Bill not found' })

    // Verify ownership - user can only submit for their own bills
    if (bill.studentId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'You can only submit payment for your own bills' })
    }

    // Create payment entry with pending verification
    const payment = {
      amount: parseFloat(amount),
      method,
      transactionId,
      screenshot: req.file.path, // Cloudinary URL
      submittedBy: req.user.id,
      date: new Date(),
      status: 'pending',
    }

    bill.payments.push(payment)

    // Update bill status to submitted if it was pending
    if (bill.status === 'pending') {
      bill.status = 'submitted'
    }

    await bill.save()

    const populated = await Bill.findById(bill._id)
      .populate('studentId', 'name email')
      .populate('payments.submittedBy', 'name email')
      .populate('payments.verifiedBy', 'name email')

    res.json({
      _id: populated._id,
      student: populated.studentId,
      month: populated.month,
      lineItems: populated.lineItems,
      total: populated.total,
      status: populated.status,
      payments: populated.payments,
      createdAt: populated.createdAt
    })
  } catch (err) {
    next(err)
  }
})

// Verify payment (Manager/Student Rep)
router.patch('/:billId/payment/:paymentId/verify', auth(['manager', 'student_rep']), async (req, res, next) => {
  try {
    const bill = await Bill.findById(req.params.billId)
    if (!bill) return res.status(404).json({ message: 'Bill not found' })

    const payment = bill.payments.id(req.params.paymentId)
    if (!payment) return res.status(404).json({ message: 'Payment not found' })

    if (payment.status === 'verified') {
      return res.status(400).json({ message: 'Payment already verified' })
    }

    payment.status = 'verified'
    payment.verifiedBy = req.user.id
    payment.verifiedAt = new Date()

    // Update bill status
    const totalPaid = bill.payments.filter(p => p.status === 'verified').reduce((sum, p) => sum + p.amount, 0)

    if (totalPaid >= bill.total) {
      bill.status = 'paid'
    } else if (totalPaid > 0) {
      bill.status = 'partial'
    }

    await bill.save()

    const populated = await Bill.findById(bill._id)
      .populate('studentId', 'name email')
      .populate('payments.submittedBy', 'name email')
      .populate('payments.verifiedBy', 'name email')

    res.json({
      _id: populated._id,
      student: populated.studentId,
      month: populated.month,
      lineItems: populated.lineItems,
      total: populated.total,
      status: populated.status,
      payments: populated.payments,
      createdAt: populated.createdAt
    })
  } catch (err) {
    next(err)
  }
})

// Reject payment (Manager/Student Rep)
router.patch('/:billId/payment/:paymentId/reject', auth(['manager', 'student_rep']), async (req, res, next) => {
  try {
    const { reason } = z.object({ reason: z.string().min(1) }).parse(req.body)

    const bill = await Bill.findById(req.params.billId)
    if (!bill) return res.status(404).json({ message: 'Bill not found' })

    const payment = bill.payments.id(req.params.paymentId)
    if (!payment) return res.status(404).json({ message: 'Payment not found' })

    if (payment.status === 'verified') {
      return res.status(400).json({ message: 'Cannot reject verified payment' })
    }

    payment.status = 'rejected'
    payment.verifiedBy = req.user.id
    payment.verifiedAt = new Date()
    payment.rejectionReason = reason

    // Update bill status back to pending if all payments are rejected
    const hasValidPayments = bill.payments.some(p => p.status === 'verified' || p.status === 'pending')
    if (!hasValidPayments) {
      bill.status = 'pending'
    }

    await bill.save()

    const populated = await Bill.findById(bill._id)
      .populate('studentId', 'name email')
      .populate('payments.submittedBy', 'name email')
      .populate('payments.verifiedBy', 'name email')

    res.json({
      _id: populated._id,
      student: populated.studentId,
      month: populated.month,
      lineItems: populated.lineItems,
      total: populated.total,
      status: populated.status,
      payments: populated.payments,
      createdAt: populated.createdAt
    })
  } catch (err) {
    next(err)
  }
})

module.exports = router
