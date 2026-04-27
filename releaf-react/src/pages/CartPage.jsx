import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import Navbar from '../components/Navbar'
import { addToCart, removeFromCart, changeQty, clearCart } from '../redux/cartSlice'

export default function CartPage() {
  const dispatch  = useDispatch()
  const navigate  = useNavigate()
  const cartItems = useSelector(s => s.cart.items)

  const subtotal     = cartItems.reduce((a, i) => a + i.price * i.quantity, 0)
  const shipping     = subtotal > 999 ? 0 : 60
  const total        = subtotal + shipping
  const itemCount    = cartItems.reduce((a, i) => a + i.quantity, 0)

  if (cartItems.length === 0) return (
    <div style={{ fontFamily:'DM Sans,sans-serif', minHeight:'100vh', background:'#fafdf9' }}>
      <Navbar />
      <div style={{ maxWidth:600, margin:'0 auto', padding:'100px 40px', textAlign:'center' }}>
        <div style={{ fontSize:80, marginBottom:24 }}>🛒</div>
        <h2 style={{ fontFamily:'Playfair Display,serif', fontSize:32, color:'#0a4a2f', marginBottom:12 }}>Your cart is empty</h2>
        <p style={{ color:'#4a7a5a', marginBottom:36, lineHeight:1.7 }}>Looks like you haven't added any eco-friendly products yet. Let's fix that!</p>
        <Link to="/shop" style={{ background:'#0a4a2f', color:'white', padding:'14px 40px', borderRadius:50, textDecoration:'none', fontWeight:700, fontSize:15 }}>
          Browse Products 🌿
        </Link>
      </div>
    </div>
  )

  return (
    <div style={{ fontFamily:'DM Sans,sans-serif', minHeight:'100vh', background:'#fafdf9' }}>
      <Navbar />
      <div style={{ maxWidth:1200, margin:'0 auto', padding:'48px 40px' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:36 }}>
          <div>
            <h1 style={{ fontFamily:'Playfair Display,serif', fontSize:36, color:'#0a4a2f', fontWeight:700, margin:0 }}>Your Cart</h1>
            <p style={{ color:'#4a7a5a', marginTop:6, fontSize:14 }}>{itemCount} item{itemCount !== 1 ? 's' : ''} ready to checkout</p>
          </div>
          <button onClick={() => { dispatch(clearCart()); toast('Cart cleared', { icon:'🗑️' }) }}
            style={{ background:'none', border:'1px solid #e0ede6', color:'#e74c3c', padding:'8px 20px', borderRadius:8, cursor:'pointer', fontSize:13, fontWeight:600 }}>
            Clear Cart
          </button>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 360px', gap:32, alignItems:'start' }}>
          {/* Items */}
          <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
            {cartItems.map(item => (
              <div key={item.id} style={{ background:'white', borderRadius:16, padding:20, display:'flex', gap:20, alignItems:'center', boxShadow:'0 2px 12px rgba(0,0,0,0.06)', border:'1px solid #e8f0eb' }}>
                <div style={{ width:90, height:90, borderRadius:12, overflow:'hidden', background:'#f5faf7', flexShrink:0 }}>
                  <img src={item.image} alt={item.name} style={{ width:'100%', height:'100%', objectFit:'cover' }} />
                </div>
                <div style={{ flex:1 }}>
                  <h3 style={{ fontFamily:'Playfair Display,serif', color:'#0a4a2f', fontSize:16, margin:'0 0 4px', fontWeight:600 }}>{item.name}</h3>
                  <p style={{ color:'#14784a', fontWeight:700, fontSize:17, margin:'0 0 12px' }}>₹{item.price}</p>
                  <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                    <div style={{ display:'flex', alignItems:'center', border:'1.5px solid #d0e8db', borderRadius:8, overflow:'hidden' }}>
                      <button onClick={() => dispatch(changeQty({ id: item.id, delta: -1 }))}
                        style={{ width:36, height:36, background:'#f5faf7', border:'none', cursor:'pointer', fontSize:16, color:'#0a4a2f', fontWeight:700 }}>−</button>
                      <span style={{ width:36, textAlign:'center', fontWeight:700, color:'#0a4a2f' }}>{item.quantity}</span>
                      <button onClick={() => dispatch(changeQty({ id: item.id, delta: +1 }))}
                        style={{ width:36, height:36, background:'#f5faf7', border:'none', cursor:'pointer', fontSize:16, color:'#0a4a2f', fontWeight:700 }}>+</button>
                    </div>
                    <button onClick={() => { dispatch(removeFromCart(item.id)); toast(`${item.name} removed`, { icon:'🗑️' }) }}
                      style={{ background:'none', border:'none', color:'#e74c3c', cursor:'pointer', fontSize:20, padding:4 }}>🗑️</button>
                  </div>
                </div>
                <div style={{ textAlign:'right', flexShrink:0 }}>
                  <div style={{ fontWeight:800, color:'#0a4a2f', fontSize:18, fontFamily:'Playfair Display,serif' }}>
                    ₹{(item.price * item.quantity).toFixed(2)}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div style={{ background:'white', borderRadius:20, padding:28, border:'1px solid #e8f0eb', boxShadow:'0 4px 24px rgba(0,0,0,0.07)', position:'sticky', top:90 }}>
            <h2 style={{ fontFamily:'Playfair Display,serif', color:'#0a4a2f', fontSize:22, margin:'0 0 24px', fontWeight:700 }}>Order Summary</h2>

            <div style={{ display:'flex', flexDirection:'column', gap:14, marginBottom:20, paddingBottom:20, borderBottom:'1px solid #e8f0eb' }}>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:14, color:'#4a7a5a' }}>
                <span>Subtotal ({itemCount} items)</span>
                <span style={{ fontWeight:600, color:'#0a4a2f' }}>₹{subtotal.toFixed(2)}</span>
              </div>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:14, color:'#4a7a5a' }}>
                <span>Shipping</span>
                <span style={{ fontWeight:600, color: shipping === 0 ? '#14784a' : '#0a4a2f' }}>
                  {shipping === 0 ? 'FREE 🎉' : `₹${shipping}`}
                </span>
              </div>
              {shipping > 0 && (
                <div style={{ background:'#e8f5ee', borderRadius:8, padding:'8px 12px', fontSize:12, color:'#14784a', fontWeight:500 }}>
                  🌿 Add ₹{(999 - subtotal).toFixed(2)} more for free shipping!
                </div>
              )}
            </div>

            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:28 }}>
              <span style={{ fontFamily:'Playfair Display,serif', fontSize:18, fontWeight:700, color:'#0a4a2f' }}>Total</span>
              <span style={{ fontFamily:'Playfair Display,serif', fontSize:22, fontWeight:800, color:'#0a4a2f' }}>₹{total.toFixed(2)}</span>
            </div>

            <button onClick={() => navigate('/checkout')} style={{
              width:'100%', background:'linear-gradient(135deg,#1a9a5c,#0a4a2f)', color:'white',
              border:'none', padding:'16px', borderRadius:12, fontWeight:700, fontSize:16,
              cursor:'pointer', fontFamily:'DM Sans,sans-serif', marginBottom:12,
            }}>
              Proceed to Checkout →
            </button>
            <Link to="/shop" style={{ display:'block', textAlign:'center', color:'#14784a', textDecoration:'none', fontSize:14, fontWeight:600 }}>
              ← Continue Shopping
            </Link>

            {/* Eco badges */}
            <div style={{ marginTop:24, paddingTop:20, borderTop:'1px solid #e8f0eb', display:'flex', gap:8, flexWrap:'wrap' }}>
              {['🌿 Eco Certified','♻️ Plastic-Free','🔒 Secure Checkout'].map(b => (
                <span key={b} style={{ background:'#e8f5ee', color:'#14784a', padding:'4px 10px', borderRadius:20, fontSize:11, fontWeight:600 }}>{b}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
