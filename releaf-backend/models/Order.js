import mongoose from 'mongoose'

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{
    product:  { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    name:     String,
    image:    String,
    price:    Number,
    quantity: Number,
  }],
  shippingAddress: {
    firstName: String,
    lastName:  String,
    address:   String,
    city:      String,
    pin:       String,
    phone:     String,
  },
  paymentMethod:  { type: String, default: 'cod' },
  totalPrice:     { type: Number, required: true },
  shippingPrice:  { type: Number, default: 0 },
  isPaid:         { type: Boolean, default: false },
  isDelivered:    { type: Boolean, default: false },
  status: {
    type: String,
    enum: ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'],
    default: 'Pending'
  },
}, { timestamps: true })

const Order = mongoose.model('Order', orderSchema)
export default Order