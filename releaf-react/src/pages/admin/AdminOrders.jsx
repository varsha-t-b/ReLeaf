import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import Navbar from '../../components/Navbar'
import AdminSidebar from '../../components/AdminSidebar'
import api from '../../utils/api'

const STATUSES   = ['Pending','Processing','Shipped','Delivered','Cancelled']
const S_COLOR    = { Pending:'#d97706', Processing:'#2563eb', Shipped:'#7c3aed', Delivered:'#14784a', Cancelled:'#dc2626' }
const S_BG       = { Pending:'#fff8e1', Processing:'#eff6ff', Shipped:'#ede9fe', Delivered:'#f0fdf4', Cancelled:'#fef2f2' }
const S_ICON     = { Pending:'🕐', Processing:'⚙️', Shipped:'🚚', Delivered:'✅', Cancelled:'❌' }

export default function AdminOrders() {
  const navigate  = useNavigate()
  const [orders,   setOrders]   = useState([])
  const [loading,  setLoading]  = useState(true)
  const [filter,   setFilter]   = useState('All')
  const [search,   setSearch]   = useState('')
  const [selected, setSelected] = useState(null)
  const [updating, setUpdating] = useState(null)

  async function load() {
    setLoading(true)
    try { const r = await api.get('/orders'); setOrders(r.data) }
    catch { toast.error('Failed to load orders') }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  async function updateStatus(id, status) {
    setUpdating(id)
    try {
      await api.put(`/orders/${id}/status`, { status })
      toast.success(`Order marked as ${status}`)
      setOrders(prev => prev.map(o => o._id === id ? { ...o, status } : o))
      if (selected?._id === id) setSelected(s => ({ ...s, status }))
    } catch { toast.error('Failed to update status') }
    finally { setUpdating(null) }
  }

  const revenue = orders.filter(o => o.status !== 'Cancelled').reduce((a,o) => a + (o.totalPrice||0), 0)

  const displayed = orders.filter(o => {
    const s = search.toLowerCase()
    const matchFilter = filter === 'All' || o.status === filter
    const matchSearch = !s || o._id.toLowerCase().includes(s) || (o.user?.name||'').toLowerCase().includes(s) || (o.user?.email||'').toLowerCase().includes(s)
    return matchFilter && matchSearch
  })

  return (
    <div style={{ minHeight:'100vh', background:'#f3f4f6', fontFamily:"'DM Sans',sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');*{box-sizing:border-box;margin:0;padding:0;}.ord-tr:hover{background:#f9fafb!important;}`}</style>
      <Navbar />
      <div style={{ display:'flex' }}>
        <AdminSidebar />
        <main style={{ flex:1, padding:'36px 32px', overflowX:'hidden' }}>

          {/* Header */}
          <div style={{ marginBottom:28 }}>
            <p style={{ fontSize:12, fontWeight:700, color:'#14784a', letterSpacing:2, textTransform:'uppercase', marginBottom:4 }}>Manage</p>
            <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:28, color:'#0a4a2f', fontWeight:800 }}>Orders</h1>
            <p style={{ color:'#6b7280', fontSize:14, marginTop:4 }}>{orders.length} total · ₹{revenue.toLocaleString('en-IN')} revenue</p>
          </div>

          {/* Status Summary */}
          <div style={{ display:'flex', gap:10, marginBottom:24, flexWrap:'wrap' }}>
            {[['All', orders.length, '#6b7280', '#f3f4f6'], ...STATUSES.map(s => [s, orders.filter(o=>o.status===s).length, S_COLOR[s], S_BG[s]])].map(([s,n,color,bg]) => (
              <button key={s} onClick={() => setFilter(s)} style={{ padding:'10px 18px', borderRadius:50, border:`1.5px solid ${filter===s ? color : '#e5e7eb'}`, background:filter===s ? color : 'white', color:filter===s ? 'white' : color, fontSize:13, fontWeight:700, cursor:'pointer', fontFamily:"'DM Sans',sans-serif", transition:'all 0.15s', display:'flex', alignItems:'center', gap:6 }}>
                {S_ICON[s] || '🔢'} {s} <span style={{ background:filter===s?'rgba(255,255,255,0.25)':bg, borderRadius:50, padding:'1px 8px', fontSize:11 }}>{n}</span>
              </button>
            ))}
          </div>

          {/* Search */}
          <div style={{ marginBottom:20 }}>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="🔍 Search by Order ID, customer name or email…"
              style={{ padding:'10px 18px', border:'1.5px solid #e5e7eb', borderRadius:50, fontSize:13, fontFamily:"'DM Sans',sans-serif", outline:'none', background:'white', width:'100%', maxWidth:420 }} />
          </div>

          {/* Table */}
          <div style={{ background:'white', borderRadius:18, boxShadow:'0 2px 12px rgba(0,0,0,0.06)', border:'1px solid #f0f0f0', overflow:'hidden' }}>
            {loading ? (
              <div style={{ padding:80, textAlign:'center', color:'#9ca3af' }}>
                <div style={{ fontSize:44, display:'inline-block', animation:'spin 1.2s linear infinite' }}>🌿</div>
                <style>{`@keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}`}</style>
                <p style={{ marginTop:14 }}>Loading orders…</p>
              </div>
            ) : (
              <div style={{ overflowX:'auto' }}>
                <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
                  <thead>
                    <tr style={{ borderBottom:'2px solid #f3f4f6' }}>
                      {['Order ID','Customer','Items','Amount','Payment','Status','Date','Update'].map(h => (
                        <th key={h} style={{ padding:'12px 16px', textAlign:'left', color:'#9ca3af', fontWeight:700, fontSize:11, letterSpacing:0.5, textTransform:'uppercase', whiteSpace:'nowrap' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {displayed.map(o => (
                      <tr key={o._id} className="ord-tr" style={{ borderBottom:'1px solid #f9fafb', cursor:'pointer', transition:'background 0.15s' }}
                        onClick={() => setSelected(o)}>
                        <td style={{ padding:'13px 16px', fontFamily:'monospace', fontWeight:700, color:'#0a4a2f', fontSize:12 }}>#{o._id?.slice(-8).toUpperCase()}</td>
                        <td style={{ padding:'13px 16px' }}>
                          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                            <div style={{ width:32, height:32, borderRadius:'50%', background:'linear-gradient(135deg,#22c372,#0a4a2f)', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontSize:12, fontWeight:700, flexShrink:0 }}>
                              {(o.user?.name||'?')[0].toUpperCase()}
                            </div>
                            <div>
                              <div style={{ fontWeight:600, color:'#111', fontSize:13 }}>{o.user?.name || 'Guest'}</div>
                              <div style={{ fontSize:11, color:'#9ca3af' }}>{o.user?.email || '—'}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding:'13px 16px', color:'#6b7280' }}>{o.items?.length || 0}</td>
                        <td style={{ padding:'13px 16px', fontWeight:700, color:'#0a4a2f', fontFamily:"'Playfair Display',serif", fontSize:15 }}>₹{o.totalPrice?.toLocaleString('en-IN')}</td>
                        <td style={{ padding:'13px 16px', color:'#6b7280', textTransform:'uppercase', fontSize:11, fontWeight:600 }}>{o.paymentMethod || '—'}</td>
                        <td style={{ padding:'13px 16px' }}>
                          <span style={{ background:S_BG[o.status]||'#f3f4f6', color:S_COLOR[o.status]||'#374151', fontSize:11, fontWeight:700, padding:'5px 12px', borderRadius:50, whiteSpace:'nowrap' }}>
                            {S_ICON[o.status]} {o.status}
                          </span>
                        </td>
                        <td style={{ padding:'13px 16px', color:'#9ca3af', fontSize:12, whiteSpace:'nowrap' }}>
                          {new Date(o.createdAt).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'2-digit'})}
                        </td>
                        <td style={{ padding:'13px 16px' }} onClick={e=>e.stopPropagation()}>
                          <select value={o.status} onChange={e => updateStatus(o._id, e.target.value)} disabled={updating===o._id}
                            style={{ border:'1.5px solid #e5e7eb', borderRadius:8, padding:'6px 10px', fontSize:12, fontFamily:"'DM Sans',sans-serif", color:'#0a4a2f', cursor:'pointer', background:'white', outline:'none', opacity:updating===o._id?0.5:1 }}>
                            {STATUSES.map(s => <option key={s}>{s}</option>)}
                          </select>
                        </td>
                      </tr>
                    ))}
                    {displayed.length === 0 && (
                      <tr><td colSpan={8} style={{ padding:'60px', textAlign:'center', color:'#9ca3af' }}>
                        <p style={{ fontSize:36, marginBottom:12, opacity:0.4 }}>📦</p>
                        <p>No orders found</p>
                      </td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Order Detail Modal */}
      {selected && (
        <div onClick={e=>e.target===e.currentTarget&&setSelected(null)} style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.55)', backdropFilter:'blur(4px)', zIndex:500, display:'flex', alignItems:'center', justifyContent:'center', padding:'20px' }}>
          <div style={{ background:'white', borderRadius:20, width:'100%', maxWidth:580, maxHeight:'90vh', overflowY:'auto', boxShadow:'0 12px 60px rgba(0,0,0,0.25)', position:'relative' }}>
            <div style={{ padding:'22px 28px', borderBottom:'1px solid #f3f4f6', display:'flex', justifyContent:'space-between', alignItems:'center', position:'sticky', top:0, background:'white', zIndex:2 }}>
              <div>
                <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:19, color:'#0a4a2f', fontWeight:700 }}>Order #{selected._id?.slice(-8).toUpperCase()}</h2>
                <p style={{ color:'#9ca3af', fontSize:12, marginTop:2 }}>{new Date(selected.createdAt).toLocaleString('en-IN')}</p>
              </div>
              <button onClick={()=>setSelected(null)} style={{ background:'#f3f4f6', border:'none', width:32, height:32, borderRadius:'50%', cursor:'pointer', fontSize:15, fontWeight:700, color:'#6b7280' }}>✕</button>
            </div>
            <div style={{ padding:'22px 28px', display:'flex', flexDirection:'column', gap:16 }}>
              {/* Status */}
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:12 }}>
                <span style={{ background:S_BG[selected.status], color:S_COLOR[selected.status], fontSize:13, fontWeight:700, padding:'7px 18px', borderRadius:50 }}>
                  {S_ICON[selected.status]} {selected.status}
                </span>
                <select value={selected.status} onChange={e=>updateStatus(selected._id,e.target.value)} disabled={!!updating}
                  style={{ border:'1.5px solid #e5e7eb', borderRadius:10, padding:'8px 14px', fontSize:13, fontFamily:"'DM Sans',sans-serif", color:'#0a4a2f', cursor:'pointer', background:'white', outline:'none' }}>
                  {STATUSES.map(s=><option key={s}>{s}</option>)}
                </select>
              </div>
              {/* Customer */}
              <div style={{ background:'#f9fafb', borderRadius:12, padding:'16px 18px' }}>
                <p style={{ fontWeight:700, color:'#0a4a2f', fontSize:13, marginBottom:8 }}>👤 Customer</p>
                <p style={{ fontSize:13, color:'#4b5563', lineHeight:1.7 }}>{selected.user?.name}<br/>{selected.user?.email}</p>
              </div>
              {/* Address */}
              <div style={{ background:'#f9fafb', borderRadius:12, padding:'16px 18px' }}>
                <p style={{ fontWeight:700, color:'#0a4a2f', fontSize:13, marginBottom:8 }}>📍 Delivery Address</p>
                <p style={{ fontSize:13, color:'#4b5563', lineHeight:1.7 }}>
                  <strong>{selected.shippingAddress?.firstName} {selected.shippingAddress?.lastName}</strong><br/>
                  {selected.shippingAddress?.address}<br/>
                  {selected.shippingAddress?.city} – {selected.shippingAddress?.pin}<br/>
                  📞 {selected.shippingAddress?.phone}
                </p>
              </div>
              {/* Items */}
              <div style={{ background:'#f9fafb', borderRadius:12, padding:'16px 18px' }}>
                <p style={{ fontWeight:700, color:'#0a4a2f', fontSize:13, marginBottom:12 }}>🛒 Items ({selected.items?.length})</p>
                {selected.items?.map((item,i) => (
                  <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', fontSize:13, color:'#4b5563', padding:'8px 0', borderBottom:i<selected.items.length-1?'1px solid #f3f4f6':'' }}>
                    <span>{item.name} × {item.quantity}</span>
                    <span style={{ fontWeight:700, color:'#0a4a2f' }}>₹{(item.price * item.quantity)?.toLocaleString('en-IN')}</span>
                  </div>
                ))}
                <div style={{ display:'flex', justifyContent:'space-between', fontWeight:800, color:'#0a4a2f', marginTop:12, paddingTop:10, borderTop:'1px solid #e5e7eb', fontSize:16, fontFamily:"'Playfair Display',serif" }}>
                  <span>Total</span><span>₹{selected.totalPrice?.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
