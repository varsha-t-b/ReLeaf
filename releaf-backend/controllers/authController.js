import bcrypt       from 'bcryptjs'
import asyncHandler from 'express-async-handler'
import jwt          from 'jsonwebtoken'
import crypto       from 'crypto'
import User         from '../models/User.js'

function generateToken(res, userId) {
  const token = jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' })
  res.cookie('jwt', token, {
    httpOnly: true,
    secure:   process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge:   7 * 24 * 60 * 60 * 1000,
  })
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body
  if (!name || !email || !password) { res.status(400); throw new Error('Please fill all fields') }
  if (await User.findOne({ email })) { res.status(400); throw new Error('Email already registered') }
  const hashedPassword = await bcrypt.hash(password, 10)
  const user = await User.create({ name, email, password: hashedPassword })
  generateToken(res, user._id)
  res.status(201).json({ _id: user._id, name: user.name, email: user.email, isAdmin: user.isAdmin })
})

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body
  if (!email || !password) { res.status(400); throw new Error('Please fill all fields') }
  const user = await User.findOne({ email })
  if (!user) { res.status(401); throw new Error('Invalid email or password') }
  const isMatch = await bcrypt.compare(password, user.password)
  if (!isMatch) { res.status(401); throw new Error('Invalid email or password') }
  generateToken(res, user._id)
  res.json({ _id: user._id, name: user.name, email: user.email, isAdmin: user.isAdmin })
})

export const logout = asyncHandler(async (req, res) => {
  res.cookie('jwt', '', { httpOnly: true, expires: new Date(0) })
  res.json({ message: 'Logged out successfully' })
})

export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('-password')
  res.json(user)
})

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
  if (!user) { res.status(404); throw new Error('User not found') }
  user.name  = req.body.name  || user.name
  user.email = req.body.email || user.email
  if (req.body.newPassword) {
    if (!req.body.currentPassword) { res.status(400); throw new Error('Current password is required') }
    const isMatch = await bcrypt.compare(req.body.currentPassword, user.password)
    if (!isMatch) { res.status(400); throw new Error('Current password is incorrect') }
    user.password = await bcrypt.hash(req.body.newPassword, 10)
  }
  await user.save()
  res.json({ _id: user._id, name: user.name, email: user.email, isAdmin: user.isAdmin })
})

// POST /api/auth/forgot-password
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body
  if (!email) { res.status(400); throw new Error('Email is required') }
  const user = await User.findOne({ email })
  if (!user) return res.json({ message: 'If that email exists, a reset link has been sent.' })
  const resetToken = crypto.randomBytes(20).toString('hex')
  user.resetPasswordToken   = crypto.createHash('sha256').update(resetToken).digest('hex')
  user.resetPasswordExpires = Date.now() + 15 * 60 * 1000
  await user.save()
  // Demo: return token directly. Production: send via email
  res.json({ message: 'Password reset token generated.', resetToken })
})

// POST /api/auth/reset-password
export const resetPassword = asyncHandler(async (req, res) => {
  const { token, newPassword } = req.body
  if (!token || !newPassword) { res.status(400); throw new Error('Token and new password required') }
  if (newPassword.length < 6) { res.status(400); throw new Error('Password must be 6+ characters') }
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex')
  const user = await User.findOne({ resetPasswordToken: hashedToken, resetPasswordExpires: { $gt: Date.now() } })
  if (!user) { res.status(400); throw new Error('Invalid or expired reset token') }
  user.password = await bcrypt.hash(newPassword, 10)
  user.resetPasswordToken   = undefined
  user.resetPasswordExpires = undefined
  await user.save()
  generateToken(res, user._id)
  res.json({ _id: user._id, name: user.name, email: user.email, isAdmin: user.isAdmin, message: 'Password reset successfully' })
})
