import express from 'express'
import {
  register,
  login,
  forgotPassword,
  resetPassword,
  getMe,
} from '../controllers/auth.controller.js'
import verifyToken from '../middleware/auth.middleware.js'

const router = express.Router()

// Lightweight sliding-window rate limiter for auth endpoints (30 reqs / 15 min per IP)
const authRateMap = new Map()
const authRateLimiter = (req, res, next) => {
  const key = req.ip || req.socket?.remoteAddress || 'unknown'
  const now = Date.now()
  const windowMs = 15 * 60 * 1000
  const maxRequests = 30

  const timestamps = (authRateMap.get(key) || []).filter(ts => now - ts < windowMs)
  if (timestamps.length >= maxRequests) {
    return res.status(429).json({
      success: false,
      message: 'Too many authentication attempts. Please try again in a few minutes.',
    })
  }
  timestamps.push(now)
  authRateMap.set(key, timestamps)
  next()
}

router.post('/register', authRateLimiter, register)
router.post('/login', authRateLimiter, login)
router.post('/forgot-password', authRateLimiter, forgotPassword)
router.post('/reset-password', authRateLimiter, resetPassword)
router.get('/me', verifyToken, getMe)

export default router
