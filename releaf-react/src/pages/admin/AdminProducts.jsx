import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import Navbar from '../../components/Navbar'
import AdminSidebar from '../../components/AdminSidebar'
import api from '../../utils/api'

const CATS = ['Personal Care','Home & Kitchen','Clothing','Stationery','Food & Drink','Garden','Accessories']
const EMPTY = { name:'', price:'', description:'', categories:['Personal Care'], stock:'', image:'', rating:'' }

export default function AdminProducts() {
  const [products, setProducts] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [modal,    setModal]    = useState(null) // null | 'add' | 'edit'
  const [form,     setForm]     = useState(EMPTY)
  const [saving,   setSaving]   = useState(false)
  const [search,   setSearch]   = useState('')
  const [catFilter,setCatFilter]= useState('All')
  const [deleting, setDeleting] = useState(null)

  async function load() {
    setLoading(true)
    try { const r = await api.get('/products'); setProducts(r.data) }
    catch { toast.error('Failed to load products') }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  function openAdd()  { setForm(EMPTY); setModal('add') }
  function openEdit(p){ setForm({ ...p, categories: p.categories || ['Personal Care'], price: String(p.price), stock: String(p.stock), rating: String(p.rating||'') }); setModal('edit') }

  async function save() {
    if (!form.name || !form.price) { toast.error('Name and price are required'); return }
    if (isNaN(form.price) || Number(form.price) <= 0) { toast.error('Enter a valid price'); return }
    setSaving(true)
    try {
      const payload = { ...form, price: Number(form.price), stock: Number(form.stock) || 0, rating: Number(form.rating) || 0 }
      if (modal === 'add') { await api.post('/products', payload); toast.success('Product added! 🌿') }
      else { await api.put(`/products/${form._id}`, payload); toast.success('Product updated! ✅') }
      setModal(null); load()
    } catch (err) { toast.error(err.response?.data?.message || 'Save failed') }
    finally { setSaving(false) }
  }

  async function del(id, name) {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return
    setDeleting(id)
    try { await api.delete(`/products/${id}`); toast.success('Product deleted'); load() }
    catch { toast.error('Delete failed') }
    finally { setDeleting(null) }
  }

  const displayed = products.filter(p => {
    const q = search.toLowerCase()
    const matchSearch = !search || p.name?.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q)
    const matchCat    = catFilter === 'All' || p.categories?.includes(catFilter)
    return matchSearch && matchCat
  })

  const inp = { width:'100%', padding:'11px 14px', border:'1.5px solid #e5e7eb', borderRadius:10, fontSize:14, fontFamily:"'DM Sans',sans-serif", outline:'none', background:'#f9fafb', color:'#111', marginBottom:16, boxSizing:'border-box', transition:'border-color 0.2s' }
  const lbl = { fontSize:12, fontWeight:600, color:'#374151', display:'block', marginBottom:6 }

  return (
    <div style={{ minHeight:'100vh', background:'#f3f4f6', fontFamily:"'DM Sans',sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');*{box-sizing:border-box;margin:0;padding:0;}.prod-row:hover{background:#f9fafb!important;}`}</style>
      <Navbar />
      <div style={{ display:'flex' }}>
        <AdminSidebar />
        <main style={{ flex:1, padding:'36px 32px', overflowX:'hidden' }}>

          {/* Header */}
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:28, flexWrap:'wrap', gap:14 }}>
            <div>
              <p style={{ fontSize:12, fontWeight:700, color:'#14784a', letterSpacing:2, textTransform:'uppercase', marginBottom:4 }}>Manage</p>
              <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:28, color:'#0a4a2f', fontWeight:800 }}>Products</h1>
              <p style={{ color:'#6b7280', fontSize:14, marginTop:4 }}>{products.length} products in store</p>
            </div>
            <button onClick={openAdd} style={{ background:'#0a4a2f', color:'white', border:'none', padding:'12px 24px', borderRadius:12, fontWeight:700, fontSize:14, cursor:'pointer', fontFamily:"'DM Sans',sans-serif", display:'flex', alignItems:'center', gap:8, boxShadow:'0 4px 14px rgba(10,74,47,0.25)' }}>
              + Add Product
            </button>
          </div>

          {/* Filters */}
          <div style={{ display:'flex', gap:12, marginBottom:20, flexWrap:'wrap', alignItems:'center' }}>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="🔍 Search products…"
              style={{ padding:'10px 16px', border:'1.5px solid #e5e7eb', borderRadius:50, fontSize:13, fontFamily:"'DM Sans',sans-serif", outline:'none', background:'white', minWidth:240 }} />
            <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
              {['All',...CATS].map(c => (
                <button key={c} onClick={()=>setCatFilter(c)} style={{ padding:'8px 14px', borderRadius:50, border:`1.5px solid ${catFilter===c?'#0a4a2f':'#e5e7eb'}`, background:catFilter===c?'#0a4a2f':'white', color:catFilter===c?'white':'#6b7280', fontSize:12, fontWeight:600, cursor:'pointer', fontFamily:"'DM Sans',sans-serif", transition:'all 0.15s' }}>
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Stats row */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(140px,1fr))', gap:12, marginBottom:24 }}>
            {CATS.map(c => {
              const n = products.filter(p => p.categories?.includes(c)).length
              return (
                <div key={c} style={{ background:'white', borderRadius:12, padding:'14px 16px', boxShadow:'0 1px 4px rgba(0,0,0,0.05)', border:'1px solid #f0f0f0', cursor:'pointer' }} onClick={()=>setCatFilter(c)}>
                  <div style={{ fontFamily:"'Playfair Display',serif", fontSize:22, fontWeight:800, color:'#0a4a2f', marginBottom:2 }}>{n}</div>
                  <div style={{ fontSize:11, color:'#9ca3af', fontWeight:600 }}>{c}</div>
                </div>
              )
            })}
          </div>

          {/* Table */}
          <div style={{ background:'white', borderRadius:18, boxShadow:'0 2px 12px rgba(0,0,0,0.06)', border:'1px solid #f0f0f0', overflow:'hidden' }}>
            {loading ? (
              <div style={{ padding:80, textAlign:'center', color:'#9ca3af' }}>
                <div style={{ fontSize:44, display:'inline-block', animation:'spin 1.2s linear infinite' }}>🌿</div>
                <style>{`@keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}`}</style>
                <p style={{ marginTop:14 }}>Loading products…</p>
              </div>
            ) : (
              <div style={{ overflowX:'auto' }}>
                <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
                  <thead>
                    <tr style={{ borderBottom:'2px solid #f3f4f6' }}>
                      {['Product','Category','Price','Stock','Rating','Actions'].map(h => (
                        <th key={h} style={{ padding:'12px 16px', textAlign:'left', color:'#9ca3af', fontWeight:700, fontSize:11, letterSpacing:0.5, textTransform:'uppercase', whiteSpace:'nowrap' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {displayed.map((p, i) => (
                      <tr key={p._id} className="prod-row" style={{ borderBottom:'1px solid #f9fafb', transition:'background 0.15s' }}>
                        <td style={{ padding:'14px 16px' }}>
                          <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                            <div style={{ width:48, height:48, borderRadius:10, overflow:'hidden', background:'#f0fdf4', flexShrink:0, border:'1px solid #e5e7eb' }}>
                              <img src={p.image} alt={p.name} style={{ width:'100%', height:'100%', objectFit:'cover' }}
                                onError={e=>{ e.target.onerror=null; e.target.src='https://placehold.co/48/e8f5ee/14784a?text=🌿' }} />
                            </div>
                            <div style={{ minWidth:0 }}>
                              <p style={{ fontWeight:600, color:'#111', fontSize:13, marginBottom:2, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', maxWidth:220 }}>{p.name}</p>
                              <p style={{ fontSize:11, color:'#9ca3af', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', maxWidth:220 }}>{p.description?.slice(0,60)}…</p>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding:'14px 16px' }}>
                          <span style={{ background:'#f0fdf4', color:'#14784a', fontSize:11, fontWeight:600, padding:'3px 10px', borderRadius:50, whiteSpace:'nowrap' }}>{p.categories?.[0]}</span>
                        </td>
                        <td style={{ padding:'14px 16px', fontWeight:700, color:'#0a4a2f', fontFamily:"'Playfair Display',serif", fontSize:15 }}>₹{p.price?.toLocaleString('en-IN')}</td>
                        <td style={{ padding:'14px 16px' }}>
                          <span style={{ fontWeight:600, color: (p.stock||0) > 50 ? '#14784a' : (p.stock||0) > 10 ? '#d97706' : '#dc2626', fontSize:13 }}>
                            {p.stock || 0}
                          </span>
                        </td>
                        <td style={{ padding:'14px 16px' }}>
                          <div style={{ display:'flex', alignItems:'center', gap:4 }}>
                            <span style={{ color:'#f59e0b', fontSize:13 }}>{'★'.repeat(Math.round(p.rating||0))}</span>
                            <span style={{ fontSize:11, color:'#9ca3af' }}>({(p.rating||0).toFixed(1)})</span>
                          </div>
                        </td>
                        <td style={{ padding:'14px 16px' }}>
                          <div style={{ display:'flex', gap:8 }}>
                            <button onClick={() => openEdit(p)} style={{ background:'#eff6ff', color:'#2563eb', border:'none', borderRadius:8, padding:'7px 14px', fontSize:12, fontWeight:600, cursor:'pointer', fontFamily:"'DM Sans',sans-serif" }}>✏️ Edit</button>
                            <button onClick={() => del(p._id, p.name)} disabled={deleting===p._id} style={{ background:'#fef2f2', color:'#dc2626', border:'none', borderRadius:8, padding:'7px 12px', fontSize:12, fontWeight:600, cursor:'pointer', fontFamily:"'DM Sans',sans-serif", opacity:deleting===p._id?0.5:1 }}>
                              {deleting===p._id ? '…' : '🗑️'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {displayed.length === 0 && (
                      <tr><td colSpan={6} style={{ padding:'60px', textAlign:'center', color:'#9ca3af' }}>
                        <p style={{ fontSize:40, marginBottom:12, opacity:0.4 }}>🌿</p>
                        <p style={{ fontSize:15 }}>No products found</p>
                      </td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Add / Edit Modal */}
      {modal && (
        <div onClick={e => e.target===e.currentTarget && setModal(null)} style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.5)', backdropFilter:'blur(4px)', zIndex:500, display:'flex', alignItems:'center', justifyContent:'center', padding:'20px' }}>
          <div style={{ background:'white', borderRadius:20, width:'100%', maxWidth:580, maxHeight:'90vh', overflowY:'auto', boxShadow:'0 8px 48px rgba(0,0,0,0.2)', position:'relative' }}>
            <div style={{ padding:'24px 28px', borderBottom:'1px solid #f3f4f6', display:'flex', justifyContent:'space-between', alignItems:'center', position:'sticky', top:0, background:'white', zIndex:2 }}>
              <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:20, color:'#0a4a2f', fontWeight:700 }}>
                {modal === 'add' ? '+ Add New Product' : '✏️ Edit Product'}
              </h2>
              <button onClick={()=>setModal(null)} style={{ background:'#f3f4f6', border:'none', width:32, height:32, borderRadius:'50%', cursor:'pointer', fontSize:16, fontWeight:700, color:'#6b7280' }}>✕</button>
            </div>
            <div style={{ padding:'24px 28px' }}>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
                <div style={{ gridColumn:'1/-1' }}>
                  <label style={lbl}>Product Name *</label>
                  <input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} style={inp} placeholder="e.g. Bamboo Toothbrush Set"
                    onFocus={e=>e.target.style.borderColor='#0a4a2f'} onBlur={e=>e.target.style.borderColor='#e5e7eb'} />
                </div>
                <div>
                  <label style={lbl}>Price (₹) *</label>
                  <input value={form.price} onChange={e=>setForm({...form,price:e.target.value})} type="number" style={inp} placeholder="0"
                    onFocus={e=>e.target.style.borderColor='#0a4a2f'} onBlur={e=>e.target.style.borderColor='#e5e7eb'} />
                </div>
                <div>
                  <label style={lbl}>Stock Quantity</label>
                  <input value={form.stock} onChange={e=>setForm({...form,stock:e.target.value})} type="number" style={inp} placeholder="0"
                    onFocus={e=>e.target.style.borderColor='#0a4a2f'} onBlur={e=>e.target.style.borderColor='#e5e7eb'} />
                </div>
                <div>
                  <label style={lbl}>Category</label>
                  <select value={form.categories?.[0]} onChange={e=>setForm({...form,categories:[e.target.value]})} style={{ ...inp, cursor:'pointer' }}>
                    {CATS.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label style={lbl}>Rating (0–5)</label>
                  <input value={form.rating} onChange={e=>setForm({...form,rating:e.target.value})} type="number" min="0" max="5" step="0.1" style={inp} placeholder="4.5"
                    onFocus={e=>e.target.style.borderColor='#0a4a2f'} onBlur={e=>e.target.style.borderColor='#e5e7eb'} />
                </div>
                <div style={{ gridColumn:'1/-1' }}>
                  <label style={lbl}>Image Path / URL</label>
                  <input value={form.image} onChange={e=>setForm({...form,image:e.target.value})} style={inp} placeholder="/images/product-name.png or https://…"
                    onFocus={e=>e.target.style.borderColor='#0a4a2f'} onBlur={e=>e.target.style.borderColor='#e5e7eb'} />
                </div>
                <div style={{ gridColumn:'1/-1' }}>
                  <label style={lbl}>Description</label>
                  <textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})} rows={3} style={{ ...inp, resize:'vertical', marginBottom:0 }} placeholder="Short product description…"
                    onFocus={e=>e.target.style.borderColor='#0a4a2f'} onBlur={e=>e.target.style.borderColor='#e5e7eb'} />
                </div>
              </div>
              <div style={{ display:'flex', gap:12, marginTop:20 }}>
                <button onClick={save} disabled={saving} style={{ flex:1, background:'#0a4a2f', color:'white', border:'none', borderRadius:10, padding:14, fontWeight:700, fontSize:15, cursor:'pointer', fontFamily:"'DM Sans',sans-serif", opacity:saving?0.7:1 }}>
                  {saving ? '⏳ Saving…' : modal==='add' ? '+ Add Product' : '✅ Save Changes'}
                </button>
                <button onClick={()=>setModal(null)} style={{ padding:'14px 20px', background:'#f3f4f6', color:'#374151', border:'none', borderRadius:10, fontWeight:600, fontSize:15, cursor:'pointer', fontFamily:"'DM Sans',sans-serif" }}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
