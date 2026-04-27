import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { toggleWishlist } from '../redux/wishlistSlice'
import { addToCart } from '../redux/cartSlice'
import Navbar from '../components/Navbar'
import toast from 'react-hot-toast'

export default function WishlistPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const wishlist = useSelector(s => s.wishlist.items)

  function moveToCart(item) {
    dispatch(addToCart(item))
    dispatch(toggleWishlist(item))
    toast.success(`${item.name} moved to cart 🛒`)
  }

  function removeItem(item) {
    dispatch(toggleWishlist(item))
    toast('Removed from wishlist', { icon: 'ℹ️' })
  }

  return (
    <div style={{ minHeight:'100vh', background:'#f9fafb', fontFamily:"'DM Sans',sans-serif" }}>
      <Navbar />
      <div style={{ maxWidth:1100, margin:'0 auto', padding:'40px 24px' }}>

        {/* Header */}
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:32, flexWrap:'wrap', gap:12 }}>
          <div>
            <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:30, color:'#0a4a2f', margin:0, fontWeight:700 }}>My Wishlist</h1>
            <p style={{ color:'#6b7280', fontSize:14, marginTop:6 }}>{wishlist.length} item{wishlist.length !== 1 ? 's' : ''} saved</p>
          </div>
          <Link to="/shop" style={{ color:'#14784a', fontWeight:600, textDecoration:'none', fontSize:14, border:'1.5px solid #14784a', padding:'10px 22px', borderRadius:50 }}>
            + Add More →
          </Link>
        </div>

        {wishlist.length === 0 ? (
          <div style={{ textAlign:'center', padding:'80px 20px', background:'white', borderRadius:20, boxShadow:'0 2px 10px rgba(0,0,0,0.05)' }}>
            <div style={{ fontSize:64, marginBottom:20, opacity:0.5 }}>❤️</div>
            <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:24, color:'#0a4a2f', marginBottom:12 }}>Your wishlist is empty</h2>
            <p style={{ color:'#6b7280', fontSize:15, marginBottom:28 }}>Save items you love and come back to them later.</p>
            <Link to="/shop" style={{ background:'#0a4a2f', color:'white', padding:'13px 36px', borderRadius:50, fontWeight:700, fontSize:15, textDecoration:'none', display:'inline-block' }}>
              Browse Products 🌿
            </Link>
          </div>
        ) : (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(240px,1fr))', gap:22 }}>
            {wishlist.map(item => (
              <div key={item._id||item.id} style={{ background:'white', borderRadius:18, overflow:'hidden', boxShadow:'0 2px 10px rgba(0,0,0,0.07)', transition:'transform 0.2s,box-shadow 0.2s', position:'relative' }}
                onMouseOver={e => { e.currentTarget.style.transform='translateY(-4px)'; e.currentTarget.style.boxShadow='0 10px 28px rgba(0,0,0,0.12)' }}
                onMouseOut={e  => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow='0 2px 10px rgba(0,0,0,0.07)' }}>
                {/* Remove btn */}
                <button onClick={() => removeItem(item)}
                  style={{ position:'absolute', top:10, right:10, width:30, height:30, borderRadius:'50%', background:'rgba(255,255,255,0.9)', border:'none', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', fontSize:14, zIndex:2, boxShadow:'0 2px 6px rgba(0,0,0,0.12)', transition:'transform 0.15s' }}
                  title="Remove from wishlist"
                  onMouseOver={e => e.currentTarget.style.transform='scale(1.12)'}
                  onMouseOut={e  => e.currentTarget.style.transform=''}>
                  ✕
                </button>

                <Link to={`/product/${item._id||item.id}`} style={{ textDecoration:'none', display:'block' }}>
                  <div style={{ height:210, background:'#f0fdf4', overflow:'hidden', display:'flex', alignItems:'center', justifyContent:'center' }}>
                    <img src={item.image} alt={item.name} style={{ width:'100%', height:'100%', objectFit:'cover' }}
                      onError={e => { e.target.onerror=null; e.target.src='https://placehold.co/240x210/e8f5ee/14784a?text=🌿' }} />
                  </div>
                  <div style={{ padding:'14px 16px 8px' }}>
                    <p style={{ fontSize:10, color:'#14784a', fontWeight:600, marginBottom:4, textTransform:'uppercase', letterSpacing:0.5 }}>{item.categories?.[0]}</p>
                    <h3 style={{ fontFamily:"'Playfair Display',serif", fontSize:15, color:'#0a4a2f', marginBottom:8, lineHeight:1.35, fontWeight:600 }}>{item.name}</h3>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:4 }}>
                      <span style={{ fontSize:18, fontWeight:700, color:'#0a4a2f', fontFamily:"'Playfair Display',serif" }}>₹{item.price?.toLocaleString('en-IN')}</span>
                      <span style={{ color:'#f59e0b', fontSize:11 }}>{'★'.repeat(Math.round(item.rating||0))}{'☆'.repeat(5-Math.round(item.rating||0))}</span>
                    </div>
                  </div>
                </Link>

                <div style={{ padding:'8px 16px 16px', display:'flex', gap:8 }}>
                  <button onClick={() => moveToCart(item)}
                    style={{ flex:1, background:'#0a4a2f', color:'white', border:'none', borderRadius:9, padding:'10px', fontWeight:600, fontSize:13, cursor:'pointer', fontFamily:"'DM Sans',sans-serif" }}>
                    🛒 Move to Cart
                  </button>
                  <button onClick={() => removeItem(item)}
                    style={{ background:'#fdf2f2', color:'#ef4444', border:'1px solid #fecaca', borderRadius:9, padding:'10px 12px', cursor:'pointer', fontSize:14 }}
                    title="Remove">🗑️</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
