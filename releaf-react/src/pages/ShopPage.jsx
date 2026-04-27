import { useState, useEffect, useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useSearchParams, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../utils/api'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import { addToCart } from '../redux/cartSlice'
import { toggleWishlist } from '../redux/wishlistSlice'

function Stars(n) {
  const r = Math.round(n || 0)
  return '★'.repeat(r) + '☆'.repeat(5 - r)
}

export default function ShopPage() {
  const dispatch    = useDispatch()
  const wishlist    = useSelector(s => s.wishlist.items)
  const user        = useSelector(s => s.user.currentUser)
  const [searchParams, setSearchParams] = useSearchParams()

  // ── Read initial filters from URL ──────────────────────
  const [category, setCategory] = useState(() => searchParams.get('category') || 'All')
  const [search,   setSearch]   = useState(() => searchParams.get('search')   || '')
  const [minP,     setMinP]     = useState('')
  const [maxP,     setMaxP]     = useState('')
  const [sort,     setSort]     = useState('default')
  const [view,     setView]     = useState('grid') // grid | list

  const [products,    setProducts]    = useState([])
  const [prodLoading, setProdLoading] = useState(true)

  // Sync URL → state when user navigates via category links
  useEffect(() => {
    const urlCat    = searchParams.get('category') || 'All'
    const urlSearch = searchParams.get('search')   || ''
    // Decode e.g. "Home+%26+Kitchen" → "Home & Kitchen"
    const decodedCat = decodeURIComponent(urlCat.replace(/\+/g, ' '))
    setCategory(decodedCat)
    if (urlSearch) setSearch(urlSearch)
  }, [searchParams])

  const fetchProducts = useCallback(async () => {
    setProdLoading(true)
    try {
      const params = {}
      if (search && search.trim())  params.search   = search.trim()
      if (category && category !== 'All') params.category = category
      if (minP)                     params.minPrice  = minP
      if (maxP)                     params.maxPrice  = maxP
      if (sort !== 'default')       params.sort      = sort
      const { data } = await api.get('/products', { params })
      setProducts(data.map(p => ({ ...p, id: p._id })))
    } catch {
      toast.error('Failed to load products')
    } finally {
      setProdLoading(false)
    }
  }, [search, category, minP, maxP, sort])

  useEffect(() => { fetchProducts() }, [fetchProducts])

  function handleCategoryChange(cat) {
    setCategory(cat)
    const params = {}
    if (cat !== 'All') params.category = cat
    if (search) params.search = search
    setSearchParams(params)
  }

  function clearFilters() {
    setSearch(''); setMinP(''); setMaxP(''); setCategory('All'); setSort('default')
    setSearchParams({})
  }

  function handleCart(p) {
    dispatch(addToCart(p))
    toast.success(`${p.name} added to cart 🛒`)
  }

  function handleWish(p) {
    dispatch(toggleWishlist(p))
    const isWished = wishlist.some(i => (i._id||i.id) === (p._id||p.id))
    toast(isWished ? 'Removed from wishlist' : 'Added to wishlist ❤️', { icon: isWished ? 'ℹ️' : '❤️' })
  }

  return (
    <div style={{ minHeight:'100vh', display:'flex', flexDirection:'column', fontFamily:"'DM Sans',sans-serif", background:'#f9fafb' }}>
      <style>{`
        .sp-card { background:white; border-radius:14px; overflow:hidden; box-shadow:0 2px 8px rgba(0,0,0,0.06); transition:transform 0.2s,box-shadow 0.2s; position:relative; }
        .sp-card:hover { transform:translateY(-4px); box-shadow:0 10px 28px rgba(0,0,0,0.11); }
        .sp-card:hover .sp-hover-bar { opacity:1; transform:translateY(0); }
        .sp-hover-bar { position:absolute; bottom:0; left:0; right:0; background:rgba(10,74,47,0.92); display:flex; gap:0; opacity:0; transform:translateY(6px); transition:all 0.2s; z-index:3; }
        .sp-hover-btn { flex:1; border:none; background:transparent; color:white; padding:11px 8px; font-size:12px; font-weight:600; font-family:'DM Sans',sans-serif; cursor:pointer; transition:background 0.15s; }
        .sp-hover-btn:hover { background:rgba(255,255,255,0.12); }
        .sp-hover-btn + .sp-hover-btn { border-left:1px solid rgba(255,255,255,0.18); }
        .sp-wish { position:absolute; top:10px; right:10px; width:30px; height:30px; border-radius:50%; background:white; border:none; cursor:pointer; display:flex; align-items:center; justify-content:center; box-shadow:0 2px 6px rgba(0,0,0,0.12); font-size:14px; z-index:4; transition:transform 0.15s; }
        .sp-wish:hover { transform:scale(1.15); }
        .sp-list-card { background:white; border-radius:14px; display:flex; gap:0; overflow:hidden; box-shadow:0 2px 8px rgba(0,0,0,0.06); transition:box-shadow 0.2s; }
        .sp-list-card:hover { box-shadow:0 6px 24px rgba(0,0,0,0.1); }
      `}</style>

      <Navbar />

      <div style={{ display:'flex', flex:1 }}>
        <Sidebar
          activeCategory={category}   setActiveCategory={handleCategoryChange}
          minPrice={minP}             setMinPrice={setMinP}
          maxPrice={maxP}             setMaxPrice={setMaxP}
          onApply={fetchProducts}     onClear={clearFilters}
        />

        <main style={{ flex:1, padding:'28px 28px', overflowY:'auto', minWidth:0 }}>

          {/* ── Top bar ── */}
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:24, flexWrap:'wrap', gap:12 }}>
            <div>
              <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:26, color:'#0a4a2f', margin:0, fontWeight:700 }}>
                {category === 'All' ? 'All Eco Products' : category}
              </h2>
              <span style={{ color:'#6b7280', fontSize:13, marginTop:4, display:'block' }}>
                {prodLoading ? 'Loading…' : `${products.length} product${products.length !== 1 ? 's' : ''} found`}
                {category !== 'All' && <span style={{ color:'#14784a', fontWeight:600 }}> in {category}</span>}
              </span>
            </div>
            <div style={{ display:'flex', gap:10, alignItems:'center', flexWrap:'wrap' }}>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Search products…"
                style={{ padding:'9px 16px', border:'1.5px solid #e5e7eb', borderRadius:50, fontSize:13, fontFamily:"'DM Sans',sans-serif", outline:'none', background:'white', minWidth:200 }} />
              <select value={sort} onChange={e => setSort(e.target.value)}
                style={{ padding:'9px 14px', border:'1.5px solid #e5e7eb', borderRadius:8, fontSize:13, fontFamily:"'DM Sans',sans-serif", color:'#374151', background:'white', outline:'none', cursor:'pointer' }}>
                <option value="default">Sort: Default</option>
                <option value="price-low">Price: Low → High</option>
                <option value="price-high">Price: High → Low</option>
                <option value="rating">Top Rated</option>
                <option value="name">Name A–Z</option>
              </select>
              {/* View toggle */}
              <div style={{ display:'flex', background:'white', border:'1.5px solid #e5e7eb', borderRadius:8, overflow:'hidden' }}>
                {[['grid','⊞'],['list','☰']].map(([v,icon]) => (
                  <button key={v} onClick={() => setView(v)} style={{ border:'none', background: view===v?'#0a4a2f':'transparent', color: view===v?'white':'#6b7280', padding:'8px 13px', cursor:'pointer', fontSize:15, transition:'all 0.15s' }}>{icon}</button>
                ))}
              </div>
            </div>
          </div>

          {/* ── Active filters breadcrumb ── */}
          {(category !== 'All' || search) && (
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:18, flexWrap:'wrap' }}>
              <span style={{ fontSize:12, color:'#9ca3af' }}>Filters:</span>
              {category !== 'All' && (
                <span style={{ background:'#ecfdf5', color:'#065f46', fontSize:12, fontWeight:600, padding:'4px 12px', borderRadius:50, display:'flex', alignItems:'center', gap:6 }}>
                  {category}
                  <button onClick={() => handleCategoryChange('All')} style={{ border:'none', background:'none', cursor:'pointer', color:'#6b7280', fontSize:13, lineHeight:1 }}>×</button>
                </span>
              )}
              {search && (
                <span style={{ background:'#eff6ff', color:'#1e40af', fontSize:12, fontWeight:600, padding:'4px 12px', borderRadius:50, display:'flex', alignItems:'center', gap:6 }}>
                  "{search}"
                  <button onClick={() => setSearch('')} style={{ border:'none', background:'none', cursor:'pointer', color:'#6b7280', fontSize:13, lineHeight:1 }}>×</button>
                </span>
              )}
              <button onClick={clearFilters} style={{ border:'none', background:'none', cursor:'pointer', color:'#ef4444', fontSize:12, fontWeight:600, textDecoration:'underline' }}>Clear all</button>
            </div>
          )}

          {/* ── Product Grid / List ── */}
          {prodLoading ? (
            <div style={{ textAlign:'center', padding:'80px 0', color:'#9ca3af' }}>
              <div style={{ fontSize:40, marginBottom:12, display:'inline-block', animation:'spin 1.4s linear infinite' }}>🌿</div>
              <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
              <p style={{ fontSize:15 }}>Loading products…</p>
            </div>
          ) : products.length === 0 ? (
            <div style={{ textAlign:'center', padding:'80px 0', color:'#9ca3af' }}>
              <div style={{ fontSize:56, marginBottom:16, opacity:0.4 }}>🌿</div>
              <p style={{ fontSize:18, fontWeight:600, color:'#374151', marginBottom:8 }}>No products found</p>
              <p style={{ fontSize:14 }}>Try different filters or</p>
              <button onClick={clearFilters} style={{ marginTop:12, background:'#0a4a2f', color:'white', border:'none', borderRadius:8, padding:'10px 24px', fontWeight:600, cursor:'pointer', fontFamily:"'DM Sans',sans-serif" }}>Clear Filters</button>
            </div>
          ) : view === 'grid' ? (
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(210px,1fr))', gap:20 }}>
              {products.map(p => {
                const isWished = wishlist.some(i => (i._id||i.id) === (p._id||p.id))
                return (
                  <div key={p._id} className="sp-card">
                    <button className="sp-wish" onClick={() => handleWish(p)} title={isWished?'Remove wishlist':'Add wishlist'}>
                      {isWished ? '❤️' : '🤍'}
                    </button>
                    <Link to={`/product/${p._id}`} style={{ textDecoration:'none', display:'block' }}>
                      <div style={{ height:200, background:'#f0fdf4', overflow:'hidden', display:'flex', alignItems:'center', justifyContent:'center' }}>
                        <img src={p.image} alt={p.name} style={{ width:'100%', height:'100%', objectFit:'cover' }}
                          onError={e => { e.target.onerror=null; e.target.src='https://placehold.co/210x200/e8f5ee/14784a?text=🌿' }} />
                      </div>
                      <div style={{ padding:'13px 14px 44px' }}>
                        <p style={{ fontSize:10, color:'#14784a', fontWeight:600, marginBottom:4, textTransform:'uppercase', letterSpacing:0.5 }}>{p.categories?.[0]}</p>
                        <h3 style={{ fontFamily:"'Playfair Display',serif", fontSize:14, color:'#0a4a2f', marginBottom:8, lineHeight:1.35, fontWeight:600 }}>{p.name}</h3>
                        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                          <span style={{ fontSize:16, fontWeight:700, color:'#0a4a2f' }}>₹{p.price?.toLocaleString('en-IN')}</span>
                          <span style={{ color:'#f59e0b', fontSize:11 }}>{Stars(p.rating)}</span>
                        </div>
                      </div>
                    </Link>
                    <div className="sp-hover-bar">
                      <button className="sp-hover-btn" onClick={() => handleCart(p)}>🛒 Add to Cart</button>
                      <button className="sp-hover-btn" onClick={() => handleWish(p)}>{wishlist.some(i=>(i._id||i.id)===(p._id||p.id))?'💔 Unwish':'❤️ Wishlist'}</button>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
              {products.map(p => {
                const isWished = wishlist.some(i => (i._id||i.id) === (p._id||p.id))
                return (
                  <div key={p._id} className="sp-list-card">
                    <Link to={`/product/${p._id}`} style={{ textDecoration:'none', display:'flex', flex:1 }}>
                      <div style={{ width:140, flexShrink:0, background:'#f0fdf4', display:'flex', alignItems:'center', justifyContent:'center' }}>
                        <img src={p.image} alt={p.name} style={{ width:'100%', height:120, objectFit:'cover' }}
                          onError={e => { e.target.onerror=null; e.target.src='https://placehold.co/140x120/e8f5ee/14784a?text=🌿' }} />
                      </div>
                      <div style={{ padding:'16px 20px', flex:1 }}>
                        <p style={{ fontSize:10, color:'#14784a', fontWeight:600, marginBottom:4, textTransform:'uppercase', letterSpacing:0.5 }}>{p.categories?.[0]}</p>
                        <h3 style={{ fontFamily:"'Playfair Display',serif", fontSize:16, color:'#0a4a2f', marginBottom:6, fontWeight:600 }}>{p.name}</h3>
                        <p style={{ fontSize:13, color:'#6b7280', lineHeight:1.6, marginBottom:12, display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden' }}>{p.description}</p>
                        <div style={{ display:'flex', alignItems:'center', gap:16 }}>
                          <span style={{ fontSize:20, fontWeight:700, color:'#0a4a2f', fontFamily:"'Playfair Display',serif" }}>₹{p.price?.toLocaleString('en-IN')}</span>
                          <span style={{ color:'#f59e0b', fontSize:13 }}>{Stars(p.rating)}</span>
                          {p.stock > 0 ? <span style={{ color:'#16a34a', fontSize:12, fontWeight:600 }}>✓ In Stock</span> : <span style={{ color:'#dc2626', fontSize:12, fontWeight:600 }}>Out of Stock</span>}
                        </div>
                      </div>
                    </Link>
                    <div style={{ display:'flex', flexDirection:'column', gap:8, justifyContent:'center', padding:'16px 18px', borderLeft:'1px solid #f3f4f6', flexShrink:0 }}>
                      <button onClick={() => handleCart(p)} style={{ background:'#0a4a2f', color:'white', border:'none', borderRadius:8, padding:'10px 18px', fontWeight:600, fontSize:13, cursor:'pointer', fontFamily:"'DM Sans',sans-serif", whiteSpace:'nowrap' }}>🛒 Add to Cart</button>
                      <button onClick={() => handleWish(p)} style={{ background: isWished?'#fdf2f8':'#f0fdf4', color: isWished?'#be185d':'#14784a', border:`1px solid ${isWished?'#fbcfe8':'#bbf7d0'}`, borderRadius:8, padding:'9px 18px', fontWeight:600, fontSize:13, cursor:'pointer', fontFamily:"'DM Sans',sans-serif", whiteSpace:'nowrap' }}>
                        {isWished ? '💔 Unwishlist' : '❤️ Wishlist'}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </main>
      </div>

      <footer style={{ background:'#0a4a2f', color:'rgba(255,255,255,0.6)', textAlign:'center', padding:'18px 20px', fontSize:13 }}>
        <strong style={{ color:'white' }}>ReLeaf</strong> · Eco-Friendly Products · Small choices, big impact 🌿
      </footer>
    </div>
  )
}
