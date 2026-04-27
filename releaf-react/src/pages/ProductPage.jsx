import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import api from '../utils/api'
import Navbar from '../components/Navbar'
import { addToCart } from '../redux/cartSlice'
import { toggleWishlist } from '../redux/wishlistSlice'

function renderStars(n, interactive=false, onSet=null) {
  return [1,2,3,4,5].map(i => (
    <span key={i} onClick={() => interactive && onSet(i)}
      style={{ fontSize:20, color: i <= Math.round(n) ? '#f5a623' : '#ccc', cursor: interactive ? 'pointer' : 'default' }}>★</span>
  ))
}

export default function ProductPage() {
  const { id } = useParams()
  const dispatch   = useDispatch()
  const navigate   = useNavigate()
  const cartItems  = useSelector(s => s.cart.items)
  const wishlist   = useSelector(s => s.wishlist.items)
  const user       = useSelector(s => s.user.currentUser)

  const [product, setProduct]   = useState(null)
  const [loading, setLoading]   = useState(true)
  const [qty, setQty]           = useState(1)
  const [activeTab, setActiveTab] = useState('description')

  // review form
  const [reviewRating,  setReviewRating]  = useState(5)
  const [reviewText,    setReviewText]    = useState('')
  const [reviewLoading, setReviewLoading] = useState(false)

  const inWish  = wishlist.some(w => w.id === id || w._id === id)
  const inCart  = cartItems.find(i => i.id === id || i._id === id)

  useEffect(() => {
    setLoading(true)
    api.get(`/products/${id}`)
      .then(r => { setProduct(r.data); setLoading(false) })
      .catch(() => { setLoading(false) })
  }, [id])

  function handleAddToCart() {
    const cartProduct = {
      id:    product._id,
      name:  product.name,
      price: product.price,
      image: product.image,
    }
    for (let i = 0; i < qty; i++) dispatch(addToCart(cartProduct))
    toast.success(`${product.name} added to cart 🛒`)
  }

  function handleWishlist() {
    dispatch(toggleWishlist({ id: product._id, ...product }))
    toast(inWish ? 'Removed from wishlist' : `${product.name} added to wishlist ❤️`, { icon: inWish ? 'ℹ️' : '❤️' })
  }

  async function handleReview(e) {
    e.preventDefault()
    if (!user) { toast.error('Please login to leave a review'); return }
    if (!reviewText.trim()) { toast.error('Review text is required'); return }
    setReviewLoading(true)
    try {
      await api.post(`/products/${id}/reviews`, { name: user.name, rating: reviewRating, text: reviewText })
      toast.success('Review submitted! 🌟')
      setReviewText('')
      setReviewRating(5)
      const r = await api.get(`/products/${id}`)
      setProduct(r.data)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review')
    }
    setReviewLoading(false)
  }

  if (loading) return (
    <div style={{ fontFamily:'DM Sans,sans-serif', minHeight:'100vh', background:'#fafdf9' }}>
      <Navbar />
      <div style={{ display:'flex', justifyContent:'center', alignItems:'center', height:'60vh' }}>
        <div style={{ textAlign:'center' }}>
          <div style={{ fontSize:48, marginBottom:16 }}>🌿</div>
          <p style={{ color:'#4a7a5a' }}>Loading product...</p>
        </div>
      </div>
    </div>
  )

  if (!product) return (
    <div style={{ fontFamily:'DM Sans,sans-serif', minHeight:'100vh', background:'#fafdf9' }}>
      <Navbar />
      <div style={{ display:'flex', justifyContent:'center', alignItems:'center', height:'60vh', flexDirection:'column', gap:16 }}>
        <div style={{ fontSize:48 }}>🌱</div>
        <h2 style={{ color:'#0a4a2f', fontFamily:'Playfair Display,serif' }}>Product Not Found</h2>
        <Link to="/shop" style={{ color:'#14784a', fontWeight:600 }}>← Back to Shop</Link>
      </div>
    </div>
  )

  return (
    <div style={{ fontFamily:'DM Sans,sans-serif', minHeight:'100vh', background:'#fafdf9' }}>
      <Navbar />

      {/* Breadcrumb */}
      <div style={{ background:'white', borderBottom:'1px solid #eef4f0', padding:'12px 40px' }}>
        <div style={{ maxWidth:1200, margin:'0 auto', display:'flex', gap:8, fontSize:13, color:'#777' }}>
          <Link to="/" style={{ color:'#14784a', textDecoration:'none' }}>Home</Link>
          <span>/</span>
          <Link to="/shop" style={{ color:'#14784a', textDecoration:'none' }}>Shop</Link>
          <span>/</span>
          <span>{product.name}</span>
        </div>
      </div>

      {/* Main product area */}
      <div style={{ maxWidth:1200, margin:'0 auto', padding:'48px 40px' }}>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:64, alignItems:'start' }}>

          {/* Image */}
          <div style={{ borderRadius:24, overflow:'hidden', background:'#f5faf7', boxShadow:'0 4px 32px rgba(0,0,0,0.08)', aspectRatio:'1/1' }}>
            <img src={product.image} alt={product.name} style={{ width:'100%', height:'100%', objectFit:'cover' }} />
          </div>

          {/* Details */}
          <div>
            <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:12 }}>
              {(product.categories || []).map(cat => (
                <span key={cat} style={{ background:'#e8f5ee', color:'#14784a', padding:'4px 12px', borderRadius:20, fontSize:12, fontWeight:600 }}>{cat}</span>
              ))}
            </div>

            <h1 style={{ fontFamily:'Playfair Display,serif', fontSize:'clamp(24px,3vw,36px)', color:'#0a4a2f', fontWeight:700, lineHeight:1.2, margin:'0 0 16px' }}>
              {product.name}
            </h1>

            <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:20 }}>
              <div style={{ display:'flex' }}>{renderStars(product.rating)}</div>
              <span style={{ color:'#4a7a5a', fontSize:14 }}>({product.reviews?.length || 0} reviews)</span>
            </div>

            <div style={{ fontSize:36, fontWeight:800, color:'#0a4a2f', marginBottom:24, fontFamily:'Playfair Display,serif' }}>
              ₹{product.price}
            </div>

            <p style={{ color:'#4a7a5a', lineHeight:1.8, fontSize:15, marginBottom:28 }}>
              {product.description}
            </p>

            {/* Stock */}
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:28, padding:'12px 16px', background: product.stock > 0 ? '#e8f5ee' : '#fef3f3', borderRadius:10 }}>
              <span style={{ fontSize:16 }}>{product.stock > 0 ? '✅' : '❌'}</span>
              <span style={{ color: product.stock > 0 ? '#14784a' : '#e74c3c', fontWeight:600, fontSize:14 }}>
                {product.stock > 0 ? `In Stock (${product.stock} available)` : 'Out of Stock'}
              </span>
            </div>

            {/* Qty + Actions */}
            {product.stock > 0 && (
              <div style={{ display:'flex', gap:12, alignItems:'center', marginBottom:16, flexWrap:'wrap' }}>
                <div style={{ display:'flex', alignItems:'center', border:'1.5px solid #d0e8db', borderRadius:10, overflow:'hidden' }}>
                  <button onClick={() => setQty(q => Math.max(1, q-1))} style={{ width:40, height:48, background:'#f5faf7', border:'none', cursor:'pointer', fontSize:18, color:'#0a4a2f', fontWeight:700 }}>−</button>
                  <span style={{ width:44, textAlign:'center', fontWeight:700, color:'#0a4a2f', fontSize:16 }}>{qty}</span>
                  <button onClick={() => setQty(q => Math.min(product.stock, q+1))} style={{ width:40, height:48, background:'#f5faf7', border:'none', cursor:'pointer', fontSize:18, color:'#0a4a2f', fontWeight:700 }}>+</button>
                </div>
                <button onClick={handleAddToCart} style={{
                  flex:1, minWidth:160, background:'#0a4a2f', color:'white', border:'none',
                  padding:'14px 28px', borderRadius:12, fontWeight:700, fontSize:15,
                  cursor:'pointer', fontFamily:'DM Sans,sans-serif',
                }}>
                  🛒 Add to Cart
                </button>
                <button onClick={handleWishlist} style={{
                  width:48, height:48, borderRadius:12, border:'1.5px solid #d0e8db',
                  background: inWish ? '#fef0f0' : 'white', cursor:'pointer', fontSize:20,
                }}>
                  {inWish ? '❤️' : '🤍'}
                </button>
              </div>
            )}

            <button onClick={() => { handleAddToCart(); navigate('/cart') }} disabled={product.stock === 0}
              style={{ width:'100%', background: product.stock === 0 ? '#ccc' : 'linear-gradient(135deg,#1a9a5c,#14784a)', color:'white', border:'none', padding:'15px', borderRadius:12, fontWeight:700, fontSize:16, cursor: product.stock === 0 ? 'not-allowed':'pointer', fontFamily:'DM Sans,sans-serif', marginBottom:20 }}>
              ⚡ Buy Now
            </button>

            {/* Trust badges */}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
              {[['🌿','Eco Certified'],['♻️','Plastic-Free'],['🚚','Free Shipping ₹999+'],['↩️','Easy Returns']].map(([icon, text]) => (
                <div key={text} style={{ display:'flex', gap:8, alignItems:'center', padding:'8px 12px', background:'#f5faf7', borderRadius:8, fontSize:12, color:'#4a7a5a', fontWeight:500 }}>
                  <span>{icon}</span><span>{text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ marginTop:72 }}>
          <div style={{ display:'flex', gap:0, borderBottom:'2px solid #e8f0eb', marginBottom:40 }}>
            {[['description','Description'],['reviews',`Reviews (${product.reviews?.length||0})`]].map(([key, label]) => (
              <button key={key} onClick={() => setActiveTab(key)} style={{
                padding:'12px 32px', background:'none', border:'none', cursor:'pointer',
                fontFamily:'DM Sans,sans-serif', fontWeight:600, fontSize:15,
                color: activeTab === key ? '#0a4a2f' : '#888',
                borderBottom: activeTab === key ? '2px solid #0a4a2f' : '2px solid transparent',
                marginBottom:-2, transition:'0.2s',
              }}>
                {label}
              </button>
            ))}
          </div>

          {activeTab === 'description' && (
            <div style={{ maxWidth:760 }}>
              <p style={{ color:'#4a7a5a', lineHeight:1.9, fontSize:15 }}>{product.description}</p>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))', gap:16, marginTop:32 }}>
                {[['🌿','Natural Material','Made from sustainable, earth-friendly sources'],['♻️','Recyclable Packaging','Compostable or recyclable packaging used'],['🌍','Eco-Certified','Verified by environmental standards'],['💚','Vegan Friendly','No animal products or testing']].map(([icon,title,desc]) => (
                  <div key={title} style={{ background:'#f5faf7', borderRadius:12, padding:'20px 16px', border:'1px solid #e0ede6' }}>
                    <div style={{ fontSize:28, marginBottom:8 }}>{icon}</div>
                    <div style={{ fontWeight:700, color:'#0a4a2f', fontSize:13, marginBottom:4 }}>{title}</div>
                    <div style={{ color:'#6a8a76', fontSize:12, lineHeight:1.6 }}>{desc}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div style={{ maxWidth:760 }}>
              {/* Write review */}
              <div style={{ background:'white', borderRadius:16, padding:28, border:'1px solid #e8f0eb', marginBottom:36, boxShadow:'0 2px 12px rgba(0,0,0,0.05)' }}>
                <h3 style={{ fontFamily:'Playfair Display,serif', color:'#0a4a2f', fontSize:20, marginBottom:20, fontWeight:600 }}>Write a Review</h3>
                {!user ? (
                  <p style={{ color:'#4a7a5a' }}>Please <Link to="/login" style={{ color:'#14784a', fontWeight:600 }}>login</Link> to write a review.</p>
                ) : (
                  <form onSubmit={handleReview}>
                    <div style={{ marginBottom:16 }}>
                      <label style={{ display:'block', fontSize:13, fontWeight:600, color:'#0a4a2f', marginBottom:6 }}>Rating</label>
                      <div>{renderStars(reviewRating, true, setReviewRating)}</div>
                    </div>
                    <div style={{ marginBottom:20 }}>
                      <label style={{ display:'block', fontSize:13, fontWeight:600, color:'#0a4a2f', marginBottom:6 }}>Your Review</label>
                      <textarea value={reviewText} onChange={e => setReviewText(e.target.value)} rows={4}
                        placeholder="Share your experience with this product..."
                        style={{ width:'100%', padding:'12px 14px', borderRadius:10, border:'1.5px solid #d0e8db', fontFamily:'DM Sans,sans-serif', fontSize:14, resize:'vertical', outline:'none', boxSizing:'border-box' }} />
                    </div>
                    <button type="submit" disabled={reviewLoading} style={{ background:'#0a4a2f', color:'white', border:'none', padding:'12px 32px', borderRadius:10, fontWeight:700, cursor:'pointer', fontFamily:'DM Sans,sans-serif' }}>
                      {reviewLoading ? 'Submitting...' : 'Submit Review 🌟'}
                    </button>
                  </form>
                )}
              </div>

              {/* Review list */}
              {(product.reviews || []).length === 0 ? (
                <div style={{ textAlign:'center', padding:48, color:'#4a7a5a' }}>
                  <div style={{ fontSize:48, marginBottom:12 }}>🌱</div>
                  <p>No reviews yet. Be the first to review this product!</p>
                </div>
              ) : (
                <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
                  {[...product.reviews].reverse().map((r, i) => (
                    <div key={i} style={{ background:'white', borderRadius:14, padding:'20px 24px', border:'1px solid #e8f0eb', boxShadow:'0 1px 6px rgba(0,0,0,0.04)' }}>
                      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:8 }}>
                        <div>
                          <span style={{ fontWeight:700, color:'#0a4a2f', fontSize:15 }}>{r.name}</span>
                          <div style={{ marginTop:2 }}>{renderStars(r.rating)}</div>
                        </div>
                        <span style={{ color:'#aaa', fontSize:12 }}>{new Date(r.createdAt).toLocaleDateString()}</span>
                      </div>
                      <p style={{ color:'#4a7a5a', fontSize:14, lineHeight:1.7, margin:0 }}>{r.text}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
