import { useState, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { useNavigate, Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import api from '../utils/api'
import toast from 'react-hot-toast'
import { logoutUser } from '../redux/userSlice'
import { clearCart } from '../redux/cartSlice'

const TABS = [
  { key:'overview',  icon:'🏠', label:'Overview'         },
  { key:'info',      icon:'👤', label:'Personal Info'    },
  { key:'addresses', icon:'📍', label:'My Addresses'     },
  { key:'orders',    icon:'📦', label:'My Orders'        },
  { key:'wishlist',  icon:'❤️', label:'Wishlist'         },
  { key:'security',  icon:'🔒', label:'Login & Security' },
]

const STATUS_COLOR = { Pending:'#d97706', Processing:'#2563eb', Shipped:'#7c3aed', Delivered:'#16a34a', Cancelled:'#dc2626' }
const STATUS_BG    = { Pending:'#fff8e1', Processing:'#eff6ff', Shipped:'#ede9fe', Delivered:'#f0fdf4', Cancelled:'#fef2f2' }

export default function ProfilePage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const user     = useSelector(s => s.user.currentUser)
  const wishlist = useSelector(s => s.wishlist?.items || [])

  const [tab, setTab] = useState('overview')

  /* ── Personal Info ── */
  const [name,   setName]   = useState(user?.name  || '')
  const [email,  setEmail]  = useState(user?.email || '')
  const [phone,  setPhone]  = useState(user?.phone || '')
  const [gender, setGender] = useState(user?.gender || '')
  const [dob,    setDob]    = useState(user?.dob   || '')
  const [saving, setSaving] = useState(false)

  /* ── Password ── */
  const [curPass,   setCurPass]   = useState('')
  const [newPass,   setNewPass]   = useState('')
  const [confPass,  setConfPass]  = useState('')
  const [secSaving, setSecSaving] = useState(false)
  const [showCur,   setShowCur]   = useState(false)
  const [showNew,   setShowNew]   = useState(false)

  /* ── Addresses ── */
  const [addresses, setAddresses] = useState([
    { id:1, tag:'Home',   line1:'', city:'', state:'', pin:'', phone:'', default:true  },
    { id:2, tag:'Office', line1:'', city:'', state:'', pin:'', phone:'', default:false },
  ])
  const [editAddr, setEditAddr] = useState(null)
  const [addrForm, setAddrForm] = useState({ tag:'Home', line1:'', city:'', state:'', pin:'', phone:'' })

  /* ── Orders ── */
  const [orders,  setOrders]  = useState([])
  const [ordLoad, setOrdLoad] = useState(false)

  useEffect(() => {
    if (tab === 'orders' || tab === 'overview') {
      setOrdLoad(true)
      api.get('/orders/myorders').then(r => setOrders(r.data)).catch(()=>{}).finally(()=>setOrdLoad(false))
    }
  }, [tab])

  async function saveInfo() {
    if (!name || !email) { toast.error('Name and email are required'); return }
    setSaving(true)
    try {
      await api.put('/auth/profile', { name, email, phone, gender, dob })
      toast.success('Profile updated ✅')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed')
    } finally { setSaving(false) }
  }

  async function savePassword() {
    if (!curPass || !newPass || !confPass) { toast.error('Fill all password fields'); return }
    if (newPass !== confPass) { toast.error('Passwords do not match'); return }
    if (newPass.length < 6)   { toast.error('Password must be 6+ chars'); return }
    setSecSaving(true)
    try {
      await api.put('/auth/profile', { currentPassword: curPass, newPassword: newPass })
      toast.success('Password changed ✅')
      setCurPass(''); setNewPass(''); setConfPass('')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password update failed')
    } finally { setSecSaving(false) }
  }

  async function handleLogout() {
    await dispatch(logoutUser())
    dispatch(clearCart())
    toast('Logged out! 👋', { icon:'🌿' })
    navigate('/')
  }

  const passStrength = p => p.length === 0 ? 0 : p.length < 4 ? 1 : p.length < 6 ? 2 : p.length < 10 ? 3 : 4
  const passLabel    = s => ['','Weak','Fair','Good','Strong'][s]
  const passBarColor = s => ['','#ef4444','#f59e0b','#3b82f6','#14784a'][s]

  const inp = { width:'100%', padding:'12px 14px', border:'1.5px solid #e5e7eb', borderRadius:10, fontSize:14, fontFamily:"'DM Sans',sans-serif", outline:'none', background:'#f9fafb', color:'#111', marginBottom:16, boxSizing:'border-box', transition:'border-color 0.2s' }
  const lbl = { fontSize:12, fontWeight:600, color:'#374151', display:'block', marginBottom:6 }
  const btn = (bg='#0a4a2f', color='white') => ({ padding:'12px 26px', background:bg, color, border:'none', borderRadius:10, fontWeight:700, fontSize:14, cursor:'pointer', fontFamily:"'DM Sans',sans-serif", transition:'opacity 0.2s' })

  const completedOrders  = orders.filter(o => o.status === 'Delivered').length
  const pendingOrders    = orders.filter(o => ['Pending','Processing','Shipped'].includes(o.status)).length
  const totalSpent       = orders.filter(o => o.status !== 'Cancelled').reduce((a,o) => a + (o.totalPrice||0), 0)

  return (
    <div style={{ minHeight:'100vh', background:'#f3f4f6', fontFamily:"'DM Sans',sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');
        * { box-sizing:border-box; margin:0; padding:0; }
        .tab-btn { display:flex; align-items:center; gap:12px; width:100%; padding:13px 20px; border:none; background:white; font-family:'DM Sans',sans-serif; font-size:14px; cursor:pointer; transition:all 0.15s; text-align:left; border-left:3px solid transparent; }
        .tab-btn.active { background:#f0fdf4; color:#0a4a2f; border-left-color:#0a4a2f; font-weight:700; }
        .tab-btn:not(.active) { color:#6b7280; font-weight:500; }
        .tab-btn:not(.active):hover { background:#f9fafb; color:#374151; }
        .stat-card { background:white; border-radius:14px; padding:20px; text-align:center; box-shadow:0 2px 8px rgba(0,0,0,0.05); border:1px solid #f0f0f0; }
        .order-row { border:1.5px solid #e5e7eb; border-radius:12px; padding:18px 20px; cursor:pointer; transition:all 0.2s; }
        .order-row:hover { border-color:#0a4a2f; box-shadow:0 4px 16px rgba(0,0,0,0.08); }
        .addr-card { border:1.5px solid #e5e7eb; border-radius:14px; padding:20px; transition:border-color 0.2s; }
        .addr-card.default { border-color:#0a4a2f; background:#f0fdf4; }
      `}</style>
      <Navbar />

      <div style={{ maxWidth:1100, margin:'0 auto', padding:'32px 20px', display:'grid', gridTemplateColumns:'260px 1fr', gap:24, alignItems:'start' }}>

        {/* ── LEFT SIDEBAR ── */}
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>

          {/* Avatar Card */}
          <div style={{ background:'linear-gradient(135deg,#052e16,#0a4a2f)', borderRadius:20, padding:'30px 20px 24px', textAlign:'center', boxShadow:'0 4px 20px rgba(10,74,47,0.25)' }}>
            <div style={{ width:80, height:80, borderRadius:'50%', background:'linear-gradient(135deg,#22c372,#14784a)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:34, color:'white', fontWeight:800, margin:'0 auto 14px', border:'3px solid rgba(255,255,255,0.2)', boxShadow:'0 4px 16px rgba(0,0,0,0.2)' }}>
              {user?.name?.[0]?.toUpperCase() || '?'}
            </div>
            <h3 style={{ fontFamily:"'Playfair Display',serif", fontSize:18, color:'white', marginBottom:4, fontWeight:700 }}>{user?.name}</h3>
            <p style={{ color:'rgba(255,255,255,0.6)', fontSize:13, marginBottom:14, wordBreak:'break-all' }}>{user?.email}</p>
            {user?.isAdmin && (
              <span style={{ background:'#fef3c7', color:'#d97706', fontSize:11, fontWeight:700, padding:'3px 12px', borderRadius:50 }}>⚙️ Admin</span>
            )}
            <div style={{ borderTop:'1px solid rgba(255,255,255,0.12)', marginTop:16, paddingTop:16, display:'flex', justifyContent:'center', gap:24 }}>
              <div style={{ textAlign:'center' }}>
                <div style={{ fontFamily:"'Playfair Display',serif", fontSize:20, color:'white', fontWeight:700 }}>{orders.length}</div>
                <div style={{ fontSize:10, color:'rgba(255,255,255,0.5)', marginTop:2, letterSpacing:0.5 }}>ORDERS</div>
              </div>
              <div style={{ textAlign:'center' }}>
                <div style={{ fontFamily:"'Playfair Display',serif", fontSize:20, color:'white', fontWeight:700 }}>{wishlist.length}</div>
                <div style={{ fontSize:10, color:'rgba(255,255,255,0.5)', marginTop:2, letterSpacing:0.5 }}>WISHLIST</div>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div style={{ background:'white', borderRadius:18, overflow:'hidden', boxShadow:'0 2px 10px rgba(0,0,0,0.06)', border:'1px solid #f0f0f0' }}>
            {TABS.map(t => (
              <button key={t.key} className={`tab-btn ${tab===t.key?'active':''}`} onClick={() => setTab(t.key)}>
                <span style={{ fontSize:16 }}>{t.icon}</span>
                <span>{t.label}</span>
              </button>
            ))}
            <div style={{ borderTop:'1px solid #f3f4f6' }}>
              <button onClick={handleLogout} className="tab-btn" style={{ color:'#ef4444', borderLeftColor:'transparent' }}
                onMouseOver={e => e.currentTarget.style.background='#fef2f2'}
                onMouseOut={e  => e.currentTarget.style.background='white'}>
                <span style={{ fontSize:16 }}>🚪</span>
                <span style={{ fontWeight:600 }}>Logout</span>
              </button>
            </div>
          </div>

          {/* Quick Links */}
          <div style={{ background:'white', borderRadius:18, padding:'16px 20px', boxShadow:'0 2px 8px rgba(0,0,0,0.05)', border:'1px solid #f0f0f0' }}>
            <p style={{ fontSize:10, fontWeight:700, color:'#9ca3af', letterSpacing:2, textTransform:'uppercase', marginBottom:12 }}>Quick Links</p>
            {[['🛒','Cart','/cart'],['❤️','Wishlist','/wishlist'],['📦','Track Order','/orders'],['🛍️','Shop','/shop']].map(([icon,label,to]) => (
              <Link key={to} to={to} style={{ display:'flex', alignItems:'center', gap:10, padding:'9px 4px', color:'#374151', textDecoration:'none', fontSize:14, borderBottom:'1px solid #f9fafb', transition:'color 0.15s' }}
                onMouseOver={e => e.currentTarget.style.color='#0a4a2f'}
                onMouseOut={e  => e.currentTarget.style.color='#374151'}>
                <span>{icon}</span> {label}
              </Link>
            ))}
          </div>
        </div>

        {/* ── RIGHT CONTENT ── */}
        <div style={{ background:'white', borderRadius:18, padding:'32px', boxShadow:'0 2px 10px rgba(0,0,0,0.06)', border:'1px solid #f0f0f0', minHeight:500 }}>

          {/* ── OVERVIEW ── */}
          {tab === 'overview' && (
            <>
              <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:22, color:'#0a4a2f', marginBottom:4, fontWeight:700 }}>
                Hello, {user?.name?.split(' ')[0]}! 👋
              </h2>
              <p style={{ color:'#9ca3af', fontSize:14, marginBottom:28 }}>
                Member since {new Date(user?.createdAt || Date.now()).toLocaleDateString('en-IN', { month:'long', year:'numeric' })}
              </p>

              {/* Stats Row */}
              <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, marginBottom:32 }}>
                {[
                  { icon:'📦', label:'Total Orders',  val:orders.length,                            color:'#3b82f6', bg:'#eff6ff' },
                  { icon:'✅', label:'Delivered',      val:completedOrders,                          color:'#14784a', bg:'#f0fdf4' },
                  { icon:'🚚', label:'In Progress',    val:pendingOrders,                            color:'#7c3aed', bg:'#ede9fe' },
                  { icon:'💚', label:'Total Spent',    val:`₹${totalSpent.toLocaleString('en-IN')}`, color:'#0a4a2f', bg:'#f0fdf4' },
                ].map(s => (
                  <div key={s.label} className="stat-card">
                    <div style={{ width:44, height:44, borderRadius:12, background:s.bg, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, margin:'0 auto 12px' }}>{s.icon}</div>
                    <div style={{ fontFamily:"'Playfair Display',serif", fontSize:20, fontWeight:700, color:s.color, marginBottom:4 }}>{s.val}</div>
                    <div style={{ fontSize:11, color:'#9ca3af', fontWeight:600, letterSpacing:0.5 }}>{s.label}</div>
                  </div>
                ))}
              </div>

              {/* Profile Completion */}
              <div style={{ background:'#f9fafb', borderRadius:14, padding:'20px 22px', marginBottom:28, border:'1px solid #f0f0f0' }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:10 }}>
                  <span style={{ fontWeight:700, fontSize:14, color:'#0a4a2f' }}>Profile Completion</span>
                  <span style={{ fontWeight:700, fontSize:14, color:'#14784a' }}>
                    {Math.round([user?.name,user?.email,user?.phone,user?.gender,user?.dob].filter(Boolean).length / 5 * 100)}%
                  </span>
                </div>
                <div style={{ background:'#e5e7eb', borderRadius:50, height:8, overflow:'hidden' }}>
                  <div style={{ background:'linear-gradient(90deg,#22c372,#14784a)', height:'100%', borderRadius:50, width:`${Math.round([user?.name,user?.email,user?.phone,user?.gender,user?.dob].filter(Boolean).length / 5 * 100)}%`, transition:'width 0.6s ease' }} />
                </div>
                {(!user?.phone || !user?.gender) && (
                  <button onClick={() => setTab('info')} style={{ marginTop:12, background:'none', border:'none', color:'#14784a', fontSize:13, fontWeight:600, cursor:'pointer', padding:0, fontFamily:"'DM Sans',sans-serif" }}>
                    Complete your profile →
                  </button>
                )}
              </div>

              {/* Recent Orders */}
              <div>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
                  <h3 style={{ fontFamily:"'Playfair Display',serif", fontSize:17, color:'#0a4a2f', fontWeight:700 }}>Recent Orders</h3>
                  <button onClick={() => setTab('orders')} style={{ background:'none', border:'none', color:'#14784a', fontSize:13, fontWeight:600, cursor:'pointer', fontFamily:"'DM Sans',sans-serif" }}>View All →</button>
                </div>
                {ordLoad ? (
                  <div style={{ textAlign:'center', padding:32, color:'#9ca3af', fontSize:14 }}>Loading…</div>
                ) : orders.length === 0 ? (
                  <div style={{ textAlign:'center', padding:'32px 20px', background:'#f9fafb', borderRadius:12, border:'1.5px dashed #e5e7eb' }}>
                    <p style={{ fontSize:36, marginBottom:10 }}>📦</p>
                    <p style={{ color:'#9ca3af', fontSize:14, marginBottom:16 }}>No orders yet.</p>
                    <Link to="/shop" style={{ background:'#0a4a2f', color:'white', padding:'10px 24px', borderRadius:50, fontWeight:700, fontSize:13, textDecoration:'none' }}>Start Shopping 🌿</Link>
                  </div>
                ) : (
                  <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                    {orders.slice(0,3).map(order => (
                      <div key={order._id} className="order-row" onClick={() => navigate(`/orders/${order._id}`)}>
                        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:8 }}>
                          <div style={{ display:'flex', gap:20 }}>
                            <div>
                              <p style={{ fontSize:10, color:'#9ca3af', fontWeight:700, letterSpacing:1 }}>ORDER</p>
                              <p style={{ fontSize:13, fontWeight:700, color:'#0a4a2f', fontFamily:'monospace' }}>#{order._id?.slice(-8).toUpperCase()}</p>
                            </div>
                            <div>
                              <p style={{ fontSize:10, color:'#9ca3af', fontWeight:700, letterSpacing:1 }}>DATE</p>
                              <p style={{ fontSize:13, color:'#374151' }}>{new Date(order.createdAt).toLocaleDateString('en-IN',{day:'numeric',month:'short'})}</p>
                            </div>
                            <div>
                              <p style={{ fontSize:10, color:'#9ca3af', fontWeight:700, letterSpacing:1 }}>TOTAL</p>
                              <p style={{ fontSize:14, fontWeight:700, color:'#0a4a2f' }}>₹{order.totalPrice?.toLocaleString('en-IN')}</p>
                            </div>
                          </div>
                          <span style={{ background:STATUS_BG[order.status]||'#f3f4f6', color:STATUS_COLOR[order.status]||'#374151', fontSize:12, fontWeight:700, padding:'4px 12px', borderRadius:50 }}>{order.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {/* ── PERSONAL INFO ── */}
          {tab === 'info' && (
            <>
              <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:22, color:'#0a4a2f', marginBottom:4, fontWeight:700 }}>Personal Information</h2>
              <p style={{ color:'#9ca3af', fontSize:14, marginBottom:28 }}>Manage your name, email and profile details.</p>

              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
                <div>
                  <label style={lbl}>Full Name *</label>
                  <input value={name} onChange={e=>setName(e.target.value)} style={inp} placeholder="Your full name"
                    onFocus={e=>e.target.style.borderColor='#0a4a2f'} onBlur={e=>e.target.style.borderColor='#e5e7eb'} />
                </div>
                <div>
                  <label style={lbl}>Email Address *</label>
                  <input value={email} onChange={e=>setEmail(e.target.value)} type="email" style={inp} placeholder="you@example.com"
                    onFocus={e=>e.target.style.borderColor='#0a4a2f'} onBlur={e=>e.target.style.borderColor='#e5e7eb'} />
                </div>
                <div>
                  <label style={lbl}>Mobile Number</label>
                  <div style={{ position:'relative' }}>
                    <span style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', fontSize:13, color:'#6b7280', marginTop:-8 }}>+91</span>
                    <input value={phone} onChange={e=>setPhone(e.target.value)} type="tel" style={{ ...inp, paddingLeft:42 }} placeholder="9XXXXXXXXX"
                      onFocus={e=>e.target.style.borderColor='#0a4a2f'} onBlur={e=>e.target.style.borderColor='#e5e7eb'} />
                  </div>
                </div>
                <div>
                  <label style={lbl}>Gender</label>
                  <select value={gender} onChange={e=>setGender(e.target.value)} style={{ ...inp, cursor:'pointer' }}>
                    <option value="">Select gender</option>
                    <option>Male</option><option>Female</option><option>Other</option><option>Prefer not to say</option>
                  </select>
                </div>
                <div>
                  <label style={lbl}>Date of Birth</label>
                  <input value={dob} onChange={e=>setDob(e.target.value)} type="date" style={inp}
                    onFocus={e=>e.target.style.borderColor='#0a4a2f'} onBlur={e=>e.target.style.borderColor='#e5e7eb'} />
                </div>
              </div>

              <div style={{ display:'flex', gap:12, marginTop:8 }}>
                <button onClick={saveInfo} disabled={saving} style={{ ...btn(), opacity:saving?0.7:1 }}>
                  {saving ? '⏳ Saving…' : '✅ Save Changes'}
                </button>
                <button onClick={()=>{setName(user?.name||'');setEmail(user?.email||'');setPhone('');setGender('');setDob('')}}
                  style={{ ...btn('#f3f4f6','#374151') }}>Reset</button>
              </div>
            </>
          )}

          {/* ── ADDRESSES ── */}
          {tab === 'addresses' && (
            <>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
                <div>
                  <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:22, color:'#0a4a2f', marginBottom:4, fontWeight:700 }}>My Addresses</h2>
                  <p style={{ color:'#9ca3af', fontSize:14 }}>Saved delivery addresses for faster checkout.</p>
                </div>
                <button onClick={()=>{setEditAddr('new');setAddrForm({tag:'Home',line1:'',city:'',state:'',pin:'',phone:''})}}
                  style={{ ...btn(), padding:'10px 20px', fontSize:13 }}>+ Add Address</button>
              </div>

              {editAddr && (
                <div style={{ background:'#f0fdf4', border:'1.5px solid #bbf7d0', borderRadius:16, padding:24, marginBottom:24 }}>
                  <h3 style={{ fontFamily:"'Playfair Display',serif", fontSize:17, color:'#0a4a2f', marginBottom:18 }}>
                    {editAddr==='new' ? '📍 Add New Address' : '✏️ Edit Address'}
                  </h3>
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
                    {[
                      { lbl:'Address Type', field:'tag', type:'select', opts:['Home','Office','Other'] },
                      { lbl:'Phone Number', field:'phone', type:'tel', ph:'10-digit mobile' },
                      { lbl:'Flat / House / Street', field:'line1', type:'text', ph:'e.g. 42B, Rose Garden Colony', full:true },
                      { lbl:'City', field:'city', type:'text', ph:'Mumbai' },
                      { lbl:'State', field:'state', type:'text', ph:'Maharashtra' },
                      { lbl:'PIN Code', field:'pin', type:'text', ph:'400001', maxLen:6 },
                    ].map(f => (
                      <div key={f.field} style={{ gridColumn:f.full?'1/-1':'auto' }}>
                        <label style={lbl}>{f.lbl}</label>
                        {f.type==='select'
                          ? <select value={addrForm[f.field]} onChange={e=>setAddrForm({...addrForm,[f.field]:e.target.value})} style={{ ...inp, marginBottom:0, cursor:'pointer' }}>
                              {f.opts.map(o=><option key={o}>{o}</option>)}
                            </select>
                          : <input value={addrForm[f.field]} onChange={e=>setAddrForm({...addrForm,[f.field]:e.target.value})} type={f.type} style={{ ...inp, marginBottom:0 }} placeholder={f.ph} maxLength={f.maxLen}
                              onFocus={e=>e.target.style.borderColor='#0a4a2f'} onBlur={e=>e.target.style.borderColor='#e5e7eb'} />
                        }
                      </div>
                    ))}
                  </div>
                  <div style={{ display:'flex', gap:10, marginTop:20 }}>
                    <button onClick={()=>{
                      if (!addrForm.line1||!addrForm.city||!addrForm.pin) { toast.error('Fill required fields'); return }
                      if (editAddr==='new') setAddresses(a=>[...a,{...addrForm,id:Date.now(),default:a.length===0}])
                      else setAddresses(a=>a.map(x=>x.id===editAddr?{...x,...addrForm}:x))
                      setEditAddr(null); toast.success('Address saved! ✅')
                    }} style={{ ...btn(), padding:'10px 22px' }}>Save Address</button>
                    <button onClick={()=>setEditAddr(null)} style={{ ...btn('#f3f4f6','#374151'), padding:'10px 18px' }}>Cancel</button>
                  </div>
                </div>
              )}

              <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
                {addresses.length === 0 && (
                  <div style={{ textAlign:'center', padding:40, background:'#f9fafb', borderRadius:14, border:'1.5px dashed #e5e7eb' }}>
                    <p style={{ fontSize:40, marginBottom:10 }}>📍</p>
                    <p style={{ color:'#9ca3af', fontSize:15 }}>No addresses saved yet.</p>
                  </div>
                )}
                {addresses.map(addr => (
                  <div key={addr.id} className={`addr-card ${addr.default?'default':''}`}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                      <div style={{ flex:1 }}>
                        <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:10 }}>
                          <span style={{ fontSize:18 }}>{addr.tag==='Home'?'🏠':addr.tag==='Office'?'🏢':'📍'}</span>
                          <span style={{ background:addr.tag==='Home'?'#dbeafe':addr.tag==='Office'?'#fef3c7':'#f3f4f6', color:addr.tag==='Home'?'#1e40af':addr.tag==='Office'?'#d97706':'#374151', fontSize:11, fontWeight:700, padding:'2px 10px', borderRadius:50 }}>{addr.tag}</span>
                          {addr.default && <span style={{ background:'#dcfce7', color:'#16a34a', fontSize:11, fontWeight:600, padding:'2px 10px', borderRadius:50 }}>✓ Default</span>}
                        </div>
                        {addr.line1 ? (
                          <p style={{ color:'#374151', fontSize:14, lineHeight:1.8, margin:0 }}>
                            {addr.line1}<br/>
                            {addr.city}{addr.state?`, ${addr.state}`:''} – {addr.pin}
                            {addr.phone && <><br/>📞 +91 {addr.phone}</>}
                          </p>
                        ) : (
                          <p style={{ color:'#9ca3af', fontSize:14, fontStyle:'italic' }}>No address filled — click Edit to add.</p>
                        )}
                      </div>
                      <div style={{ display:'flex', gap:8, flexShrink:0, marginLeft:16 }}>
                        <button onClick={()=>{setEditAddr(addr.id);setAddrForm({tag:addr.tag,line1:addr.line1,city:addr.city,state:addr.state,pin:addr.pin,phone:addr.phone})}}
                          style={{ background:'#f3f4f6', color:'#374151', border:'none', borderRadius:8, padding:'7px 14px', fontSize:12, fontWeight:600, cursor:'pointer', fontFamily:"'DM Sans',sans-serif" }}>Edit</button>
                        {!addr.default && (
                          <>
                            <button onClick={()=>setAddresses(a=>a.map(x=>({...x,default:x.id===addr.id})))}
                              style={{ background:'#f0fdf4', color:'#16a34a', border:'1px solid #bbf7d0', borderRadius:8, padding:'7px 14px', fontSize:12, fontWeight:600, cursor:'pointer', fontFamily:"'DM Sans',sans-serif" }}>Set Default</button>
                            <button onClick={()=>setAddresses(a=>a.filter(x=>x.id!==addr.id))}
                              style={{ background:'#fef2f2', color:'#dc2626', border:'1px solid #fecaca', borderRadius:8, padding:'7px 12px', fontSize:13, cursor:'pointer' }}>🗑️</button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* ── MY ORDERS ── */}
          {tab === 'orders' && (
            <>
              <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:22, color:'#0a4a2f', marginBottom:4, fontWeight:700 }}>My Orders</h2>
              <p style={{ color:'#9ca3af', fontSize:14, marginBottom:24 }}>Track, manage and re-order your purchases.</p>

              {ordLoad ? (
                <div style={{ textAlign:'center', padding:60, color:'#9ca3af' }}>
                  <div style={{ fontSize:32, display:'inline-block', animation:'spin 1.2s linear infinite' }}>🌿</div>
                  <style>{`@keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}`}</style>
                  <p style={{ marginTop:12 }}>Loading orders…</p>
                </div>
              ) : orders.length === 0 ? (
                <div style={{ textAlign:'center', padding:48, background:'#f9fafb', borderRadius:14, border:'1.5px dashed #e5e7eb' }}>
                  <p style={{ fontSize:48, marginBottom:12 }}>📦</p>
                  <p style={{ color:'#6b7280', fontSize:15, marginBottom:20 }}>You haven't placed any orders yet.</p>
                  <Link to="/shop" style={{ background:'#0a4a2f', color:'white', padding:'11px 28px', borderRadius:50, fontWeight:700, fontSize:14, textDecoration:'none' }}>Start Shopping 🌿</Link>
                </div>
              ) : (
                <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
                  {orders.map(order => (
                    <div key={order._id} className="order-row" onClick={()=>navigate(`/orders/${order._id}`)}>
                      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12, flexWrap:'wrap', gap:8 }}>
                        <div style={{ display:'flex', gap:20, flexWrap:'wrap' }}>
                          <div>
                            <p style={{ fontSize:10, color:'#9ca3af', fontWeight:700, letterSpacing:1 }}>ORDER ID</p>
                            <p style={{ fontSize:13, fontWeight:700, color:'#0a4a2f', fontFamily:'monospace' }}>#{order._id?.slice(-8).toUpperCase()}</p>
                          </div>
                          <div>
                            <p style={{ fontSize:10, color:'#9ca3af', fontWeight:700, letterSpacing:1 }}>PLACED</p>
                            <p style={{ fontSize:13, color:'#374151' }}>{new Date(order.createdAt).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}</p>
                          </div>
                          <div>
                            <p style={{ fontSize:10, color:'#9ca3af', fontWeight:700, letterSpacing:1 }}>TOTAL</p>
                            <p style={{ fontSize:14, fontWeight:700, color:'#0a4a2f', fontFamily:"'Playfair Display',serif" }}>₹{order.totalPrice?.toLocaleString('en-IN')}</p>
                          </div>
                          <div>
                            <p style={{ fontSize:10, color:'#9ca3af', fontWeight:700, letterSpacing:1 }}>ITEMS</p>
                            <p style={{ fontSize:13, color:'#374151' }}>{order.items?.length || 0} item{order.items?.length !== 1?'s':''}</p>
                          </div>
                        </div>
                        <span style={{ background:STATUS_BG[order.status]||'#f3f4f6', color:STATUS_COLOR[order.status]||'#374151', fontSize:12, fontWeight:700, padding:'5px 14px', borderRadius:50 }}>
                          {order.status}
                        </span>
                      </div>
                      <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                        {order.items?.slice(0,3).map((item,i)=>(
                          <div key={i} style={{ display:'flex', alignItems:'center', gap:6, background:'#f9fafb', borderRadius:8, padding:'4px 10px', fontSize:12, color:'#6b7280' }}>
                            <img src={item.image} alt={item.name} style={{ width:22,height:22,objectFit:'contain',borderRadius:4 }}
                              onError={e=>e.target.src='https://placehold.co/22/e8f5ee/14784a?text=🌿'} />
                            {item.name} ×{item.quantity}
                          </div>
                        ))}
                        {(order.items?.length||0)>3 && <span style={{ background:'#f9fafb', borderRadius:8, padding:'4px 10px', fontSize:12, color:'#9ca3af' }}>+{order.items.length-3} more</span>}
                      </div>
                      <p style={{ fontSize:12, color:'#14784a', fontWeight:600, marginTop:10, display:'flex', alignItems:'center', gap:4 }}>
                        View Details & Track →
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* ── WISHLIST (preview) ── */}
          {tab === 'wishlist' && (
            <>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
                <div>
                  <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:22, color:'#0a4a2f', marginBottom:4, fontWeight:700 }}>My Wishlist</h2>
                  <p style={{ color:'#9ca3af', fontSize:14 }}>{wishlist.length} item{wishlist.length!==1?'s':''} saved</p>
                </div>
                <Link to="/wishlist" style={{ color:'#14784a', fontWeight:600, textDecoration:'none', fontSize:13, border:'1.5px solid #14784a', padding:'8px 18px', borderRadius:50 }}>
                  Open Wishlist →
                </Link>
              </div>
              {wishlist.length === 0 ? (
                <div style={{ textAlign:'center', padding:48, background:'#f9fafb', borderRadius:14, border:'1.5px dashed #e5e7eb' }}>
                  <p style={{ fontSize:48, marginBottom:12 }}>❤️</p>
                  <p style={{ color:'#9ca3af', fontSize:15, marginBottom:20 }}>Your wishlist is empty.</p>
                  <Link to="/shop" style={{ background:'#0a4a2f', color:'white', padding:'11px 28px', borderRadius:50, fontWeight:700, fontSize:14, textDecoration:'none' }}>Browse Products 🌿</Link>
                </div>
              ) : (
                <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(180px,1fr))', gap:14 }}>
                  {wishlist.map(item => (
                    <Link key={item._id||item.id} to={`/product/${item._id||item.id}`} style={{ textDecoration:'none', background:'white', borderRadius:14, overflow:'hidden', border:'1.5px solid #f0f0f0', display:'block', transition:'box-shadow 0.2s' }}
                      onMouseOver={e=>e.currentTarget.style.boxShadow='0 6px 20px rgba(0,0,0,0.1)'}
                      onMouseOut={e=>e.currentTarget.style.boxShadow=''}>
                      <div style={{ height:140, background:'#f0fdf4' }}>
                        <img src={item.image} alt={item.name} style={{ width:'100%', height:'100%', objectFit:'cover' }}
                          onError={e=>{e.target.onerror=null;e.target.src='https://placehold.co/180x140/e8f5ee/14784a?text=🌿'}} />
                      </div>
                      <div style={{ padding:'10px 12px' }}>
                        <p style={{ fontSize:12, color:'#0a4a2f', fontWeight:600, lineHeight:1.3, marginBottom:4 }}>{item.name}</p>
                        <p style={{ fontSize:13, fontWeight:700, color:'#0a4a2f', fontFamily:"'Playfair Display',serif" }}>₹{item.price?.toLocaleString('en-IN')}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </>
          )}

          {/* ── SECURITY ── */}
          {tab === 'security' && (
            <>
              <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:22, color:'#0a4a2f', marginBottom:4, fontWeight:700 }}>Login & Security</h2>
              <p style={{ color:'#9ca3af', fontSize:14, marginBottom:24 }}>Keep your account safe with a strong password.</p>

              {/* Security Status */}
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14, marginBottom:32 }}>
                <div style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', borderRadius:12, padding:'18px 20px', display:'flex', gap:14, alignItems:'center' }}>
                  <span style={{ fontSize:28 }}>🔒</span>
                  <div>
                    <p style={{ fontWeight:700, fontSize:13, color:'#166534' }}>Password Protected</p>
                    <p style={{ fontSize:12, color:'#4ade80', marginTop:2 }}>Account is secured</p>
                  </div>
                </div>
                <div style={{ background:'#eff6ff', border:'1px solid #bfdbfe', borderRadius:12, padding:'18px 20px', display:'flex', gap:14, alignItems:'center' }}>
                  <span style={{ fontSize:28 }}>✉️</span>
                  <div>
                    <p style={{ fontWeight:700, fontSize:13, color:'#1e3a8a' }}>Email Verified</p>
                    <p style={{ fontSize:12, color:'#60a5fa', marginTop:2 }}>{user?.email}</p>
                  </div>
                </div>
              </div>

              <h3 style={{ fontFamily:"'Playfair Display',serif", fontSize:17, color:'#0a4a2f', marginBottom:20 }}>Change Password</h3>
              <div style={{ maxWidth:420 }}>
                {[
                  { label:'Current Password', val:curPass, set:setCurPass, show:showCur, toggle:()=>setShowCur(s=>!s) },
                  { label:'New Password',      val:newPass, set:setNewPass, show:showNew, toggle:()=>setShowNew(s=>!s) },
                  { label:'Confirm New Password', val:confPass, set:setConfPass, show:false, noToggle:true },
                ].map((field,i) => (
                  <div key={field.label}>
                    <label style={lbl}>{field.label}</label>
                    <div style={{ position:'relative', marginBottom:16 }}>
                      <input value={field.val} onChange={e=>field.set(e.target.value)} type={field.show?'text':'password'} style={{ ...inp, marginBottom:0, paddingRight:44 }} placeholder="••••••••"
                        onFocus={e=>e.target.style.borderColor='#0a4a2f'} onBlur={e=>e.target.style.borderColor='#e5e7eb'} />
                      {!field.noToggle && (
                        <button type="button" onClick={field.toggle} style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', border:'none', background:'none', cursor:'pointer', fontSize:14, color:'#9ca3af' }}>
                          {field.show ? '🙈' : '👁️'}
                        </button>
                      )}
                    </div>
                    {i===1 && newPass && (
                      <div style={{ marginTop:-10, marginBottom:16 }}>
                        <div style={{ display:'flex', gap:4, marginBottom:4 }}>
                          {[1,2,3,4].map(i => (
                            <div key={i} style={{ flex:1, height:4, borderRadius:2, background:passStrength(newPass)>=i?passBarColor(passStrength(newPass)):'#e5e7eb', transition:'background 0.3s' }} />
                          ))}
                        </div>
                        <span style={{ fontSize:11, color:passBarColor(passStrength(newPass)), fontWeight:600 }}>
                          {passLabel(passStrength(newPass))} password
                        </span>
                      </div>
                    )}
                    {i===2 && confPass && newPass !== confPass && (
                      <p style={{ fontSize:12, color:'#ef4444', marginTop:-10, marginBottom:14 }}>⚠ Passwords do not match</p>
                    )}
                  </div>
                ))}
                <button onClick={savePassword} disabled={secSaving} style={{ ...btn(), opacity:secSaving?0.7:1, width:'100%' }}>
                  {secSaving ? '⏳ Updating…' : '🔐 Update Password'}
                </button>
              </div>

              <div style={{ borderTop:'1px solid #f3f4f6', marginTop:36, paddingTop:28 }}>
                <h3 style={{ fontFamily:"'Playfair Display',serif", fontSize:17, color:'#dc2626', marginBottom:8 }}>Danger Zone</h3>
                <p style={{ fontSize:13, color:'#9ca3af', marginBottom:16 }}>This will log you out of all devices.</p>
                <button onClick={handleLogout} style={{ padding:'11px 24px', background:'#fef2f2', color:'#dc2626', border:'1px solid #fecaca', borderRadius:10, fontWeight:600, fontSize:14, cursor:'pointer', fontFamily:"'DM Sans',sans-serif" }}>
                  🚪 Logout of Account
                </button>
              </div>
            </>
          )}

        </div>
      </div>
    </div>
  )
}
