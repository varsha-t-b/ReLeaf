import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import asyncHandler from 'express-async-handler'

// Protect routes — user must be logged in
export const protect = asyncHandler(async (req, res, next) => {
  let token = req.cookies.jwt

  if (!token) {
    res.status(401)
    throw new Error('Not authorized — no token')
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.user = await User.findById(decoded.userId).select('-password')
    next()
  } catch {
    res.status(401)
    throw new Error('Not authorized — invalid token')
  }
})

// Admin only
export const admin = (req, res, next) => {
  if (req.user && req.user.isAdmin) {
    next()
  } else {
    res.status(403)
    throw new Error('Not authorized as admin')
  }
}