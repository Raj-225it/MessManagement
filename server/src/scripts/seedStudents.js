const path = require('path')
require('dotenv').config({ path: path.resolve(__dirname, '../../../.env') })
const bcrypt = require('bcryptjs')
const mongoose = require('mongoose')
const { User } = require('../models/User')
const { connectDB } = require('../config/db')

// 165 Students from the hostel mess
const studentNames = [
  'Sudip Biswas',
  'Atanu Basak',
  'Saikat Bera',
  'Bishnudev Sardar',
  'Indrani Singha',
  'Gaurav Jindal',
  'Chirantan Ghosh',
  'Sourav Roy',
  'Soumya Sinha',
  'Arnab Singha Roy',
  'Rupayan Bhowmik',
  'Pritam Chakraborty',
  'Anuvab Giri',
  'Ankita Bera',
  'Suman Sarkar',
  'Subhadip Sardar',
  'Soumya Samanta',
  'Sauritra Baksi',
  'Suraj Banerjee',
  'Ankit Banerjee',
  'Rishav Mallick',
  'Bishnu Prasadar',
  'Anindya Das',
  'Rakesh Ansari',
  'Atish Kumar',
  'Suman Chakrabarty',
  'Subhajit Tudu',
  'Sk Amir Touque',
  'Hasan Jahir',
  'Asif Shaikh',
  'Shahil Afroz',
  'Nibras Alam',
  'Ranjit Dey',
  'Faizan Ali Khan',
  'Sohel Rana Sarkar',
  'Suman Bera',
  'Sudip Pal',
  'Abir Ganguly',
  'Ayan Roy',
  'Saptarshi Das',
  'Dhrubajit Ghosh',
  'Md Masud Korim',
  'Debayan Ghosh',
  'Rohan Kumar Shah',
  'Saikat Dutta',
  'Chayan Roy',
  'Sayan Sharma',
  'Sujal Munda',
  'Subir Chandra Besra',
  'Munirul Islam',
  'Riyad Abedin',
  'Md Bayzid',
  'Manchur Ali Mia',
  'Aneek Ramkar',
  'Rabi Chandra Rai',
  'Ayan Dolui',
  'Barunendra Ghosh',
  'Dristanta Gain',
  'Sohan Chowdhury',
  'Srinjay Mishra',
  'Zaid Mahmud',
  'Sampurna Sarkar',
  'Diptesh Karmakar',
  'Shounak Batabyal',
  'Soumya Poria',
  'Gourab Modak',
  'Jyotirmoy Ray',
  'Ashim Shit',
  'Swarup Das',
  'Ayush Pandey',
  'Debanju Barman',
  'Pallab Das',
  'Anirban Roy',
  'Rupinder Murmu',
  'Siddhant Saiba',
  'Jayanta Murmu',
  'Subhadip Bera',
  'Sk Momitul Haque',
  'Mehedi Hasan',
  'Amir Sohel Sardar',
  'Kaustav Das',
  'Kaustav De',
  'Shahil Thakur',
  'Sayan Ganguly',
  'Pritam Singh',
  'Suvajit Chakraborty',
  'Shubhadra Deb',
  'Sneha Singha',
  'Subhankar Matya',
  'Archan Bandyo',
  'Somnath Kuiti',
  'Purbayan Kumar Das',
  'Suchintan Roy',
  'Karunendu Sarkar',
  'Arijit Mitra',
  'Kaushik Saha',
  'Arpan Mandal',
  'Swastik Das',
  'Sitesh Kumar Saha',
  'Bikram Mandal',
  'Abhinav Sarkar',
  'Rakesh Barman',
  'Indrajeet Tang',
  'Soma Mondal',
  'Ramash Laskar',
  'Rahel Ahmed',
  'Sohid Ahmed',
  'Md Kamal Sk',
  'Siddhartha Patra',
  'Sayan De',
  'Ranajoy Ghoshal',
  'Subham Batbyal',
  'Souptik Das',
  'Sham Banerjee',
  'Arefa Bibi',
  'Rupam Hazra',
  'Deb Basu',
  'Syed Akram',
  'Omar Khan',
  'Debabrata Banerjee',
  'Rupam Banerjee',
  'Srijan Bhattacharya',
  'Satyajit Majumdar',
  'Apurva Shaw',
  'Preet Biswas',
  'Debasis Bag',
  'Rangan Das',
  'Rajdeep Halder',
  'Amit Kumar Biswas',
  'Tuhin Kanti Som',
  'Abhishek Mondal',
  'Laxman Saren',
  'Sujit Kumar Mardi',
  'Sk Sahid Akhtar',
  'Sk Alamin',
  'Sk Mustafa Ahmed',
  'Firoz Mallick',
  'Debasis Karmakar',
  'Ashik Dey',
  'Bappa Das',
  'Hriday Basak',
  'Subhasree Das',
  'Debasis Mandal',
  'Biswajit Patra',
  'Sankosh Roy',
  'Deba Bhattacharya',
  'Parag De',
  'Debayan Datta',
  'Omkar Nandi',
  'Achintya Chatterjee',
  'Rishav Das',
  'Pintu Mandal',
  'Prakash Garain',
  'Ankit Biswas',
  'Ritam Das',
  'Priyabrata Maji',
  'Sandip Bouri',
  'Pritam Hembrom',
  'Imran Hossain',
  'Hrittik Sk',
  'Sohel Rana Sardar',
  'Akash Debnath',
  'Krishanu Mandal',
  'Rakesh Das',
  'Mainak Mallick',
]

