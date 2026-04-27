import mongoose from 'mongoose'

const reviewSchema = new mongoose.Schema({
  user:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  name:   { type: String, required: true },
  rating: { type: Number, required: true },
  text:   { type: String, required: true },
}, { timestamps: true })

const productSchema = new mongoose.Schema({
  name:        { type: String,   required: true },
  description: { type: String,   required: true },
  price:       { type: Number,   required: true },
  image:       { type: String,   required: true },
  categories:  { type: [String], required: true },
  rating:      { type: Number,   default: 0 },
  stock:       { type: Number,   default: 100 },
  reviews:     [reviewSchema],
}, { timestamps: true })

const Product = mongoose.model('Product', productSchema)
export default Product