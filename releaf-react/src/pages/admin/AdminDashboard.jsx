import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Navbar from '../../components/Navbar'
import AdminSidebar from '../../components/AdminSidebar'
import api from '../../utils/api'

const MONTHS    = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
const S_COLOR   = { Pending:'#d97706', Processing:'#2563eb', Shipped:'#7c3aed', Delivered:'#14784a', Cancelled:'#dc2626' }
const S_BG      = { Pending:'#fff8e1', Processing:'#eff6ff', Shipped:'#ede9fe', Delivered:'#f0fdf4', Cancelled:'#fef2f2' }
const S_ICON    = { Pending:'🕐', Processing:'⚙️', Shipped:'🚚', Delivered:'✅', Cancelled:'❌' }

export default function AdminDashboard() {
  const navigate = useNavigate()
  const [stats,    setStats]    = useState({ products:0, orders:0, revenue:0, users:0, pending:0, delivered:0, cancelled:0 })
  const [orders,   setOrders]   = useState([])
  const [products, setProducts] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [monthly,  setMonthly]  = useState(Array(12).fill(0))
  const [catData,  setCatData]  = useState([])

  useEffect(() => {
    Promise.all([api.get('/products'), api.get('/orders')]).then(([pr, or]) => {
      const allOrders   = or.data
      const allProducts = pr.data
      const thisYear    = new Date().getFullYear()

      // Monthly revenue
      const mon = Array(12).fill(0)
      allOrders.filter(o => o.status !== 'Cancelled').forEach(o => {
        const d = new Date(o.createdAt)
        if (d.getFullYear() === thisYear) mon[d.getMonth()] += o.totalPrice || 0
      })

      // Category breakdown
      const catMap = {}
      allProducts.forEach(p => {
        const c = p.categories?.[0] || 'Other'
        catMap[c] = (catMap[c] || 0) + 1
      })
      const catArr = Object.entries(catMap).sort((a,b) => b[1]-a[1])

      const revenue      = allOrders.filter(o => o.status !== 'Cancelled').reduce((a,o) => a + (o.totalPrice||0), 0)
      const uniqueUsers  = [...new Set(allOrders.map(o => (o.user?._id || o.user)).filter(Boolean))].length

      setStats({
        products:  allProducts.length,
        orders:    allOrders.length,
        revenue,
        users:     uniqueUsers,
        pending:   allOrders.filter(o => o.status === 'Pending').length,
        delivered: allOrders.filter(o => o.status === 'Delivered').length,
        cancelled: allOrders.filter(o => o.status === 'Cancelled').length,
        processing:allOrders.filter(o => o.status === 'Processing').length,
        shipped:   allOrders.filter(o => o.status === 'Shipped').length,
      })
      setOrders(allOrders.slice(0, 8))
      setProducts(allProducts.sort((a,b) => (b.rating||0) - (a.rating||0)).slice(0, 5))
      setMonthly(mon)
      setCatData(catArr)
    }).catch(console.error).finally(() => setLoading(false))
  }, [])

  const maxRev   = Math.max(...monthly, 1)
  const today    = new Date().getMonth()

  const STAT_CARDS = [
    { icon:'💰', label:'Total Revenue',    val:`₹${stats.revenue.toLocaleString('en-IN')}`,  sub:'+12% this month',            color:'#14784a', bg:'#f0fdf4', border:'#bbf7d0' },
    { icon:'📦', label:'Total Orders',     val:stats.orders,                                  sub:`${stats.pending} pending`,   color:'#2563eb', bg:'#eff6ff', border:'#bfdbfe' },
    { icon:'🌿', label:'Products Listed',  val:stats.products,                                sub:'across 7 categories',        color:'#047857', bg:'#ecfdf5', border:'#a7f3d0' },
    { icon:'👥', label:'Active Customers', val:stats.users,                                   sub:'from order history',         color:'#7c3aed', bg:'#f5f3ff', border:'#ddd6fe' },
    { icon:'✅', label:'Delivered',        val:stats.delivered,                               sub:'completed orders',           color:'#14784a', bg:'#f0fdf4', border:'#bbf7d0' },
    { icon:'❌', label:'Cancelled',        val:stats.cancelled,                               sub:'refunds pending',            color:'#dc2626', bg:'#fef2f2', border:'#fecaca' },
  ]

  return (
    <div style={{ minHeight:'100vh', background:'#f3f4f6', fontFamily:"'DM Sans',sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');*{box-sizing:border-box;margin:0;padding:0;}`}</style>
      <Navbar />
      <div style={{ display:'flex' }}>
        <AdminSidebar />
        <main style={{ flex:1, padding:'36px 32px', overflowX:'hidden' }}>

          {/* Header */}
          <div style={{ marginBottom:32 }}>
            <p style={{ fontSize:12, fontWeight:700, color:'#14784a', letterSpacing:2, textTransform:'uppercase', marginBottom:6 }}>Admin Panel</p>
            <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:30, color:'#0a4a2f', fontWeight:800, marginBottom:6 }}>Dashboard</h1>
            <p style={{ color:'#6b7280', fontSize:14 }}>
              {new Date().toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'long', year:'numeric' })}
            </p>
          </div>

          {/* Stat Cards */}
          {loading ? (
            <div style={{ textAlign:'center', padding:80, color:'#9ca3af' }}>
              <div style={{ fontSize:44, display:'inline-block', animation:'spin 1.2s linear infinite' }}>🌿</div>
              <style>{`@keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}`}</style>
              <p style={{ marginTop:14, fontSize:15 }}>Loading dashboard…</p>
            </div>
          ) : (
            <>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))', gap:16, marginBottom:28 }}>
                {STAT_CARDS.map(c => (
                  <div key={c.label} style={{ background:'white', borderRadius:16, padding:'20px 22px', boxShadow:'0 2px 8px rgba(0,0,0,0.06)', border:`1px solid ${c.border}`, display:'flex', flexDirection:'column', gap:12 }}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                      <div style={{ width:44, height:44, borderRadius:12, background:c.bg, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22 }}>{c.icon}</div>
                    </div>
                    <div>
                      <div style={{ fontFamily:"'Playfair Display',serif", fontSize:26, fontWeight:800, color:c.color, marginBottom:4 }}>{c.val}</div>
                      <div style={{ fontSize:13, fontWeight:600, color:'#374151', marginBottom:2 }}>{c.label}</div>
                      <div style={{ fontSize:11, color:'#9ca3af' }}>{c.sub}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Charts Row */}
              <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:20, marginBottom:24 }}>

                {/* Revenue Bar Chart */}
                <div style={{ background:'white', borderRadius:18, padding:'24px 28px', boxShadow:'0 2px 8px rgba(0,0,0,0.06)', border:'1px solid #f0f0f0' }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-end', marginBottom:28 }}>
                    <div>
                      <h3 style={{ fontFamily:"'Playfair Display',serif", fontSize:17, color:'#0a4a2f', marginBottom:4, fontWeight:700 }}>Monthly Revenue</h3>
                      <p style={{ fontSize:12, color:'#9ca3af' }}>Current year · ₹{stats.revenue.toLocaleString('en-IN')} total</p>
                    </div>
                    <span style={{ background:'#f0fdf4', color:'#14784a', fontSize:11, fontWeight:700, padding:'4px 12px', borderRadius:50 }}>2025–26</span>
                  </div>
                  <div style={{ display:'flex', alignItems:'flex-end', gap:8, height:140 }}>
                    {monthly.map((v, i) => {
                      const h = Math.max(4, Math.round((v / maxRev) * 120))
                      const isCur = i === today
                      return (
                        <div key={i} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:6 }}>
                          <div title={`₹${v.toLocaleString('en-IN')}`} style={{ width:'100%', height:h, borderRadius:'6px 6px 0 0', background: isCur ? 'linear-gradient(180deg,#22c372,#14784a)' : v > 0 ? 'linear-gradient(180deg,#a7f3d0,#6ee7b7)' : '#f3f4f6', transition:'height 0.4s ease', cursor:'pointer', position:'relative' }}>
                            {isCur && <div style={{ position:'absolute', top:-18, left:'50%', transform:'translateX(-50%)', background:'#0a4a2f', color:'white', fontSize:9, fontWeight:700, padding:'2px 6px', borderRadius:4, whiteSpace:'nowrap' }}>THIS MONTH</div>}
                          </div>
                          <span style={{ fontSize:9, color: isCur?'#0a4a2f':'#9ca3af', fontWeight: isCur?700:400 }}>{MONTHS[i]}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Category Breakdown */}
                <div style={{ background:'white', borderRadius:18, padding:'24px', boxShadow:'0 2px 8px rgba(0,0,0,0.06)', border:'1px solid #f0f0f0' }}>
                  <h3 style={{ fontFamily:"'Playfair Display',serif", fontSize:17, color:'#0a4a2f', marginBottom:4, fontWeight:700 }}>Products by Category</h3>
                  <p style={{ fontSize:12, color:'#9ca3af', marginBottom:20 }}>{stats.products} products total</p>
                  <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
                    {catData.map(([cat, count], i) => {
                      const pct   = Math.round((count / stats.products) * 100)
                      const COLORS = ['#14784a','#2563eb','#7c3aed','#d97706','#dc2626','#0891b2','#059669']
                      return (
                        <div key={cat}>
                          <div style={{ display:'flex', justifyContent:'space-between', fontSize:12, marginBottom:5 }}>
                            <span style={{ fontWeight:600, color:'#374151' }}>{cat}</span>
                            <span style={{ color:'#9ca3af' }}>{count} ({pct}%)</span>
                          </div>
                          <div style={{ background:'#f3f4f6', borderRadius:50, height:6, overflow:'hidden' }}>
                            <div style={{ width:`${pct}%`, height:'100%', background:COLORS[i % COLORS.length], borderRadius:50, transition:'width 0.6s ease' }} />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>

              {/* Order Status Summary */}
              <div style={{ background:'white', borderRadius:18, padding:'24px 28px', boxShadow:'0 2px 8px rgba(0,0,0,0.06)', border:'1px solid #f0f0f0', marginBottom:24 }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
                  <h3 style={{ fontFamily:"'Playfair Display',serif", fontSize:17, color:'#0a4a2f', fontWeight:700 }}>Order Status Breakdown</h3>
                  <Link to="/admin/orders" style={{ color:'#14784a', fontSize:13, fontWeight:600, textDecoration:'none', border:'1px solid #14784a', padding:'6px 16px', borderRadius:50 }}>Manage Orders →</Link>
                </div>
                <div style={{ display:'flex', gap:12, flexWrap:'wrap' }}>
                  {[['Pending',stats.pending],['Processing',stats.processing],['Shipped',stats.shipped],['Delivered',stats.delivered],['Cancelled',stats.cancelled]].map(([s,n]) => (
                    <div key={s} style={{ background:S_BG[s], borderRadius:14, padding:'16px 22px', flex:1, minWidth:120, textAlign:'center', border:`1px solid ${S_BG[s]}` }}>
                      <div style={{ fontSize:24, marginBottom:8 }}>{S_ICON[s]}</div>
                      <div style={{ fontFamily:"'Playfair Display',serif", fontSize:24, fontWeight:800, color:S_COLOR[s], marginBottom:4 }}>{n}</div>
                      <div style={{ fontSize:12, fontWeight:600, color:S_COLOR[s] }}>{s}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Orders Table */}
              <div style={{ background:'white', borderRadius:18, padding:'24px 28px', boxShadow:'0 2px 8px rgba(0,0,0,0.06)', border:'1px solid #f0f0f0', marginBottom:24 }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
                  <h3 style={{ fontFamily:"'Playfair Display',serif", fontSize:17, color:'#0a4a2f', fontWeight:700 }}>Recent Orders</h3>
                  <Link to="/admin/orders" style={{ color:'#14784a', fontSize:13, fontWeight:600, textDecoration:'none' }}>View All →</Link>
                </div>
                <div style={{ overflowX:'auto' }}>
                  <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
                    <thead>
                      <tr style={{ borderBottom:'2px solid #f3f4f6' }}>
                        {['Order ID','Customer','Items','Amount','Status','Date'].map(h => (
                          <th key={h} style={{ padding:'10px 14px', textAlign:'left', color:'#9ca3af', fontWeight:700, fontSize:11, letterSpacing:0.5, textTransform:'uppercase', whiteSpace:'nowrap' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((o,i) => (
                        <tr key={o._id} onClick={() => navigate('/admin/orders')} style={{ borderBottom:'1px solid #f9fafb', cursor:'pointer', transition:'background 0.15s' }}
                          onMouseOver={e => e.currentTarget.style.background='#f9fafb'}
                          onMouseOut={e  => e.currentTarget.style.background=''}>
                          <td style={{ padding:'12px 14px', fontFamily:'monospace', fontWeight:700, color:'#0a4a2f', fontSize:12 }}>#{o._id?.slice(-8).toUpperCase()}</td>
                          <td style={{ padding:'12px 14px' }}>
                            <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                              <div style={{ width:30, height:30, borderRadius:'50%', background:'linear-gradient(135deg,#22c372,#14784a)', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontSize:12, fontWeight:700, flexShrink:0 }}>
                                {(o.user?.name||'?')[0].toUpperCase()}
                              </div>
                              <div>
                                <div style={{ fontWeight:600, color:'#111', fontSize:13 }}>{o.user?.name || 'Guest'}</div>
                                <div style={{ fontSize:11, color:'#9ca3af' }}>{o.user?.email || '—'}</div>
                              </div>
                            </div>
                          </td>
                          <td style={{ padding:'12px 14px', color:'#6b7280' }}>{o.items?.length || 0} item{o.items?.length !== 1 ? 's':''}</td>
                          <td style={{ padding:'12px 14px', fontWeight:700, color:'#0a4a2f', fontFamily:"'Playfair Display',serif", fontSize:15 }}>₹{o.totalPrice?.toLocaleString('en-IN')}</td>
                          <td style={{ padding:'12px 14px' }}>
                            <span style={{ background:S_BG[o.status]||'#f3f4f6', color:S_COLOR[o.status]||'#374151', fontSize:11, fontWeight:700, padding:'4px 12px', borderRadius:50 }}>
                              {S_ICON[o.status]} {o.status}
                            </span>
                          </td>
                          <td style={{ padding:'12px 14px', color:'#9ca3af', fontSize:12 }}>{new Date(o.createdAt).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'2-digit'})}</td>
                        </tr>
                      ))}
                      {orders.length === 0 && <tr><td colSpan={6} style={{ padding:'40px', textAlign:'center', color:'#9ca3af' }}>No orders yet</td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Top Products */}
              <div style={{ background:'white', borderRadius:18, padding:'24px 28px', boxShadow:'0 2px 8px rgba(0,0,0,0.06)', border:'1px solid #f0f0f0' }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
                  <h3 style={{ fontFamily:"'Playfair Display',serif", fontSize:17, color:'#0a4a2f', fontWeight:700 }}>Top Rated Products</h3>
                  <Link to="/admin/products" style={{ color:'#14784a', fontSize:13, fontWeight:600, textDecoration:'none' }}>Manage Products →</Link>
                </div>
                <div style={{ display:'flex', flexDirection:'column', gap:0 }}>
                  {products.map((p, i) => (
                    <div key={p._id} style={{ display:'flex', alignItems:'center', gap:16, padding:'14px 0', borderBottom: i<products.length-1?'1px solid #f9fafb':'none' }}>
                      <div style={{ width:28, height:28, borderRadius:8, background: i===0?'#fef3c7':i===1?'#f3f4f6':i===2?'#fef3c7':'#f9fafb', display:'flex', alignItems:'center', justifyContent:'center', fontSize:13, fontWeight:800, color: i===0?'#d97706':i===1?'#9ca3af':'#92400e', flexShrink:0 }}>
                        {i+1}
                      </div>
                      <div style={{ width:44, height:44, borderRadius:10, overflow:'hidden', background:'#f0fdf4', flexShrink:0 }}>
                        <img src={p.image} alt={p.name} style={{ width:'100%', height:'100%', objectFit:'cover' }}
                          onError={e => { e.target.onerror=null; e.target.src='https://placehold.co/44/e8f5ee/14784a?text=🌿' }} />
                      </div>
                      <div style={{ flex:1, minWidth:0 }}>
                        <p style={{ fontWeight:600, fontSize:14, color:'#111', marginBottom:2, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{p.name}</p>
                        <p style={{ fontSize:11, color:'#9ca3af' }}>{p.categories?.[0]} · Stock: {p.stock || 0}</p>
                      </div>
                      <div style={{ textAlign:'right', flexShrink:0 }}>
                        <p style={{ fontFamily:"'Playfair Display',serif", fontWeight:700, color:'#0a4a2f', fontSize:15 }}>₹{p.price?.toLocaleString('en-IN')}</p>
                        <p style={{ color:'#f59e0b', fontSize:11 }}>{'★'.repeat(Math.round(p.rating||0))}{'☆'.repeat(5-Math.round(p.rating||0))}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  )
}
