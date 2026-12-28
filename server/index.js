import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import connectDB from './config/db.js'
import authRoutes from './routes/auth.routes.js'
import cvRoutes from './routes/cv.routes.js'

const app = express()
const PORT = process.env.PORT || 5000

const envOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map(o => o.trim())
  .filter(Boolean)

const allowedOrigins = new Set(
  [
    ...envOrigins,
    'https://cv-builder-nu-bice.vercel.app',
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:5175',
  ]
    .filter(Boolean)
    .map(origin => origin.replace(/\/$/, ''))
)

// Security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  next()
})

// CORS & JSON parser
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true)
      const normalized = origin.replace(/\/$/, '')
      if (
        allowedOrigins.has(normalized) ||
        /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(normalized)
      ) {
        return callback(null, true)
      }
      return callback(new Error('Not allowed by CORS'))
    },
    credentials: true,
  })
)
app.use(express.json({ limit: '2mb' }))

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/cvs', cvRoutes)

// Health check
app.get('/', (req, res) => {
  res.json({ message: '✅ CV Builder Server is running!' })
})

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' })
})

// Connect to MongoDB and start server
connectDB().finally(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`)
  })
})
