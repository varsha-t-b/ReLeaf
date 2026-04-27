import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import api from '../utils/api'

/* ── Tracking config ─────────────────────────────────────── */
const TRACK_STEPS = [
  { status:'Pending',    icon:'📋', label:'Order Placed',     desc:'Your order has been received & confirmed' },
  { status:'Processing', icon:'📦', label:'Packing',          desc:'Our team is carefully packing your items'  },
  { status:'Shipped',    icon:'🚚', label:'Out for Delivery',  desc:'Your package is on the way to you'         },
  { status:'Delivered',  icon:'✅', label:'Delivered',         desc:'Order delivered — enjoy your products! 🌿' },
]

/* Estimate dates based on order placement */
function estimatedDates(createdAt) {
  const base = new Date(createdAt || Date.now())
  const add  = (d) => { const dt = new Date(base); dt.setDate(dt.getDate() + d); return dt }
  return [
    base,
    add(1),
    add(3),
    add(5),
  ]
}

function fmt(date) {
  if (!date) return '—'
  return new Date(date).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })
}
function fmtTime(date) {
  if (!date) return ''
  return new Date(date).toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' })
}

/* ── TrackBar Component ──────────────────────────────────── */
function TrackBar({ currentStatus, createdAt }) {
  const currentIdx = TRACK_STEPS.findIndex(s => s.status === currentStatus)
  const dates      = estimatedDates(createdAt)

  return (
    <div style={{ background:'white', borderRadius:18, padding:'28px 32px 32px', boxShadow:'0 2px 12px rgba(0,0,0,0.07)', marginBottom:20, border:'1px solid #f0f0f0' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:28 }}>
        <h3 style={{ fontFamily:"'Playfair Display',serif", fontSize:18, color:'#0a4a2f', fontWeight:700 }}>📍 Order Tracking</h3>
        {currentIdx >= 0 && currentIdx < 3 && (
          <div style={{ background:'#eff6ff', border:'1px solid #bfdbfe', borderRadius:50, padding:'6px 16px', fontSize:12, fontWeight:600, color:'#1e40af' }}>
            Est. Delivery: {fmt(dates[3])}
          </div>
        )}
      </div>

      {/* Horizontal stepper */}
      <div style={{ position:'relative' }}>
        {/* Background track */}
        <div style={{ position:'absolute', top:28, left:'6%', right:'6%', height:4, background:'#f3f4f6', borderRadius:4 }} />
        {/* Filled track */}
        <div style={{ position:'absolute', top:28, left:'6%', height:4, background:'linear-gradient(90deg,#14784a,#22c372)', borderRadius:4, transition:'width 0.8s ease',
          width: currentIdx < 0 ? '0%' : `${(currentIdx / (TRACK_STEPS.length - 1)) * 88}%` }} />

        <div style={{ display:'flex', justifyContent:'space-between', position:'relative', zIndex:2 }}>
          {TRACK_STEPS.map((step, i) => {
            const done    = i < currentIdx
            const current = i === currentIdx
            const future  = i > currentIdx
            return (
              <div key={step.status} style={{ display:'flex', flexDirection:'column', alignItems:'center', flex:1, gap:0 }}>
                {/* Circle */}
                <div style={{
                  width:56, height:56, borderRadius:'50%',
                  background: done ? '#14784a' : current ? '#0a4a2f' : '#f3f4f6',
                  border: current ? '4px solid #22c372' : done ? 'none' : '2px solid #e5e7eb',
                  display:'flex', alignItems:'center', justifyContent:'center',
                  fontSize:22, marginBottom:10,
                  boxShadow: current ? '0 0 0 8px rgba(34,195,114,0.15), 0 4px 16px rgba(10,74,47,0.25)' : done ? '0 2px 8px rgba(20,120,74,0.25)' : 'none',
                  transition:'all 0.5s ease',
                  animation: current ? 'pulse 2s infinite' : 'none',
                }}>
                  {done ? '✅' : step.icon}
                </div>
                {/* Labels */}
                <div style={{ textAlign:'center', maxWidth:110 }}>
                  <div style={{ fontSize:13, fontWeight:current?700:done?600:400, color:done||current?'#0a4a2f':'#9ca3af', marginBottom:4, lineHeight:1.3 }}>{step.label}</div>
                  <div style={{ fontSize:11, color:future?'#d1d5db':'#9ca3af', lineHeight:1.4, marginBottom:4 }}>{step.desc}</div>
                  {/* Date */}
                  <div style={{ fontSize:11, fontWeight:600, color:done?'#14784a':current?'#0a4a2f':'#cbd5e1' }}>
                    {done || current ? fmt(dates[i]) : `~${fmt(dates[i])}`}
                    {(done || current) && dates[i] && <div style={{ color:'#9ca3af', fontWeight:400 }}>{fmtTime(dates[i])}</div>}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Timeline list (vertical detail) */}
      <div style={{ marginTop:32, borderTop:'1px solid #f3f4f6', paddingTop:24 }}>
        <h4 style={{ fontSize:13, fontWeight:700, color:'#6b7280', letterSpacing:1, textTransform:'uppercase', marginBottom:18 }}>Activity Timeline</h4>
        <div style={{ display:'flex', flexDirection:'column', gap:0 }}>
          {TRACK_STEPS.map((step, i) => {
            const done    = i <= currentIdx
            const current = i === currentIdx
            return (
              <div key={step.status} style={{ display:'flex', gap:16, paddingBottom: i < TRACK_STEPS.length-1 ? 0 : 0 }}>
                {/* Line + dot */}
                <div style={{ display:'flex', flexDirection:'column', alignItems:'center', flexShrink:0, width:24 }}>
                  <div style={{ width:14, height:14, borderRadius:'50%', background:done?'#14784a':'#e5e7eb', border:`2px solid ${current?'#22c372':done?'#14784a':'#e5e7eb'}`, flexShrink:0, marginTop:2, boxShadow:current?'0 0 0 4px rgba(34,195,114,0.2)':'none', transition:'all 0.4s' }} />
                  {i < TRACK_STEPS.length - 1 && <div style={{ width:2, flex:1, minHeight:36, background:done&&i<currentIdx?'#14784a':'#f3f4f6', margin:'4px 0', transition:'background 0.5s' }} />}
                </div>
                {/* Content */}
                <div style={{ paddingBottom:20 }}>
                  <p style={{ fontSize:14, fontWeight:done?600:400, color:done?'#0a4a2f':'#9ca3af', marginBottom:2 }}>{step.label}</p>
                  <p style={{ fontSize:12, color:done?'#6b7280':'#d1d5db', marginBottom:2 }}>{step.desc}</p>
                  {done && <p style={{ fontSize:11, color:'#14784a', fontWeight:600 }}>{fmt(dates[i])}</p>}
                  {!done && <p style={{ fontSize:11, color:'#d1d5db' }}>Estimated: {fmt(dates[i])}</p>}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <style>{`@keyframes pulse{0%,100%{box-shadow:0 0 0 8px rgba(34,195,114,0.15),0 4px 16px rgba(10,74,47,0.25)}50%{box-shadow:0 0 0 14px rgba(34,195,114,0.08),0 4px 16px rgba(10,74,47,0.2)}}`}</style>
    </div>
  )
}

/* ── Main Page ───────────────────────────────────────────── */
export default function OrderDetailPage() {
  const { id }    = useParams()
  const navigate  = useNavigate()
  const [order,   setOrder]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(false)

  useEffect(() => {
    api.get(`/orders/${id}`)
      .then(r => setOrder(r.data))
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return (
    <div style={{ minHeight:'100vh', background:'#f3f4f6', fontFamily:"'DM Sans',sans-serif" }}>
      <Navbar />
      <div style={{ textAlign:'center', padding:'120px 20px' }}>
        <div style={{ fontSize:52, display:'inline-block', animation:'spin 1s linear infinite' }}>🌿</div>
        <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
        <p style={{ color:'#9ca3af', marginTop:18, fontSize:15 }}>Loading order details…</p>
      </div>
    </div>
  )

  if (error || !order) return (
    <div style={{ minHeight:'100vh', background:'#f3f4f6', fontFamily:"'DM Sans',sans-serif" }}>
      <Navbar />
      <div style={{ textAlign:'center', padding:'120px 20px' }}>
        <div style={{ fontSize:64, marginBottom:16, opacity:0.4 }}>😕</div>
        <h2 style={{ color:'#0a4a2f', marginBottom:8, fontFamily:"'Playfair Display',serif" }}>Order not found</h2>
        <p style={{ color:'#9ca3af', marginBottom:24 }}>This order may have been removed or doesn't belong to your account.</p>
        <button onClick={()=>navigate('/orders')} style={{ background:'#0a4a2f', color:'white', padding:'12px 28px', borderRadius:10, border:'none', cursor:'pointer', fontFamily:"'DM Sans',sans-serif", fontWeight:700 }}>
          ← Back to My Orders
        </button>
      </div>
    </div>
  )

  const cancelled = order.status === 'Cancelled'
  const delivered = order.status === 'Delivered'
  const subtotal  = (order.totalPrice || 0) - (order.shippingPrice || 0)

  const statusColor = { Pending:'#d97706', Processing:'#2563eb', Shipped:'#7c3aed', Delivered:'#14784a', Cancelled:'#dc2626' }
  const statusBg    = { Pending:'#fef3c7', Processing:'#dbeafe', Shipped:'#ede9fe', Delivered:'#d1fae5', Cancelled:'#fee2e2' }
  const statusIcon  = { Pending:'🕐', Processing:'⚙️', Shipped:'🚚', Delivered:'✅', Cancelled:'❌' }

  const PAYMENT_ICONS = { cod:'🏠', upi:'📱', card:'💳', netbanking:'🏦' }

  return (
    <div style={{ minHeight:'100vh', background:'#f3f4f6', fontFamily:"'DM Sans',sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');*{box-sizing:border-box;margin:0;padding:0;}`}</style>
      <Navbar />

      <div style={{ maxWidth:960, margin:'0 auto', padding:'36px 20px 60px' }}>

        {/* ── Breadcrumb ── */}
        <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:24, fontSize:13, color:'#9ca3af' }}>
          <Link to="/" style={{ color:'#9ca3af', textDecoration:'none' }}>Home</Link>
          <span>›</span>
          <Link to="/orders" style={{ color:'#9ca3af', textDecoration:'none' }}>My Orders</Link>
          <span>›</span>
          <span style={{ color:'#0a4a2f', fontWeight:600 }}>#{order._id?.slice(-8).toUpperCase()}</span>
        </div>

        {/* ── Header ── */}
        <div style={{ background:'white', borderRadius:18, padding:'24px 28px', boxShadow:'0 2px 12px rgba(0,0,0,0.07)', marginBottom:20, border:'1px solid #f0f0f0', display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:16 }}>
          <div>
            <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:24, color:'#0a4a2f', margin:'0 0 8px', fontWeight:800 }}>Order Details</h1>
            <div style={{ display:'flex', gap:20, flexWrap:'wrap', fontSize:13, color:'#6b7280' }}>
              <span>🆔 <strong style={{ color:'#374151', fontFamily:'monospace' }}>#{order._id?.slice(-10).toUpperCase()}</strong></span>
              <span>📅 Placed on <strong style={{ color:'#374151' }}>{new Date(order.createdAt).toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})}</strong></span>
              <span>🛍️ <strong style={{ color:'#374151' }}>{order.items?.length || 0} item{order.items?.length!==1?'s':''}</strong></span>
            </div>
          </div>
          <div style={{ display:'flex', flexDirection:'column', alignItems:'flex-end', gap:10 }}>
            <span style={{ background:statusBg[order.status]||'#f3f4f6', color:statusColor[order.status]||'#374151', fontSize:14, fontWeight:700, padding:'8px 20px', borderRadius:50, border:`1.5px solid ${statusColor[order.status]||'#d1d5db'}`, display:'flex', alignItems:'center', gap:6 }}>
              {statusIcon[order.status]} {order.status}
            </span>
            {order.isPaid && (
              <span style={{ background:'#f0fdf4', color:'#14784a', fontSize:12, fontWeight:600, padding:'4px 12px', borderRadius:50, border:'1px solid #bbf7d0' }}>
                ✅ Payment Confirmed
              </span>
            )}
          </div>
        </div>

        {/* ── Cancelled Banner ── */}
        {cancelled && (
          <div style={{ background:'#fef2f2', border:'1.5px solid #fecaca', borderRadius:14, padding:'18px 22px', marginBottom:20 }}>
            <div style={{ display:'flex', gap:14, alignItems:'center' }}>
              <span style={{ fontSize:32 }}>❌</span>
              <div>
                <div style={{ fontWeight:700, color:'#991b1b', fontSize:15, marginBottom:4 }}>Order Cancelled</div>
                <div style={{ color:'#b91c1c', fontSize:13 }}>This order was cancelled. If you paid online, a refund will be processed within 5–7 business days to your original payment method.</div>
              </div>
            </div>
          </div>
        )}

        {/* ── Delivered Banner ── */}
        {delivered && (
          <div style={{ background:'#f0fdf4', border:'1.5px solid #bbf7d0', borderRadius:14, padding:'18px 22px', marginBottom:20 }}>
            <div style={{ display:'flex', gap:14, alignItems:'center' }}>
              <span style={{ fontSize:32 }}>🎉</span>
              <div>
                <div style={{ fontWeight:700, color:'#14532d', fontSize:15, marginBottom:4 }}>Order Delivered Successfully!</div>
                <div style={{ color:'#166534', fontSize:13 }}>Thank you for shopping sustainably with ReLeaf. Your eco-friendly products have arrived. 🌿</div>
              </div>
            </div>
          </div>
        )}

        {/* ── Tracking Bar ── */}
        {!cancelled && <TrackBar currentStatus={order.status} createdAt={order.createdAt} />}

        {/* ── Info Grid ── */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20, marginBottom:20 }}>

          {/* Delivery Address */}
          <div style={{ background:'white', borderRadius:16, padding:'22px 24px', boxShadow:'0 2px 8px rgba(0,0,0,0.06)', border:'1px solid #f0f0f0' }}>
            <h3 style={{ fontFamily:"'Playfair Display',serif", fontSize:16, color:'#0a4a2f', marginBottom:16, fontWeight:700, display:'flex', alignItems:'center', gap:8 }}>
              📍 Delivery Address
            </h3>
            <p style={{ fontSize:15, color:'#111', fontWeight:700, marginBottom:8 }}>{order.shippingAddress?.firstName} {order.shippingAddress?.lastName}</p>
            <p style={{ fontSize:13, color:'#4b5563', lineHeight:1.9, margin:0 }}>
              {order.shippingAddress?.address}<br/>
              {order.shippingAddress?.city} — {order.shippingAddress?.pin}<br/>
              📞 {order.shippingAddress?.phone || 'N/A'}
            </p>
            {delivered && (
              <div style={{ marginTop:14, background:'#f0fdf4', borderRadius:8, padding:'8px 12px', fontSize:12, color:'#14784a', fontWeight:600 }}>
                ✅ Delivered to this address
              </div>
            )}
          </div>

          {/* Payment Summary */}
          <div style={{ background:'white', borderRadius:16, padding:'22px 24px', boxShadow:'0 2px 8px rgba(0,0,0,0.06)', border:'1px solid #f0f0f0' }}>
            <h3 style={{ fontFamily:"'Playfair Display',serif", fontSize:16, color:'#0a4a2f', marginBottom:16, fontWeight:700 }}>
              💳 Payment Summary
            </h3>
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:13, color:'#6b7280' }}>
                <span>Payment Method</span>
                <span style={{ fontWeight:600, color:'#374151', display:'flex', alignItems:'center', gap:6 }}>
                  {PAYMENT_ICONS[order.paymentMethod?.toLowerCase()] || '💰'} {order.paymentMethod?.toUpperCase()}
                </span>
              </div>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:13, color:'#6b7280' }}>
                <span>Payment Status</span>
                <span style={{ fontWeight:600, color:order.isPaid?'#14784a':'#d97706' }}>
                  {order.isPaid ? '✅ Paid' : '⏳ Pending'}
                </span>
              </div>
              <div style={{ borderTop:'1px solid #f3f4f6', paddingTop:12, marginTop:4, display:'flex', flexDirection:'column', gap:8 }}>
                <div style={{ display:'flex', justifyContent:'space-between', fontSize:13, color:'#6b7280' }}>
                  <span>Subtotal ({order.items?.length} items)</span>
                  <span>₹{subtotal?.toLocaleString('en-IN')}</span>
                </div>
                <div style={{ display:'flex', justifyContent:'space-between', fontSize:13, color:'#6b7280' }}>
                  <span>Shipping Fee</span>
                  <span style={{ color:order.shippingPrice===0?'#14784a':'inherit', fontWeight:order.shippingPrice===0?600:'inherit' }}>
                    {order.shippingPrice === 0 ? '🎉 FREE' : `₹${order.shippingPrice}`}
                  </span>
                </div>
                <div style={{ display:'flex', justifyContent:'space-between', fontSize:18, fontWeight:800, color:'#0a4a2f', paddingTop:10, borderTop:'1px solid #f3f4f6', marginTop:2, fontFamily:"'Playfair Display',serif" }}>
                  <span>Total</span>
                  <span>₹{order.totalPrice?.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Order Items ── */}
        <div style={{ background:'white', borderRadius:16, padding:'24px', boxShadow:'0 2px 8px rgba(0,0,0,0.06)', border:'1px solid #f0f0f0' }}>
          <h3 style={{ fontFamily:"'Playfair Display',serif", fontSize:17, color:'#0a4a2f', marginBottom:20, fontWeight:700 }}>
            🛍️ Items Ordered ({order.items?.length})
          </h3>
          <div>
            {order.items?.map((item, i) => (
              <div key={i} style={{ display:'flex', alignItems:'center', gap:18, padding:'16px 0', borderBottom: i < order.items.length - 1 ? '1px solid #f9fafb' : 'none' }}>
                <div style={{ width:76, height:76, borderRadius:14, overflow:'hidden', background:'#f0fdf4', flexShrink:0, border:'1.5px solid #e5e7eb' }}>
                  <img src={item.image} alt={item.name} style={{ width:'100%', height:'100%', objectFit:'cover' }}
                    onError={e => { e.target.onerror=null; e.target.src='https://placehold.co/76/e8f5ee/14784a?text=🌿' }} />
                </div>
                <div style={{ flex:1 }}>
                  <p style={{ fontWeight:600, fontSize:15, color:'#111', marginBottom:4, fontFamily:"'Playfair Display',serif" }}>{item.name}</p>
                  <p style={{ fontSize:13, color:'#9ca3af' }}>Qty: {item.quantity} × ₹{item.price?.toLocaleString('en-IN')} each</p>
                  {delivered && (
                    <button onClick={()=>navigate('/shop')} style={{ marginTop:8, background:'none', border:'1px solid #14784a', color:'#14784a', borderRadius:6, padding:'4px 12px', fontSize:12, cursor:'pointer', fontFamily:"'DM Sans',sans-serif", fontWeight:600 }}>
                      ⭐ Write a Review
                    </button>
                  )}
                </div>
                <p style={{ fontWeight:800, fontSize:17, color:'#0a4a2f', fontFamily:"'Playfair Display',serif", flexShrink:0 }}>
                  ₹{((item.price || 0) * (item.quantity || 1)).toLocaleString('en-IN')}
                </p>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div style={{ borderTop:'1px solid #f3f4f6', marginTop:20, paddingTop:20, display:'flex', gap:12, justifyContent:'flex-end', flexWrap:'wrap' }}>
            <Link to="/shop" style={{ padding:'11px 22px', background:'#f0fdf4', color:'#14784a', border:'1.5px solid #bbf7d0', borderRadius:10, fontWeight:600, fontSize:14, textDecoration:'none', display:'inline-flex', alignItems:'center', gap:6 }}>
              🌿 Continue Shopping
            </Link>
            {delivered && (
              <button onClick={()=>navigate('/shop')} style={{ padding:'11px 22px', background:'#0a4a2f', color:'white', border:'none', borderRadius:10, fontWeight:700, fontSize:14, cursor:'pointer', fontFamily:"'DM Sans',sans-serif" }}>
                🔄 Buy Again
              </button>
            )}
            <Link to="/orders" style={{ padding:'11px 22px', background:'#f3f4f6', color:'#374151', border:'none', borderRadius:10, fontWeight:600, fontSize:14, textDecoration:'none', display:'inline-flex', alignItems:'center', gap:6 }}>
              ← All Orders
            </Link>
          </div>
        </div>

        {/* ── Need Help ── */}
        <div style={{ background:'white', borderRadius:14, padding:'20px 24px', boxShadow:'0 2px 8px rgba(0,0,0,0.05)', border:'1px solid #f0f0f0', marginTop:20, display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:14 }}>
          <div style={{ display:'flex', gap:14, alignItems:'center' }}>
            <span style={{ fontSize:28 }}>💬</span>
            <div>
              <p style={{ fontWeight:700, fontSize:14, color:'#0a4a2f' }}>Need help with this order?</p>
              <p style={{ fontSize:13, color:'#9ca3af', marginTop:2 }}>Our eco-support team is here to assist you.</p>
            </div>
          </div>
          <Link to="/shop" style={{ background:'#0a4a2f', color:'white', padding:'10px 22px', borderRadius:10, fontWeight:600, fontSize:13, textDecoration:'none' }}>
            Contact Support
          </Link>
        </div>
      </div>
    </div>
  )
}
