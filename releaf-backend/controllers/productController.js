import asyncHandler from 'express-async-handler'
import Product from '../models/Product.js'

// GET /api/products
export const getProducts = asyncHandler(async (req, res) => {
  const { search, category, minPrice, maxPrice, sort } = req.query
  let query = {}

  if (search)   query.name = { $regex: search, $options: 'i' }
  if (category && category !== 'All') query.categories = category
  if (minPrice || maxPrice) {
    query.price = {}
    if (minPrice) query.price.$gte = +minPrice
    if (maxPrice) query.price.$lte = +maxPrice
  }

  let sortOption = {}
  if (sort === 'price-low')  sortOption = { price:  1 }
  if (sort === 'price-high') sortOption = { price: -1 }
  if (sort === 'rating')     sortOption = { rating: -1 }
  if (sort === 'name')       sortOption = { name:    1 }

  const products = await Product.find(query).sort(sortOption)
  res.json(products)
})

// GET /api/products/:id
export const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id)
  if (!product) { res.status(404); throw new Error('Product not found') }
  res.json(product)
})

// POST /api/products (admin)
export const createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create(req.body)
  res.status(201).json(product)
})

// PUT /api/products/:id (admin)
export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true })
  if (!product) { res.status(404); throw new Error('Product not found') }
  res.json(product)
})

// DELETE /api/products/:id (admin)
export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id)
  if (!product) { res.status(404); throw new Error('Product not found') }
  res.json({ message: 'Product deleted' })
})

// POST /api/products/:id/reviews
export const addReview = asyncHandler(async (req, res) => {
  const { name, rating, text } = req.body
  const product = await Product.findById(req.params.id)
  if (!product) { res.status(404); throw new Error('Product not found') }

  product.reviews.push({ user: req.user._id, name, rating: +rating, text })
  const total = product.reviews.reduce((a, r) => a + r.rating, 0)
  product.rating = total / product.reviews.length
  await product.save()
  res.status(201).json({ message: 'Review added' })
})