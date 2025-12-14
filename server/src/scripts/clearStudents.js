const path = require('path')
require('dotenv').config({ path: path.resolve(__dirname, '../../../.env') })
const mongoose = require('mongoose')
const { User } = require('../models/User')
const { connectDB } = require('../config/db')

/**
 * Clear all student records from the database
 * Keeps managers, tenders, and student reps intact
 */
const clearStudents = async () => {
  try {
    console.log('🗑️  Starting student data cleanup...')

    await connectDB(process.env.MONGODB_URI)
    console.log('✅ Connected to MongoDB')

    const studentCount = await User.countDocuments({ role: 'student' })
    console.log(`📊 Found ${studentCount} student records`)

    if (studentCount === 0) {
      console.log('ℹ️  No students to delete')
      process.exit(0)
    }

    const result = await User.deleteMany({ role: 'student' })
    console.log(`✅ Deleted ${result.deletedCount} student records`)

    // Verify deletion
    const remaining = await User.countDocuments({ role: 'student' })
    console.log(`✓ Verification: ${remaining} students remaining (should be 0)`)

    const otherUsers = await User.countDocuments({ role: { $ne: 'student' } })
    console.log(`✓ Other users preserved: ${otherUsers}`)

    process.exit(0)
  } catch (err) {
    console.error('❌ Failed to clear students:', err.message)
    process.exit(1)
  }
}

clearStudents()
