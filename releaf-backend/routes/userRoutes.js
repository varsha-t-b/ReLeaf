import express from 'express'
import User    from '../models/User.js'
import { protect, admin } from '../middleware/authMiddleware.js'
import asyncHandler from 'express-async-handler'

const router = express.Router()

// GET /api/users — admin only
router.get('/', protect, admin, asyncHandler(async (req, res) => {
  const users = await User.find({}).select('-password').sort({ createdAt: -1 })
  res.json(users)
}))

// PUT /api/users/:id/role — toggle admin
router.put('/:id/role', protect, admin, asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password')
  if (!user) { res.status(404); throw new Error('User not found') }
  user.isAdmin = !user.isAdmin
  await user.save()
  res.json(user)
}))

// DELETE /api/users/:id
router.delete('/:id', protect, admin, asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
  if (!user) { res.status(404); throw new Error('User not found') }
  if (user.isAdmin) { res.status(400); throw new Error("Cannot delete an admin user") }
  await user.deleteOne()
  res.json({ message: 'User deleted' })
}))

export default router
