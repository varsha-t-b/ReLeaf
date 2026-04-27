import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import api from '../utils/api'
import toast from 'react-hot-toast'

const FILTERS = ['All','Pending','Processing','Shipped','Delivered','Cancelled']
const STATUS_COLOR = { Pending:'#d97706', Processing:'#2563eb', Shipped:'#7c3aed', Delivered:'#16a34a', Cancelled:'#dc2626' }
const STATUS_BG    = { Pending:'#fff8e1', Processing:'#eff6ff', Shipped:'#ede9fe', Delivered:'#f0fdf4', Cancelled:'#fef2f2' }
const STATUS_ICON  = { Pending:'🕐', Processing:'⚙️', Shipped:'🚚', Delivered:'✅', Cancelled:'❌' }

export default function OrdersPage() {
  const navigate  = useNavigate()
  const [orders,  setOrders]  = useState([])
  const [loading, setLoading] = useState(true)
  const [filter,  setFilter]  = useState('All')
  const [search,  setSearch]  = useState('')

  useEffect(() => {
    api.get('/orders/myorders')
      .then(r => setOrders(r.data))
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = orders.filter(o => {
    const matchFilter = filter === 'All' || o.status === filter
    const matchSearch = !search || o._id.toLowerCase().includes(search.toLowerCase()) ||
      o.items?.some(i => i.name.toLowerCase().includes(search.toLowerCase()))
    return matchFilter && matchSearch
  })

  const totalSpent = orders.filter(o => o.status !== 'Cancelled').reduce((a,o) => a + (o.totalPrice||0), 0)

  return (
    <div style={{ minHeight:'100vh', background:'#f3f4f6', fontFamily:"'DM Sans',sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');*{box-sizing:border-box;margin:0;padding:0;}
      .ord-row{background:white;border-radius:14px;padding:20px 24px;cursor:pointer;transition:all 0.2s;border:1.5px solid #f0f0f0;}
      .ord-row:hover{border-color:#0a4a2f;box-shadow:0 6px 24px rgba(0,0,0,0.09);transform:translateY(-1px);}
      .filter-btn{padding:8px 18px;border-radius:50px;border:1.5px solid #e5e7eb;background:white;font-size:13px;font-weight:600;font-family:'DM Sans',sans-serif;cursor:pointer;transition:all 0.15s;color:#6b7280;}
      .filter-btn.active{background:#0a4a2f;color:white;border-color:#0a4a2f;}
      .filter-btn:not(.active):hover{border-color:#0a4a2f;color:#0a4a2f;}`}</style>
      <Navbar />

      <div style={{ maxWidth:1000, margin:'0 auto', padding:'36px 20px 60px' }}>

        {/* Header */}
        <div style={{ marginBottom:28 }}>
          <div style={{ display:'flex', alignItems:'center', gap:8, fontSize:13, color:'#9ca3af', marginBottom:12 }}>
            <Link to="/" style={{ color:'#9ca3af', textDecoration:'none' }}>Home</Link>
            <span>›</span>
            <Link to="/profile" style={{ color:'#9ca3af', textDecoration:'none' }}>Account</Link>
            <span>›</span>
            <span style={{ color:'#0a4a2f', fontWeight:600 }}>My Orders</span>
          </div>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:16 }}>
            <div>
              <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:28, color:'#0a4a2f', margin:'0 0 6px', fontWeight:800 }}>My Orders</h1>
              <p style={{ color:'#6b7280', fontSize:14 }}>{orders.length} total order{orders.length!==1?'s':''} · ₹{totalSpent.toLocaleString('en-IN')} spent</p>
            </div>
            <Link to="/shop" style={{ background:'#0a4a2f', color:'white', padding:'11px 24px', borderRadius:50, fontWeight:700, fontSize:14, textDecoration:'none', display:'inline-flex', alignItems:'center', gap:6 }}>
              🌿 Shop More
            </Link>
          </div>
        </div>

        {/* Stats row */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(140px,1fr))', gap:12, marginBottom:28 }}>
          {[
            { label:'Total',     val:orders.length,                                            color:'#0a4a2f', bg:'#f0fdf4' },
            { label:'Delivered', val:orders.filter(o=>o.status==='Delivered').length,          color:'#14784a', bg:'#dcfce7' },
            { label:'Active',    val:orders.filter(o=>['Pending','Processing','Shipped'].includes(o.status)).length, color:'#2563eb', bg:'#eff6ff' },
            { label:'Cancelled', val:orders.filter(o=>o.status==='Cancelled').length,          color:'#dc2626', bg:'#fef2f2' },
          ].map(s => (
            <div key={s.label} style={{ background:s.bg, borderRadius:12, padding:'16px 18px', textAlign:'center' }}>
              <div style={{ fontFamily:"'Playfair Display',serif", fontSize:24, fontWeight:700, color:s.color }}>{s.val}</div>
              <div style={{ fontSize:11, color:s.color, fontWeight:600, opacity:0.7, marginTop:2 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Filters + Search */}
        <div style={{ background:'white', borderRadius:14, padding:'16px 20px', marginBottom:20, border:'1px solid #f0f0f0', boxShadow:'0 2px 6px rgba(0,0,0,0.04)', display:'flex', gap:12, flexWrap:'wrap', alignItems:'center', justifyContent:'space-between' }}>
          <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
            {FILTERS.map(f => (
              <button key={f} className={`filter-btn ${filter===f?'active':''}`} onClick={() => setFilter(f)}>
                {STATUS_ICON[f] || '🛍️'} {f}
              </button>
            ))}
          </div>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="🔍 Search by order ID or product name…"
            style={{ padding:'9px 16px', border:'1.5px solid #e5e7eb', borderRadius:50, fontSize:13, fontFamily:"'DM Sans',sans-serif", outline:'none', minWidth:260, transition:'border-color 0.2s' }}
            onFocus={e=>e.target.style.borderColor='#0a4a2f'} onBlur={e=>e.target.style.borderColor='#e5e7eb'} />
        </div>

        {/* Order list */}
        {loading ? (
          <div style={{ textAlign:'center', padding:'80px 0', color:'#9ca3af' }}>
            <div style={{ fontSize:44, display:'inline-block', animation:'spin 1.2s linear infinite', marginBottom:14 }}>🌿</div>
            <style>{`@keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}`}</style>
            <p style={{ fontSize:15 }}>Loading your orders…</p>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign:'center', padding:'60px 20px', background:'white', borderRadius:16, border:'1.5px dashed #e5e7eb' }}>
            <p style={{ fontSize:52, marginBottom:14, opacity:0.4 }}>📦</p>
            <h3 style={{ fontFamily:"'Playfair Display',serif", color:'#0a4a2f', marginBottom:8 }}>
              {orders.length === 0 ? "No orders yet" : "No orders match this filter"}
            </h3>
            <p style={{ color:'#9ca3af', fontSize:14, marginBottom:24 }}>
              {orders.length === 0 ? "Your order history will appear here." : "Try a different filter or search term."}
            </p>
            {orders.length === 0 && (
              <Link to="/shop" style={{ background:'#0a4a2f', color:'white', padding:'12px 28px', borderRadius:50, fontWeight:700, fontSize:15, textDecoration:'none' }}>Start Shopping 🌿</Link>
            )}
            {orders.length > 0 && (
              <button onClick={() => { setFilter('All'); setSearch('') }} style={{ background:'#0a4a2f', color:'white', padding:'11px 26px', borderRadius:50, fontWeight:700, fontSize:14, border:'none', cursor:'pointer', fontFamily:"'DM Sans',sans-serif" }}>Clear Filters</button>
            )}
          </div>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            {filtered.map(order => (
              <div key={order._id} className="ord-row" onClick={() => navigate(`/orders/${order._id}`)}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:14, flexWrap:'wrap', gap:10 }}>
                  <div style={{ display:'flex', gap:28, flexWrap:'wrap' }}>
                    <div>
                      <p style={{ fontSize:10, color:'#9ca3af', fontWeight:700, letterSpacing:1.2, marginBottom:4 }}>ORDER ID</p>
                      <p style={{ fontSize:13, fontWeight:700, color:'#0a4a2f', fontFamily:'monospace' }}>#{order._id?.slice(-8).toUpperCase()}</p>
                    </div>
                    <div>
                      <p style={{ fontSize:10, color:'#9ca3af', fontWeight:700, letterSpacing:1.2, marginBottom:4 }}>PLACED ON</p>
                      <p style={{ fontSize:13, color:'#374151' }}>{new Date(order.createdAt).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}</p>
                    </div>
                    <div>
                      <p style={{ fontSize:10, color:'#9ca3af', fontWeight:700, letterSpacing:1.2, marginBottom:4 }}>ITEMS</p>
                      <p style={{ fontSize:13, color:'#374151' }}>{order.items?.length || 0} product{order.items?.length!==1?'s':''}</p>
                    </div>
                    <div>
                      <p style={{ fontSize:10, color:'#9ca3af', fontWeight:700, letterSpacing:1.2, marginBottom:4 }}>TOTAL</p>
                      <p style={{ fontSize:16, fontWeight:800, color:'#0a4a2f', fontFamily:"'Playfair Display',serif" }}>₹{order.totalPrice?.toLocaleString('en-IN')}</p>
                    </div>
                    <div>
                      <p style={{ fontSize:10, color:'#9ca3af', fontWeight:700, letterSpacing:1.2, marginBottom:4 }}>PAYMENT</p>
                      <p style={{ fontSize:13, color:'#374151', textTransform:'uppercase' }}>{order.paymentMethod || 'COD'}</p>
                    </div>
                  </div>
                  <span style={{ background:STATUS_BG[order.status]||'#f3f4f6', color:STATUS_COLOR[order.status]||'#374151', fontSize:12, fontWeight:700, padding:'6px 16px', borderRadius:50, border:`1px solid ${STATUS_COLOR[order.status]||'#e5e7eb'}40`, display:'flex', alignItems:'center', gap:6, flexShrink:0 }}>
                    {STATUS_ICON[order.status]} {order.status}
                  </span>
                </div>

                {/* Product thumbnails */}
                <div style={{ display:'flex', gap:8, flexWrap:'wrap', alignItems:'center', marginBottom:12 }}>
                  {order.items?.slice(0,4).map((item,i) => (
                    <div key={i} style={{ display:'flex', alignItems:'center', gap:7, background:'#f9fafb', borderRadius:9, padding:'5px 10px 5px 5px', border:'1px solid #f0f0f0' }}>
                      <img src={item.image} alt={item.name} style={{ width:26, height:26, objectFit:'contain', borderRadius:5, background:'#f0fdf4' }}
                        onError={e => { e.target.onerror=null; e.target.src='https://placehold.co/26/e8f5ee/14784a?text=🌿' }} />
                      <span style={{ fontSize:12, color:'#6b7280', maxWidth:120, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{item.name}</span>
                      <span style={{ fontSize:11, color:'#9ca3af' }}>×{item.quantity}</span>
                    </div>
                  ))}
                  {(order.items?.length||0) > 4 && (
                    <span style={{ fontSize:12, color:'#9ca3af', background:'#f9fafb', borderRadius:9, padding:'5px 10px', border:'1px solid #f0f0f0' }}>+{order.items.length-4} more</span>
                  )}
                </div>

                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:8 }}>
                  <span style={{ fontSize:12, color:'#14784a', fontWeight:600, display:'flex', alignItems:'center', gap:4 }}>
                    View Details & Track Order →
                  </span>
                  {order.status === 'Delivered' && (
                    <span style={{ fontSize:12, color:'#6b7280', display:'flex', alignItems:'center', gap:4 }}>
                      🌿 Delivered · Eligible for review
                    </span>
                  )}
                  {order.status === 'Shipped' && (
                    <span style={{ fontSize:12, color:'#7c3aed', fontWeight:600 }}>
                      🚚 On the way — track live
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