/**
 * Generate email from name
 * Converts "Sudip Biswas" -> "sudip.biswas@student.mess.com"
 */
const generateEmail = (name, index) => {
  const normalized = name
    .toLowerCase()
    .replace(/\s+/g, '.')
    .replace(/[^a-z.]/g, '')

  // Handle duplicates by adding number
  return `${normalized}.${index + 1}@student.mess.com`
}

/**
 * Seed all 165 students into the database
 */
const seedStudents = async () => {
  try {
    console.log('🌱 Starting student seeding process...')
    console.log(`📊 Total students to seed: ${studentNames.length}`)

    await connectDB(process.env.MONGODB_URI)
    console.log('✅ Connected to MongoDB')

    // Hash the default password
    const password = await bcrypt.hash('student123', 10)
    console.log('🔒 Password hashed successfully')

    // Check existing students
    const existingStudents = await User.countDocuments({ role: 'student' })
    console.log(`📋 Existing students in database: ${existingStudents}`)

    if (existingStudents > 0) {
      console.log('⚠️  Warning: Database already contains student records')
      console.log('   Run "npm run seed:clear" first to remove existing data')
      console.log('   Or continue to add these students alongside existing ones')
      // Proceeding with seeding anyway
    }

    // Create student user objects
    const students = studentNames.map((name, index) => ({
      name: name.trim(),
      email: generateEmail(name, index),
      passwordHash: password,
      role: 'student',
      status: 'active',
    }))

    console.log('\n📝 Sample student records:')
    students.slice(0, 3).forEach(s => {
      console.log(`   - ${s.name} (${s.email})`)
    })
    console.log('   ... and 162 more')

    // Insert in batches for better performance
    console.log('\n💾 Inserting students into database...')
    const BATCH_SIZE = 50
    let insertedCount = 0

    for (let i = 0; i < students.length; i += BATCH_SIZE) {
      const batch = students.slice(i, i + BATCH_SIZE)
      await User.insertMany(batch, { ordered: false })
      insertedCount += batch.length
      console.log(`   ✓ Inserted ${insertedCount}/${students.length} students`)
    }

    console.log('\n✅ Student seeding completed successfully!')
    console.log('\n📊 Summary:')
    console.log(`   Total students seeded: ${students.length}`)
    console.log(`   Default password: student123`)
    console.log(`   Email format: firstname.lastname.N@student.mess.com`)
    console.log('\n🔐 Login Example:')
    console.log(`   Email: ${students[0].email}`)
    console.log(`   Password: student123`)
    console.log('\n💡 Tip: Students can login with their email and change password later')

    // Verify insertion
    const totalStudents = await User.countDocuments({ role: 'student' })
    console.log(`\n✓ Verification: ${totalStudents} total students in database`)

    process.exit(0)
  } catch (err) {
    console.error('\n❌ Failed to seed students:', err.message)
    if (err.code === 11000) {
      console.error('   Error: Duplicate email detected. Some students may already exist.')
      console.error('   Run "npm run seed:clear" to remove existing data first.')
    }
    process.exit(1)
  }
}

// Run the seeder
seedStudents()
