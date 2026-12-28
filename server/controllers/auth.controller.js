import crypto from 'crypto'
import { promisify } from 'util'
import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import User from '../models/User.model.js'

const scryptAsync = promisify(crypto.scrypt)

const memoryUsersByEmail = new Map()
const memoryUsersById = new Map()

const isMongoConnected = () => mongoose.connection.readyState === 1

export const getJwtSecret = () => {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET environment variable must be configured in production')
  }
  return 'cv_builder_dev_fallback_secret_key'
}

const hashPassword = async password => {
  const salt = crypto.randomBytes(16).toString('hex')
  const derivedKey = await scryptAsync(password, salt, 64)
  return `${salt}:${derivedKey.toString('hex')}`
}

const verifyPassword = async (password, storedHash) => {
  const [salt, keyHex] = (storedHash || '').split(':')
  if (!salt || !keyHex) return false
  const keyBuffer = Buffer.from(keyHex, 'hex')
  const derivedKey = await scryptAsync(password, salt, 64)
  if (keyBuffer.length !== derivedKey.length) return false
  return crypto.timingSafeEqual(keyBuffer, derivedKey)
}

const hashResetCode = code =>
  crypto.createHash('sha256').update(String(code)).digest('hex')

const signUserToken = user => {
  const uid = (user._id || user.uid).toString()
  return jwt.sign(
    {
      uid,
      email: user.email,
      name: user.name,
    },
    getJwtSecret(),
    { expiresIn: '7d' }
  )
}

const formatUserResponse = user => ({
  uid: (user._id || user.uid).toString(),
  name: user.name,
  email: user.email,
})

// POST /api/auth/register
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body

    if (!name || !name.trim() || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required.',
      })
    }

    const trimmedName = name.trim()
    if (trimmedName.length < 2 || trimmedName.length > 80) {
      return res.status(400).json({
        success: false,
        message: 'Name must be between 2 and 80 characters.',
      })
    }

    const normalizedEmail = email.trim().toLowerCase()
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address.',
      })
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      })
    }

    const hashedPassword = await hashPassword(password)

    if (isMongoConnected()) {
      const existing = await User.findOne({ email: normalizedEmail })
      if (existing) {
        return res.status(409).json({
          success: false,
          message: 'An account with this email already exists. Please sign in.',
        })
      }

      const newUser = await User.create({
        name: trimmedName,
        email: normalizedEmail,
        password: hashedPassword,
      })

      const token = signUserToken(newUser)
      return res.status(201).json({
        success: true,
        token,
        user: formatUserResponse(newUser),
      })
    }

    if (memoryUsersByEmail.has(normalizedEmail)) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists. Please sign in.',
      })
    }

    const uid = 'usr_' + Date.now().toString(36) + crypto.randomBytes(3).toString('hex')
    const memUser = {
      _id: uid,
      name: trimmedName,
      email: normalizedEmail,
      password: hashedPassword,
    }
    memoryUsersByEmail.set(normalizedEmail, memUser)
    memoryUsersById.set(uid, memUser)

    const token = signUserToken(memUser)
    return res.status(201).json({
      success: true,
      token,
      user: formatUserResponse(memUser),
    })
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      })
    }
    return res.status(500).json({
      success: false,
      message: error.message || 'Registration failed.',
    })
  }
}

// POST /api/auth/login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      })
    }

    const normalizedEmail = email.trim().toLowerCase()
    const user = isMongoConnected()
      ? await User.findOne({ email: normalizedEmail }).select('+password')
      : memoryUsersByEmail.get(normalizedEmail)

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      })
    }

    const isMatch = await verifyPassword(password, user.password)
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      })
    }

    const token = signUserToken(user)
    return res.json({
      success: true,
      token,
      user: formatUserResponse(user),
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Login failed.',
    })
  }
}

// POST /api/auth/forgot-password
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body
    if (!email || !email.trim()) {
      return res.status(400).json({ success: false, message: 'Email is required.' })
    }

    const normalizedEmail = email.trim().toLowerCase()
    const code = String(crypto.randomInt(100000, 999999))
    const codeHash = hashResetCode(code)
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000)

    if (isMongoConnected()) {
      const user = await User.findOne({ email: normalizedEmail })
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'No account found with that email address.',
        })
      }
      user.resetCodeHash = codeHash
      user.resetCodeExpires = expiresAt
      await user.save()
    } else {
      const memUser = memoryUsersByEmail.get(normalizedEmail)
      if (!memUser) {
        return res.status(404).json({
          success: false,
          message: 'No account found with that email address.',
        })
      }
      memUser.resetCodeHash = codeHash
      memUser.resetCodeExpires = expiresAt
    }

    // In local dev without SMTP configured, include devResetCode so user can test recovery immediately
    const isProd = process.env.NODE_ENV === 'production'
    return res.json({
      success: true,
      message: 'A 6-digit password reset code has been generated (valid for 15 minutes).',
      ...(!isProd ? { devResetCode: code } : {}),
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to initiate password reset.',
    })
  }
}

// POST /api/auth/reset-password
export const resetPassword = async (req, res) => {
  try {
    const { email, code, newPassword } = req.body
    if (!email || !code || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Email, recovery code, and new password are required.',
      })
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long.',
      })
    }

    const normalizedEmail = email.trim().toLowerCase()
    const codeHash = hashResetCode(code.trim())
    const newPasswordHash = await hashPassword(newPassword)

    if (isMongoConnected()) {
      const user = await User.findOne({ email: normalizedEmail }).select(
        '+resetCodeHash +resetCodeExpires'
      )
      if (
        !user ||
        !user.resetCodeHash ||
        user.resetCodeHash !== codeHash ||
        !user.resetCodeExpires ||
        user.resetCodeExpires < new Date()
      ) {
        return res.status(400).json({
          success: false,
          message: 'Invalid or expired reset code.',
        })
      }

      user.password = newPasswordHash
      user.resetCodeHash = undefined
      user.resetCodeExpires = undefined
      await user.save()

      const token = signUserToken(user)
      return res.json({
        success: true,
        message: 'Password updated successfully!',
        token,
        user: formatUserResponse(user),
      })
    }

    const memUser = memoryUsersByEmail.get(normalizedEmail)
    if (
      !memUser ||
      memUser.resetCodeHash !== codeHash ||
      !memUser.resetCodeExpires ||
      memUser.resetCodeExpires < new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset code.',
      })
    }

    memUser.password = newPasswordHash
    memUser.resetCodeHash = undefined
    memUser.resetCodeExpires = undefined
    const token = signUserToken(memUser)
    return res.json({
      success: true,
      message: 'Password updated successfully!',
      token,
      user: formatUserResponse(memUser),
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Password reset failed.',
    })
  }
}

// GET /api/auth/me
export const getMe = async (req, res) => {
  try {
    const { uid } = req.user

    if (isMongoConnected()) {
      const user = await User.findById(uid)
      if (!user) {
        return res.status(401).json({ success: false, message: 'User not found' })
      }
      return res.json({ success: true, user: formatUserResponse(user) })
    }

    const memUser = memoryUsersById.get(uid)
    if (!memUser) {
      return res.status(401).json({ success: false, message: 'User not found' })
    }
    return res.json({ success: true, user: formatUserResponse(memUser) })
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid session' })
  }
}
