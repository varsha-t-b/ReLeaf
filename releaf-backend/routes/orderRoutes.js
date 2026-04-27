import express from 'express'
import {
  createOrder, getMyOrders, getAllOrders, updateOrderStatus, getOrderById
} from '../controllers/orderController.js'
import { protect, admin } from '../middleware/authMiddleware.js'

const router = express.Router()

router.post('/',           protect, createOrder)
router.get('/myorders',    protect, getMyOrders)
router.get('/',            protect, admin, getAllOrders)
router.put('/:id/status',  protect, admin, updateOrderStatus)
router.get('/:id',         protect, getOrderById)

export default router

















