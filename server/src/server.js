const path = require('path')
const express = require('express')
const cors = require('cors')
const morgan = require('morgan')
const helmet = require('helmet')
const cookieParser = require('cookie-parser')
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') })

const { connectDB } = require('./config/db')
const healthRouter = require('./routes/health')
const authRouter = require('./routes/auth')
const menusRouter = require('./routes/menus')
const usersRouter = require('./routes/users')
const mealsRouter = require('./routes/meals')
const inventoryRouter = require('./routes/inventory')
const billsRouter = require('./routes/bills')
const feedbackRouter = require('./routes/feedback')
const announcementsRouter = require('./routes/announcements')
const aiRouter = require('./routes/ai')
const { notFound, errorHandler } = require('./middleware/errorHandler')

const PORT = process.env.PORT || 3000

const app = express()

// CORS configuration - must be before other middleware
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],

}))



app.use(morgan('dev'))
app.use(express.json())
app.use(cookieParser())

app.use('/health', healthRouter)
app.use('/auth', authRouter)
app.use('/menus', menusRouter)
app.use('/users', usersRouter)
app.use('/meals', mealsRouter)
app.use('/inventory', inventoryRouter)
app.use('/bills', billsRouter)
app.use('/feedback', feedbackRouter)
app.use('/announcements', announcementsRouter)
app.use('/ai', aiRouter)

app.use(notFound)
app.use(errorHandler)

const start = async () => {
  try {
    await connectDB(process.env.MONGODB_URI)
    const server = app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`)
    })

    // Increase timeouts for long-running AI requests
    server.timeout = 120000 // 2 minutes
    server.keepAliveTimeout = 120000
    server.headersTimeout = 121000
  } catch (err) {
    console.error('Failed to start server', err)
    process.exit(1)
  }
}

start()