import jwt from 'jsonwebtoken'
import { getJwtSecret } from '../controllers/auth.controller.js'

/**
 * Verifies MongoDB/JWT Bearer tokens signed by the server.
 */
const verifyToken = async (req, res, next) => {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Unauthorized: Token missing' })
  }

  const token = authHeader.split('Bearer ')[1]?.trim()

  if (!token || token === 'null' || token === 'undefined') {
    return res.status(401).json({ success: false, message: 'Unauthorized: Invalid token' })
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret())

    if (!decoded?.uid) {
      return res.status(401).json({ success: false, message: 'Unauthorized: Invalid token payload' })
    }

    req.user = {
      uid: decoded.uid,
      email: decoded.email || '',
      name: decoded.name || 'User',
    }

    next()
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: err.name === 'TokenExpiredError' ? 'Session expired. Please sign in again.' : 'Unauthorized: Invalid token',
    })
  }
}

export default verifyToken
