const path = require('path')
require('dotenv').config({ path: path.resolve(__dirname, '../../../.env') })
const bcrypt = require('bcryptjs')
const mongoose = require('mongoose')
const { User } = require('../models/User')
const { connectDB } = require('../config/db')

const seedUsers = async () => {
  try {
    await connectDB(process.env.MONGODB_URI)

    // Clear existing users
    await User.deleteMany({})

    const password = await bcrypt.hash('password123', 10)

    const users = [
      { name: 'Manager User', email: 'manager@mess.com', passwordHash: password, role: 'manager', status: 'active' },
      { name: 'Student Rep', email: 'rep@mess.com', passwordHash: password, role: 'student_rep', status: 'active' },
      { name: 'Student User', email: 'student@mess.com', passwordHash: password, role: 'student', status: 'active' },
    ]

    await User.insertMany(users)

    console.log('✅ Seeded 3 users successfully!')
    console.log('Login credentials:')
    users.forEach(u => console.log(`  ${u.role}: ${u.email} / password123`))

    process.exit(0)
  } catch (err) {
    console.error('Failed to seed users:', err)
    process.exit(1)
  }
}

seedUsers()
