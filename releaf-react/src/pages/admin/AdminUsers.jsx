import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import Navbar from '../../components/Navbar'
import AdminSidebar from '../../components/AdminSidebar'
import api from '../../utils/api'

export default function AdminUsers() {
  const [users,    setUsers]    = useState([])
  const [loading,  setLoading]  = useState(true)
  const [search,   setSearch]   = useState('')
  const [filter,   setFilter]   = useState('All')  // All | Admin | Customer
  const [toggling, setToggling] = useState(null)
  const [deleting, setDeleting] = useState(null)

  async function load() {
    setLoading(true)
    try { const r = await api.get('/users'); setUsers(r.data) }
    catch {
      // Fallback: extract from orders if /api/users not yet seeded
      try {
        const r = await api.get('/orders')
        const seen = {}
        r.data.forEach(o => {
          if (o.user && !seen[o.user._id]) seen[o.user._id] = { ...o.user, orderCount:0, totalSpent:0 }
          if (o.user) { seen[o.user._id].orderCount++; seen[o.user._id].totalSpent += o.totalPrice||0 }
        })
        setUsers(Object.values(seen))
      } catch { toast.error('Failed to load users') }
    }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  async function toggleRole(u) {
    setToggling(u._id)
    try {
      await api.put(`/users/${u._id}/role`)
      setUsers(prev => prev.map(x => x._id===u._id ? { ...x, isAdmin:!x.isAdmin } : x))
      toast.success(`${u.name} is now ${u.isAdmin ? 'a Customer' : 'an Admin'}`)
    } catch { toast.error('Failed to update role') }
    finally { setToggling(null) }
  }

  async function deleteUser(u) {
    if (!window.confirm(`Delete "${u.name}"? This cannot be undone.`)) return
    setDeleting(u._id)
    try {
      await api.delete(`/users/${u._id}`)
      setUsers(prev => prev.filter(x => x._id !== u._id))
      toast.success('User deleted')
    } catch (err) { toast.error(err.response?.data?.message || 'Delete failed') }
    finally { setDeleting(null) }
  }

  const displayed = users.filter(u => {
    const q = search.toLowerCase()
    const matchSearch = !search || (u.name||'').toLowerCase().includes(q) || (u.email||'').toLowerCase().includes(q)
    const matchFilter = filter === 'All' || (filter === 'Admin' ? u.isAdmin : !u.isAdmin)
    return matchSearch && matchFilter
  })

  const adminCount    = users.filter(u => u.isAdmin).length
  const customerCount = users.filter(u => !u.isAdmin).length

  return (
    <div style={{ minHeight:'100vh', background:'#f3f4f6', fontFamily:"'DM Sans',sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');*{box-sizing:border-box;margin:0;padding:0;}.user-tr:hover{background:#f9fafb!important;}`}</style>
      <Navbar />
      <div style={{ display:'flex' }}>
        <AdminSidebar />
        <main style={{ flex:1, padding:'36px 32px', overflowX:'hidden' }}>

          {/* Header */}
          <div style={{ marginBottom:28 }}>
            <p style={{ fontSize:12, fontWeight:700, color:'#14784a', letterSpacing:2, textTransform:'uppercase', marginBottom:4 }}>Manage</p>
            <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:28, color:'#0a4a2f', fontWeight:800 }}>Users</h1>
            <p style={{ color:'#6b7280', fontSize:14, marginTop:4 }}>{users.length} total users</p>
          </div>

          {/* Stat Cards */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:14, marginBottom:24 }}>
            {[
              { icon:'👥', label:'Total Users',  val:users.length,   color:'#2563eb', bg:'#eff6ff', border:'#bfdbfe' },
              { icon:'⚙️', label:'Admins',       val:adminCount,     color:'#d97706', bg:'#fef3c7', border:'#fde68a' },
              { icon:'👤', label:'Customers',    val:customerCount,  color:'#14784a', bg:'#f0fdf4', border:'#bbf7d0' },
            ].map(c => (
              <div key={c.label} style={{ background:'white', borderRadius:14, padding:'18px 20px', boxShadow:'0 2px 8px rgba(0,0,0,0.05)', border:`1px solid ${c.border}`, display:'flex', alignItems:'center', gap:14 }}>
                <div style={{ width:44, height:44, borderRadius:12, background:c.bg, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22 }}>{c.icon}</div>
                <div>
                  <div style={{ fontFamily:"'Playfair Display',serif", fontSize:26, fontWeight:800, color:c.color }}>{c.val}</div>
                  <div style={{ fontSize:12, color:'#9ca3af', fontWeight:600 }}>{c.label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Filters + Search */}
          <div style={{ display:'flex', gap:12, marginBottom:20, flexWrap:'wrap', alignItems:'center' }}>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="🔍 Search by name or email…"
              style={{ padding:'10px 16px', border:'1.5px solid #e5e7eb', borderRadius:50, fontSize:13, fontFamily:"'DM Sans',sans-serif", outline:'none', background:'white', minWidth:260 }} />
            <div style={{ display:'flex', gap:8 }}>
              {['All','Admin','Customer'].map(f => (
                <button key={f} onClick={()=>setFilter(f)} style={{ padding:'9px 18px', borderRadius:50, border:`1.5px solid ${filter===f?'#0a4a2f':'#e5e7eb'}`, background:filter===f?'#0a4a2f':'white', color:filter===f?'white':'#6b7280', fontSize:13, fontWeight:600, cursor:'pointer', fontFamily:"'DM Sans',sans-serif", transition:'all 0.15s' }}>
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div style={{ background:'white', borderRadius:18, boxShadow:'0 2px 12px rgba(0,0,0,0.06)', border:'1px solid #f0f0f0', overflow:'hidden' }}>
            {loading ? (
              <div style={{ padding:80, textAlign:'center', color:'#9ca3af' }}>
                <div style={{ fontSize:44, display:'inline-block', animation:'spin 1.2s linear infinite' }}>🌿</div>
                <style>{`@keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}`}</style>
                <p style={{ marginTop:14 }}>Loading users…</p>
              </div>
            ) : (
              <div style={{ overflowX:'auto' }}>
                <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
                  <thead>
                    <tr style={{ borderBottom:'2px solid #f3f4f6' }}>
                      {['User','Email','Role','Joined','Orders','Actions'].map(h => (
                        <th key={h} style={{ padding:'12px 16px', textAlign:'left', color:'#9ca3af', fontWeight:700, fontSize:11, letterSpacing:0.5, textTransform:'uppercase', whiteSpace:'nowrap' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {displayed.map((u,i) => (
                      <tr key={u._id} className="user-tr" style={{ borderBottom:'1px solid #f9fafb', transition:'background 0.15s' }}>
                        <td style={{ padding:'14px 16px' }}>
                          <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                            <div style={{ width:40, height:40, borderRadius:'50%', background:`linear-gradient(135deg,${u.isAdmin?'#f59e0b,#d97706':'#22c372,#0a4a2f'})`, display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:800, fontSize:15, flexShrink:0 }}>
                              {(u.name||'?')[0].toUpperCase()}
                            </div>
                            <span style={{ fontWeight:600, color:'#111', fontSize:14 }}>{u.name || '—'}</span>
                          </div>
                        </td>
                        <td style={{ padding:'14px 16px', color:'#6b7280', fontSize:13 }}>{u.email || '—'}</td>
                        <td style={{ padding:'14px 16px' }}>
                          <span style={{ background:u.isAdmin?'#fef3c7':'#f0fdf4', color:u.isAdmin?'#d97706':'#14784a', fontSize:11, fontWeight:700, padding:'4px 12px', borderRadius:50 }}>
                            {u.isAdmin ? '👑 Admin' : '👤 Customer'}
                          </span>
                        </td>
                        <td style={{ padding:'14px 16px', color:'#9ca3af', fontSize:12 }}>
                          {u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'2-digit'}) : '—'}
                        </td>
                        <td style={{ padding:'14px 16px', color:'#6b7280', fontSize:13, textAlign:'center' }}>
                          {u.orderCount !== undefined ? u.orderCount : '—'}
                        </td>
                        <td style={{ padding:'14px 16px' }}>
                          <div style={{ display:'flex', gap:8 }}>
                            <button onClick={()=>toggleRole(u)} disabled={!!toggling} style={{ background:'#eff6ff', color:'#2563eb', border:'none', borderRadius:8, padding:'7px 12px', fontSize:11, fontWeight:600, cursor:'pointer', fontFamily:"'DM Sans',sans-serif", opacity:toggling===u._id?0.5:1, whiteSpace:'nowrap' }}>
                              {u.isAdmin ? '⬇ Demote' : '⬆ Make Admin'}
                            </button>
                            {!u.isAdmin && (
                              <button onClick={()=>deleteUser(u)} disabled={!!deleting} style={{ background:'#fef2f2', color:'#dc2626', border:'none', borderRadius:8, padding:'7px 10px', fontSize:12, cursor:'pointer', opacity:deleting===u._id?0.5:1 }}>
                                {deleting===u._id ? '…' : '🗑️'}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                    {displayed.length === 0 && (
                      <tr><td colSpan={6} style={{ padding:'60px', textAlign:'center', color:'#9ca3af' }}>
                        <p style={{ fontSize:36, marginBottom:12, opacity:0.4 }}>👥</p>
                        <p>No users found</p>
                      </td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
