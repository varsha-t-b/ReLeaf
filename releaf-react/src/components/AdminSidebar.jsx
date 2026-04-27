import { Link, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'

const NAV = [
  { to:'/admin',          icon:'📊', label:'Dashboard'  },
  { to:'/admin/products', icon:'🌿', label:'Products'   },
  { to:'/admin/orders',   icon:'📦', label:'Orders'     },
  { to:'/admin/users',    icon:'👥', label:'Users'      },
]

export default function AdminSidebar() {
  const location = useLocation()
  const user     = useSelector(s => s.user.currentUser)

  return (
    <aside style={{ width:220, background:'linear-gradient(180deg,#052e16,#0a4a2f)', minHeight:'calc(100vh - 68px)', padding:'28px 0 24px', flexShrink:0, position:'sticky', top:68, display:'flex', flexDirection:'column', boxShadow:'2px 0 16px rgba(0,0,0,0.12)' }}>

      {/* Admin badge */}
      <div style={{ padding:'0 20px 24px', borderBottom:'1px solid rgba(255,255,255,0.1)' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ width:36, height:36, borderRadius:10, background:'rgba(255,255,255,0.12)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:18 }}>⚙️</div>
          <div>
            <p style={{ color:'white', fontSize:13, fontWeight:700, margin:0, fontFamily:"'DM Sans',sans-serif" }}>Admin Panel</p>
            <p style={{ color:'rgba(255,255,255,0.45)', fontSize:11, margin:0 }}>{user?.name?.split(' ')[0]}</p>
          </div>
        </div>
      </div>

      {/* Nav links */}
      <nav style={{ flex:1, padding:'16px 0' }}>
        <p style={{ color:'rgba(255,255,255,0.3)', fontSize:9, fontWeight:700, letterSpacing:2.5, textTransform:'uppercase', padding:'0 20px', marginBottom:10 }}>Main Menu</p>
        {NAV.map(n => {
          const active = location.pathname === n.to
          return (
            <Link key={n.to} to={n.to} style={{
              display:'flex', alignItems:'center', gap:12,
              padding:'12px 20px', textDecoration:'none', fontSize:14,
              fontFamily:"'DM Sans',sans-serif", fontWeight: active ? 700 : 500,
              color: active ? 'white' : 'rgba(255,255,255,0.6)',
              background: active ? 'rgba(255,255,255,0.12)' : 'transparent',
              borderLeft: `3px solid ${active ? '#22c372' : 'transparent'}`,
              transition:'all 0.15s',
            }}
            onMouseOver={e => { if (!active) { e.currentTarget.style.background='rgba(255,255,255,0.06)'; e.currentTarget.style.color='rgba(255,255,255,0.85)' } }}
            onMouseOut={e  => { if (!active) { e.currentTarget.style.background='transparent'; e.currentTarget.style.color='rgba(255,255,255,0.6)' } }}>
              <span style={{ fontSize:16 }}>{n.icon}</span>
              <span>{n.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* Bottom links */}
      <div style={{ padding:'16px 20px', borderTop:'1px solid rgba(255,255,255,0.1)' }}>
        <Link to="/" style={{ display:'flex', alignItems:'center', gap:8, color:'rgba(255,255,255,0.5)', textDecoration:'none', fontSize:13, fontFamily:"'DM Sans',sans-serif" }}
          onMouseOver={e => e.currentTarget.style.color='white'}
          onMouseOut={e  => e.currentTarget.style.color='rgba(255,255,255,0.5)'}>
          ← Back to Store
        </Link>
      </div>
    </aside>
  )
}
