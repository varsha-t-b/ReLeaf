import { useSelector, useDispatch } from 'react-redux'
import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { logoutUser } from '../redux/userSlice'
import { clearCart } from '../redux/cartSlice'
import toast from 'react-hot-toast'

export default function Navbar() {
  const dispatch    = useDispatch()
  const navigate    = useNavigate()
  const cartItems   = useSelector(s => s.cart.items)
  const wishItems   = useSelector(s => s.wishlist.items)
  const user        = useSelector(s => s.user.currentUser)
  const [menuOpen,  setMenuOpen]  = useState(false)
  const [searchVal, setSearchVal] = useState('')
  const menuRef = useRef(null)
  const cartCount = cartItems.reduce((a, b) => a + b.quantity, 0)
  const wishCount = wishItems.length

  // Close dropdown on outside click
  useEffect(() => {
    function onClick(e) { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false) }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  async function handleLogout() {
    await dispatch(logoutUser())
    dispatch(clearCart())
    setMenuOpen(false)
    toast('Logged out. See you soon! 👋', { icon: '🌿' })
    navigate('/')
  }

  function handleSearch(e) {
    if (e.key === 'Enter' && searchVal.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchVal.trim())}`)
      setSearchVal('')
    }
  }

  return (
    <>
      <style>{`
        .nav-link { color:rgba(255,255,255,0.78); text-decoration:none; font-size:14px; font-weight:500; font-family:'DM Sans',sans-serif; padding:6px 4px; transition:color 0.2s; border-bottom:2px solid transparent; }
        .nav-link:hover { color:white; border-bottom-color:#7dd8a8; }
        .nav-btn { background:rgba(255,255,255,0.1); border:1px solid rgba(255,255,255,0.2); color:white; padding:8px 14px; border-radius:8px; cursor:pointer; font-size:13px; font-family:'DM Sans',sans-serif; font-weight:500; display:flex; align-items:center; gap:6px; white-space:nowrap; transition:background 0.2s; }
        .nav-btn:hover { background:rgba(255,255,255,0.18); }
        .drop-item { display:flex; align-items:center; gap:8px; width:100%; padding:10px 16px; border:none; background:none; cursor:pointer; font-size:14px; color:#374151; border-radius:8px; font-family:'DM Sans',sans-serif; text-align:left; transition:background 0.15s; }
        .drop-item:hover { background:#f0fdf4; color:#0a4a2f; }
        .nav-search { background:rgba(255,255,255,0.12); border:1px solid rgba(255,255,255,0.2); color:white; padding:8px 16px 8px 36px; border-radius:8px; font-size:13px; font-family:'DM Sans',sans-serif; outline:none; width:220px; transition:all 0.2s; }
        .nav-search::placeholder { color:rgba(255,255,255,0.5); }
        .nav-search:focus { background:rgba(255,255,255,0.18); border-color:rgba(255,255,255,0.4); width:260px; }
      `}</style>
      <header style={{ background:'linear-gradient(90deg,#083a24,#0a4a2f)', padding:'0 24px', display:'flex', alignItems:'center', justifyContent:'space-between', gap:16, height:68, position:'sticky', top:0, zIndex:200, boxShadow:'0 2px 20px rgba(0,0,0,0.3)' }}>

        {/* Logo */}
        <Link to="/" style={{ display:'flex', alignItems:'center', gap:10, textDecoration:'none', flexShrink:0 }}>
          <div style={{ width:38, height:38, background:'linear-gradient(135deg,#22c372,#14784a)', borderRadius:'12px', display:'flex', alignItems:'center', justifyContent:'center', fontSize:18, boxShadow:'0 2px 8px rgba(20,120,74,0.4)' }}>🌿</div>
          <span style={{ fontFamily:"'Playfair Display',serif", color:'white', fontSize:22, fontWeight:700, letterSpacing:0.5 }}>ReLeaf</span>
        </Link>

        {/* Nav Links */}
        <nav style={{ display:'flex', gap:20, alignItems:'center', flex:1, justifyContent:'center' }}>
          <Link to="/" className="nav-link">Home</Link>
          <Link to="/shop" className="nav-link">Shop</Link>
          <Link to="/shop?category=Personal+Care" className="nav-link">Beauty</Link>
          <Link to="/shop?category=Clothing" className="nav-link">Clothing</Link>
          <Link to="/shop?category=Home+%26+Kitchen" className="nav-link">Kitchen</Link>
          <Link to="/shop?category=Garden" className="nav-link">Garden</Link>
          {user?.isAdmin && (
            <Link to="/admin" style={{ color:'#fbbf24', textDecoration:'none', fontSize:14, fontWeight:600, fontFamily:"'DM Sans',sans-serif" }}>⚙️ Admin</Link>
          )}
        </nav>

        {/* Search */}
        <div style={{ position:'relative', flexShrink:0 }}>
          <span style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', color:'rgba(255,255,255,0.5)', fontSize:14 }}>🔍</span>
          <input className="nav-search" value={searchVal} onChange={e => setSearchVal(e.target.value)} onKeyDown={handleSearch} placeholder="Search products..." />
        </div>

        {/* Actions */}
        <div style={{ display:'flex', alignItems:'center', gap:8, flexShrink:0 }}>

          {/* Wishlist */}
          <button onClick={() => navigate('/wishlist')} className="nav-btn" title="Wishlist" style={{ padding:'8px 12px', position:'relative' }}>
            <HeartIcon />
            {wishCount > 0 && <span style={{ position:'absolute', top:-4, right:-4, background:'#ef4444', color:'white', borderRadius:'50%', width:16, height:16, fontSize:10, fontWeight:700, display:'flex', alignItems:'center', justifyContent:'center' }}>{wishCount}</span>}
          </button>

          {/* Cart */}
          <button onClick={() => navigate('/cart')} className="nav-btn" style={{ background:'#f0a500', border:'1px solid #f0a500', color:'#0a4a2f', fontWeight:700, padding:'8px 14px', position:'relative' }}>
            <CartIcon />
            Cart
            {cartCount > 0 && <span style={{ background:'#0a4a2f', color:'#f0a500', borderRadius:'50%', width:18, height:18, fontSize:10, fontWeight:700, display:'inline-flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>{cartCount}</span>}
          </button>

          {/* User */}
          {user ? (
            <div ref={menuRef} style={{ position:'relative' }}>
              <button onClick={() => setMenuOpen(!menuOpen)} className="nav-btn" style={{ gap:8 }}>
                <div style={{ width:26, height:26, borderRadius:'50%', background:'linear-gradient(135deg,#22c372,#14784a)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:700, color:'white', flexShrink:0 }}>
                  {user.name?.[0]?.toUpperCase()}
                </div>
                <span style={{ maxWidth:80, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', fontSize:13 }}>{user.name?.split(' ')[0]}</span>
                <span style={{ fontSize:9, opacity:0.7 }}>▼</span>
              </button>
              {menuOpen && (
                <div style={{ position:'absolute', top:50, right:0, background:'white', borderRadius:14, minWidth:220, boxShadow:'0 8px 40px rgba(0,0,0,0.15)', border:'1px solid #e5e7eb', padding:8, zIndex:999 }}>
                  <div style={{ padding:'12px 16px 10px', borderBottom:'1px solid #f3f4f6', marginBottom:6 }}>
                    <div style={{ fontWeight:700, fontSize:14, color:'#0a4a2f' }}>{user.name}</div>
                    <div style={{ fontSize:12, color:'#9ca3af', marginTop:2 }}>{user.email}</div>
                    {user.isAdmin && <span style={{ background:'#fef3c7', color:'#d97706', fontSize:10, fontWeight:600, padding:'2px 8px', borderRadius:20, marginTop:6, display:'inline-block' }}>Admin</span>}
                  </div>
                  {[
                    { label:'👤  My Profile',   path:'/profile'  },
                    { label:'📦  My Orders',    path:'/orders'   },
                    { label:'❤️  Wishlist',     path:'/wishlist' },
                    { label:'🛒  Cart',         path:'/cart'     },
                  ].map(item => (
                    <button key={item.label} onClick={() => { navigate(item.path); setMenuOpen(false) }} className="drop-item">
                      {item.label}
                    </button>
                  ))}
                  {user.isAdmin && (
                    <button onClick={() => { navigate('/admin'); setMenuOpen(false) }} className="drop-item" style={{ color:'#d97706' }}>
                      ⚙️  Admin Panel
                    </button>
                  )}
                  <div style={{ borderTop:'1px solid #f3f4f6', margin:'6px 0' }} />
                  <button onClick={handleLogout} className="drop-item" style={{ color:'#ef4444' }}>
                    🚪  Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button onClick={() => navigate('/login')} className="nav-btn">
              <UserIcon /> Login
            </button>
          )}
        </div>
      </header>
    </>
  )
}

function UserIcon() { return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg> }
function CartIcon() { return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg> }
function HeartIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg> }
