import { useEffect, useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { addToCart } from '../redux/cartSlice'
import { toggleWishlist } from '../redux/wishlistSlice'
import Navbar from '../components/Navbar'
import api from '../utils/api'
import toast from 'react-hot-toast'

/* ─── Static data ───────────────────────────────────────── */
const CATEGORIES = [
  { name:'Personal Care',  icon:'🧴', slug:'Personal+Care',  bg:'#ecfdf5', border:'#a7f3d0', accent:'#065f46' },
  { name:'Home & Kitchen', icon:'🏡', slug:'Home+%26+Kitchen', bg:'#eff6ff', border:'#bfdbfe', accent:'#1e3a8a' },
  { name:'Clothing',       icon:'👕', slug:'Clothing',         bg:'#fdf4ff', border:'#e9d5ff', accent:'#6b21a8' },
  { name:'Stationery',     icon:'✏️', slug:'Stationery',       bg:'#fffbeb', border:'#fde68a', accent:'#92400e' },
  { name:'Food & Drink',   icon:'🍵', slug:'Food+%26+Drink',   bg:'#fff1f2', border:'#fecdd3', accent:'#9f1239' },
  { name:'Garden',         icon:'🌱', slug:'Garden',           bg:'#f0fdf4', border:'#bbf7d0', accent:'#14532d' },
  { name:'Accessories',    icon:'🎒', slug:'Accessories',      bg:'#f8fafc', border:'#cbd5e1', accent:'#1e293b' },
]

const FEATURES = [
  { icon:'🌱', title:'Sustainably Sourced',    desc:'Every product ethically harvested or crafted from natural, renewable materials certified by global bodies.',  stat:'100%' },
  { icon:'♻️', title:'Zero-Waste Packaging',   desc:'Our packaging is compostable, recycled or reusable — we have eliminated single-use plastic entirely.',       stat:'0 plastic' },
  { icon:'🚚', title:'Carbon-Neutral Shipping',desc:'We calculate and offset 100% of shipping emissions on every order through verified carbon projects.',         stat:'CO₂ neutral' },
  { icon:'💚', title:'Give Back Programme',    desc:'5% of every order funds tree-planting NGOs in India. Over 12,000 trees planted so far.',                    stat:'12K+ trees' },
]

const TESTIMONIALS = [
  { name:'Ananya S.', city:'Bengaluru', text:'Finally a store that walks the talk! The bamboo toothbrush pack is incredible quality and the packaging was completely plastic-free.', stars:5, avatar:'A' },
  { name:'Rohan M.', city:'Mumbai',     text:'Ordered the organic skincare kit for my wife — she absolutely loved it. Delivery was fast and the eco-lunchbox is now her everyday staple.', stars:5, avatar:'R' },
  { name:'Priya K.', city:'Chennai',    text:'The solar garden lights transformed my balcony. Customer support helped me choose the right set. Will definitely order again!', stars:5, avatar:'P' },
]

/* ─── Component ─────────────────────────────────────────── */
export default function HomePage() {
  const dispatch  = useDispatch()
  const navigate  = useNavigate()
  const wishlist  = useSelector(s => s.wishlist.items)
  const user      = useSelector(s => s.user.currentUser)

  const [featured,    setFeatured]    = useState([])
  const [newArrivals, setNewArrivals] = useState([])
  const [loading,     setLoading]     = useState(true)
  const [heroSlide,   setHeroSlide]   = useState(0)
  const heroRef = useRef(null)

  const HERO_SLIDES = [
    { headline:'Live Green.\nShop Smart.',     sub:'50+ premium eco-friendly products, curated for conscious living.', cta:'Shop Now', ctaLink:'/shop', bg:'linear-gradient(135deg,#052e16 0%,#065f46 55%,#047857 100%)' },
    { headline:'New Season\nArrivals.',        sub:'Fresh eco products across clothing, garden & home — just landed.', cta:'See New Arrivals', ctaLink:'/shop?sort=newest', bg:'linear-gradient(135deg,#1e1b4b 0%,#312e81 55%,#4338ca 100%)' },
    { headline:'Style That\nSaves the Planet.',sub:'Organic cotton, recycled denim & sustainable footwear in one place.', cta:'Shop Clothing', ctaLink:'/shop?category=Clothing', bg:'linear-gradient(135deg,#7c2d12 0%,#9a3412 55%,#c2410c 100%)' },
  ]

  useEffect(() => {
    api.get('/products').then(r => {
      const all    = r.data
      const top    = [...all].sort((a,b) => b.rating - a.rating).slice(0,8)
      const newest = [...all].slice(-8).reverse()
      setFeatured(top)
      setNewArrivals(newest)
    }).catch(()=>{}).finally(()=>setLoading(false))
  }, [])

  // Auto-advance hero
  useEffect(() => {
    const t = setInterval(() => setHeroSlide(s => (s+1) % HERO_SLIDES.length), 5000)
    return () => clearInterval(t)
  }, [])

  function handleWishlist(e, p) {
    e.preventDefault(); e.stopPropagation()
    dispatch(toggleWishlist(p))
    const isWished = wishlist.some(i => (i._id||i.id) === (p._id||p.id))
    toast(isWished ? 'Removed from wishlist' : 'Added to wishlist ❤️', { icon: isWished ? 'ℹ️' : '❤️' })
  }

  function handleCart(e, p) {
    e.preventDefault(); e.stopPropagation()
    dispatch(addToCart(p))
    toast.success(`${p.name} added to cart 🛒`)
  }

  const slide = HERO_SLIDES[heroSlide]

  return (
    <div style={{ fontFamily:"'DM Sans',sans-serif", minHeight:'100vh', background:'#fafafa', color:'#111' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');
        * { box-sizing:border-box; margin:0; padding:0; }
        .cat-card { background:var(--bg); border:1.5px solid var(--border); border-radius:20px; padding:28px 18px 22px; text-align:center; text-decoration:none; display:flex; flex-direction:column; align-items:center; gap:12px; transition:transform 0.22s, box-shadow 0.22s; cursor:pointer; }
        .cat-card:hover { transform:translateY(-6px); box-shadow:0 12px 36px rgba(0,0,0,0.1); }
        .prod-card { background:white; border-radius:16px; overflow:hidden; box-shadow:0 2px 10px rgba(0,0,0,0.06); transition:transform 0.22s,box-shadow 0.22s; text-decoration:none; display:block; position:relative; }
        .prod-card:hover { transform:translateY(-5px); box-shadow:0 14px 36px rgba(0,0,0,0.12); }
        .prod-card:hover .cart-btn { opacity:1; transform:translateY(0); }
        .cart-btn { position:absolute; bottom:0; left:0; right:0; background:rgba(10,74,47,0.93); color:white; border:none; padding:12px; font-size:13px; font-weight:600; font-family:'DM Sans',sans-serif; cursor:pointer; opacity:0; transform:translateY(8px); transition:all 0.2s; }
        .wish-btn { position:absolute; top:10px; right:10px; width:32px; height:32px; border-radius:50%; background:white; border:none; cursor:pointer; display:flex; align-items:center; justify-content:center; box-shadow:0 2px 8px rgba(0,0,0,0.12); font-size:15px; transition:transform 0.15s; z-index:2; }
        .wish-btn:hover { transform:scale(1.15); }
        .hero-dot { width:8px; height:8px; border-radius:50%; border:none; cursor:pointer; transition:all 0.2s; }
        .section-label { font-size:12px; font-weight:700; letter-spacing:3px; text-transform:uppercase; color:#14784a; margin-bottom:8px; }
        .section-title { font-family:'Playfair Display',serif; font-size:clamp(26px,3vw,36px); font-weight:700; color:#0a4a2f; }
        .feat-card { background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.12); border-radius:20px; padding:36px 28px; backdrop-filter:blur(4px); transition:background 0.2s; }
        .feat-card:hover { background:rgba(255,255,255,0.1); }
        .trust-badge { display:flex; align-items:center; gap:10px; background:white; border-radius:12px; padding:14px 20px; box-shadow:0 2px 10px rgba(0,0,0,0.06); border:1px solid #f0f0f0; }
      `}</style>

      <Navbar />

      {/* ── HERO ─────────────────────────────────────────── */}
      <section ref={heroRef} style={{ background:slide.bg, minHeight:'82vh', display:'flex', alignItems:'center', padding:'60px 5%', position:'relative', overflow:'hidden', transition:'background 0.7s ease' }}>
        {/* decorative orbs */}
        <div style={{ position:'absolute', top:-120, right:-80, width:520, height:520, borderRadius:'50%', background:'rgba(255,255,255,0.04)', pointerEvents:'none' }} />
        <div style={{ position:'absolute', bottom:-80, left:'-5%', width:340, height:340, borderRadius:'50%', background:'rgba(255,255,255,0.03)', pointerEvents:'none' }} />

        <div style={{ maxWidth:1200, margin:'0 auto', width:'100%', display:'grid', gridTemplateColumns:'1fr 1fr', gap:60, alignItems:'center' }}>
          <div>
            <div style={{ display:'inline-flex', alignItems:'center', gap:8, background:'rgba(255,255,255,0.1)', borderRadius:50, padding:'6px 16px', marginBottom:28, border:'1px solid rgba(255,255,255,0.2)' }}>
              <span style={{ fontSize:12 }}>🌿</span>
              <span style={{ fontSize:12, fontWeight:600, color:'rgba(255,255,255,0.85)', letterSpacing:1 }}>ECO-CERTIFIED STORE</span>
            </div>
            <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:'clamp(44px,5.5vw,72px)', color:'white', fontWeight:800, lineHeight:1.12, marginBottom:24, whiteSpace:'pre-line' }}>
              {slide.headline}
            </h1>
            <p style={{ color:'rgba(255,255,255,0.75)', fontSize:18, lineHeight:1.7, marginBottom:40, maxWidth:460 }}>
              {slide.sub}
            </p>
            <div style={{ display:'flex', gap:14, flexWrap:'wrap', marginBottom:48 }}>
              <Link to={slide.ctaLink} style={{ background:'white', color:'#0a4a2f', padding:'15px 36px', borderRadius:50, fontWeight:700, fontSize:15, textDecoration:'none', boxShadow:'0 4px 20px rgba(0,0,0,0.18)' }}>
                {slide.cta} →
              </Link>
              <Link to="/shop" style={{ background:'transparent', color:'white', padding:'15px 32px', borderRadius:50, fontWeight:600, fontSize:15, textDecoration:'none', border:'2px solid rgba(255,255,255,0.35)' }}>
                Browse All
              </Link>
            </div>

            {/* Stats */}
            <div style={{ display:'flex', gap:36, flexWrap:'wrap' }}>
              {[['50+','Eco Products'],['12K+','Trees Planted'],['5,000+','Happy Shoppers'],['100%','Plastic-Free']].map(([n,l]) => (
                <div key={l}>
                  <div style={{ fontFamily:"'Playfair Display',serif", fontSize:26, fontWeight:700, color:'white' }}>{n}</div>
                  <div style={{ fontSize:11, color:'rgba(255,255,255,0.55)', marginTop:2, letterSpacing:0.5 }}>{l}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Hero card — featured product */}
          <div style={{ display:'flex', flexDirection:'column', gap:16, alignItems:'center' }}>
            {featured[0] && (
              <Link to={`/product/${featured[0]._id}`} style={{ textDecoration:'none', width:'100%', maxWidth:380 }}>
                <div style={{ background:'white', borderRadius:24, overflow:'hidden', boxShadow:'0 20px 60px rgba(0,0,0,0.25)', position:'relative' }}>
                  <div style={{ position:'absolute', top:14, left:14, background:'#14784a', color:'white', fontSize:11, fontWeight:700, padding:'4px 12px', borderRadius:50, letterSpacing:0.5 }}>TOP RATED</div>
                  <div style={{ height:260, background:'#f0fdf4', overflow:'hidden', display:'flex', alignItems:'center', justifyContent:'center' }}>
                    <img src={featured[0].image} alt={featured[0].name} style={{ width:'100%', height:'100%', objectFit:'cover' }}
                      onError={e => { e.target.onerror=null; e.target.src='https://placehold.co/380x260/e8f5ee/14784a?text=🌿' }} />
                  </div>
                  <div style={{ padding:'20px 22px 22px' }}>
                    <p style={{ fontSize:11, color:'#14784a', fontWeight:600, marginBottom:4 }}>{featured[0].categories?.[0]}</p>
                    <h3 style={{ fontFamily:"'Playfair Display',serif", fontSize:18, color:'#0a4a2f', marginBottom:10 }}>{featured[0].name}</h3>
                    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                      <span style={{ fontSize:22, fontWeight:700, color:'#0a4a2f', fontFamily:"'Playfair Display',serif" }}>₹{featured[0].price?.toLocaleString('en-IN')}</span>
                      <div style={{ color:'#f59e0b', fontSize:14 }}>{'★'.repeat(Math.round(featured[0].rating))}{'☆'.repeat(5-Math.round(featured[0].rating))}</div>
                    </div>
                    <button onClick={e => handleCart(e, featured[0])} style={{ marginTop:14, width:'100%', background:'#0a4a2f', color:'white', border:'none', borderRadius:10, padding:'12px', fontWeight:700, fontSize:14, cursor:'pointer', fontFamily:"'DM Sans',sans-serif" }}>
                      🛒 Add to Cart
                    </button>
                  </div>
                </div>
              </Link>
            )}

            {/* Hero slide dots */}
            <div style={{ display:'flex', gap:8, marginTop:4 }}>
              {HERO_SLIDES.map((_,i) => (
                <button key={i} className="hero-dot" onClick={() => setHeroSlide(i)}
                  style={{ background: i===heroSlide ? 'white' : 'rgba(255,255,255,0.35)', width: i===heroSlide?24:8 }} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── TRUST BADGES ──────────────────────────────────── */}
      <section style={{ background:'white', padding:'28px 5%', borderBottom:'1px solid #f0f0f0' }}>
        <div style={{ maxWidth:1200, margin:'0 auto', display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:16 }}>
          {[
            ['🚚','Free Shipping','On orders above ₹999'],
            ['🔒','Secure Payments','UPI, Card, COD & Net Banking'],
            ['♻️','Easy Returns','7-day hassle-free returns'],
            ['🌱','Eco Guarantee','100% certified green products'],
          ].map(([icon,title,sub]) => (
            <div key={title} className="trust-badge">
              <span style={{ fontSize:24 }}>{icon}</span>
              <div>
                <div style={{ fontWeight:700, fontSize:14, color:'#111' }}>{title}</div>
                <div style={{ fontSize:12, color:'#6b7280', marginTop:2 }}>{sub}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CATEGORIES ────────────────────────────────────── */}
      <section style={{ padding:'72px 5%', background:'#fafafa' }}>
        <div style={{ maxWidth:1200, margin:'0 auto' }}>
          <div style={{ textAlign:'center', marginBottom:48 }}>
            <p className="section-label">Browse By Category</p>
            <h2 className="section-title">Shop the Collection</h2>
            <p style={{ color:'#6b7280', fontSize:15, marginTop:10, maxWidth:500, margin:'10px auto 0' }}>
              Seven curated categories of genuinely sustainable products.
            </p>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(148px,1fr))', gap:14 }}>
            {CATEGORIES.map(cat => (
              <Link key={cat.name}
                to={`/shop?category=${cat.slug}`}
                className="cat-card"
                style={{ '--bg':cat.bg, '--border':cat.border }}>
                <div style={{ width:58, height:58, borderRadius:'50%', background:cat.bg, border:`2px solid ${cat.border}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:28 }}>
                  {cat.icon}
                </div>
                <span style={{ fontWeight:700, color:cat.accent, fontSize:13 }}>{cat.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURED PRODUCTS ──────────────────────────────── */}
      <section style={{ padding:'0 5% 80px', background:'#fafafa' }}>
        <div style={{ maxWidth:1200, margin:'0 auto' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-end', marginBottom:40, flexWrap:'wrap', gap:12 }}>
            <div>
              <p className="section-label">Top Rated</p>
              <h2 className="section-title">Featured Products</h2>
            </div>
            <Link to="/shop" style={{ color:'#14784a', fontWeight:600, textDecoration:'none', fontSize:14, border:'1.5px solid #14784a', padding:'9px 22px', borderRadius:50, display:'inline-flex', alignItems:'center', gap:6 }}>
              View All Products →
            </Link>
          </div>

          {loading
            ? <div style={{ textAlign:'center', padding:'60px 0', color:'#9ca3af' }}>
                <div style={{ fontSize:36, marginBottom:8, display:'inline-block', animation:'spin 1.5s linear infinite' }}>🌿</div>
                <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
                <p>Loading products…</p>
              </div>
            : <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(230px,1fr))', gap:22 }}>
                {featured.map(p => <ProductCard key={p._id} p={p} wishlist={wishlist} onWish={handleWishlist} onCart={handleCart} />)}
              </div>
          }
        </div>
      </section>

      {/* ── PROMO BANNER ───────────────────────────────────── */}
      <section style={{ background:'linear-gradient(135deg,#052e16,#065f46)', padding:'64px 5%' }}>
        <div style={{ maxWidth:1200, margin:'0 auto', display:'grid', gridTemplateColumns:'1fr 1fr', gap:48, alignItems:'center' }}>
          <div>
            <p style={{ color:'#6ee7b7', fontSize:12, fontWeight:700, letterSpacing:3, textTransform:'uppercase', marginBottom:12 }}>Limited Offer</p>
            <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:'clamp(28px,3.5vw,44px)', color:'white', fontWeight:700, lineHeight:1.2, marginBottom:16 }}>
              Free Shipping on<br/>Orders Over ₹999
            </h2>
            <p style={{ color:'rgba(255,255,255,0.7)', fontSize:16, lineHeight:1.7, marginBottom:32 }}>
              Stock up on eco essentials and get them delivered to your door — carbon-neutral, of course.
            </p>
            <Link to="/shop" style={{ background:'#f0a500', color:'#0a4a2f', padding:'14px 36px', borderRadius:50, fontWeight:700, fontSize:15, textDecoration:'none', display:'inline-block' }}>
              Shop & Save 🌿
            </Link>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
            {[['🌱','Organic Certified','All products meet international eco standards'],
              ['📦','Plastic-Free Packing','Every order ships in 100% compostable packaging'],
              ['🌍','Carbon Offset','Shipping emissions offset on every single order'],
              ['💚','5% Give-Back','Part of every sale plants trees in India']].map(([icon,title,desc]) => (
              <div key={title} style={{ background:'rgba(255,255,255,0.07)', borderRadius:16, padding:'20px 18px', border:'1px solid rgba(255,255,255,0.1)' }}>
                <div style={{ fontSize:28, marginBottom:10 }}>{icon}</div>
                <div style={{ fontWeight:700, color:'white', fontSize:14, marginBottom:6 }}>{title}</div>
                <div style={{ color:'rgba(255,255,255,0.58)', fontSize:12, lineHeight:1.5 }}>{desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── NEW ARRIVALS ───────────────────────────────────── */}
      {newArrivals.length > 0 && (
        <section style={{ padding:'80px 5%', background:'white' }}>
          <div style={{ maxWidth:1200, margin:'0 auto' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-end', marginBottom:40, flexWrap:'wrap', gap:12 }}>
              <div>
                <p className="section-label">Fresh In</p>
                <h2 className="section-title">New Arrivals</h2>
              </div>
              <Link to="/shop" style={{ color:'#14784a', fontWeight:600, textDecoration:'none', fontSize:14, border:'1.5px solid #14784a', padding:'9px 22px', borderRadius:50 }}>
                See More →
              </Link>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(230px,1fr))', gap:22 }}>
              {newArrivals.slice(0,4).map(p => <ProductCard key={p._id} p={p} wishlist={wishlist} onWish={handleWishlist} onCart={handleCart} badge="NEW" />)}
            </div>
          </div>
        </section>
      )}

      {/* ── WHY RELEAF ──────────────────────────────────────── */}
      <section style={{ background:'linear-gradient(135deg,#0a4a2f,#065f46)', padding:'80px 5%' }}>
        <div style={{ maxWidth:1200, margin:'0 auto' }}>
          <div style={{ textAlign:'center', marginBottom:56 }}>
            <p style={{ fontSize:12, fontWeight:700, letterSpacing:3, textTransform:'uppercase', color:'#6ee7b7', marginBottom:8 }}>Our Promise</p>
            <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:'clamp(28px,3vw,40px)', color:'white', fontWeight:700 }}>Why Choose ReLeaf?</h2>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))', gap:24 }}>
            {FEATURES.map(f => (
              <div key={f.title} className="feat-card">
                <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:16 }}>
                  <div style={{ width:52, height:52, borderRadius:14, background:'rgba(255,255,255,0.1)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:26 }}>{f.icon}</div>
                  <div style={{ fontFamily:"'Playfair Display',serif", fontSize:13, fontWeight:700, color:'#6ee7b7', letterSpacing:1 }}>{f.stat}</div>
                </div>
                <h3 style={{ fontFamily:"'Playfair Display',serif", color:'white', fontSize:18, marginBottom:10, fontWeight:700 }}>{f.title}</h3>
                <p style={{ color:'rgba(255,255,255,0.65)', fontSize:13.5, lineHeight:1.7 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ────────────────────────────────────── */}
      <section style={{ padding:'80px 5%', background:'#f9fafb' }}>
        <div style={{ maxWidth:1200, margin:'0 auto' }}>
          <div style={{ textAlign:'center', marginBottom:52 }}>
            <p className="section-label">Happy Customers</p>
            <h2 className="section-title">What People Are Saying</h2>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))', gap:24 }}>
            {TESTIMONIALS.map(t => (
              <div key={t.name} style={{ background:'white', borderRadius:20, padding:'32px 28px', boxShadow:'0 2px 16px rgba(0,0,0,0.06)', border:'1px solid #f0f0f0' }}>
                <div style={{ color:'#f59e0b', fontSize:16, marginBottom:16 }}>{'★'.repeat(t.stars)}</div>
                <p style={{ color:'#374151', fontSize:14.5, lineHeight:1.75, marginBottom:24, fontStyle:'italic' }}>"{t.text}"</p>
                <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                  <div style={{ width:40, height:40, borderRadius:'50%', background:'linear-gradient(135deg,#22c372,#14784a)', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, color:'white', fontSize:15 }}>{t.avatar}</div>
                  <div>
                    <div style={{ fontWeight:700, fontSize:14, color:'#111' }}>{t.name}</div>
                    <div style={{ fontSize:12, color:'#9ca3af' }}>{t.city}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ─────────────────────────────────────────────── */}
      <section style={{ padding:'80px 5%', background:'white', textAlign:'center' }}>
        <div style={{ maxWidth:600, margin:'0 auto' }}>
          <div style={{ fontSize:56, marginBottom:16 }}>🌿</div>
          <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:'clamp(28px,3vw,40px)', color:'#0a4a2f', fontWeight:700, marginBottom:16 }}>
            Ready to Go Green?
          </h2>
          <p style={{ color:'#6b7280', fontSize:17, lineHeight:1.75, marginBottom:36 }}>
            Join 5,000+ conscious shoppers choosing sustainability every day. Your purchase plants trees.
          </p>
          <div style={{ display:'flex', gap:14, justifyContent:'center', flexWrap:'wrap' }}>
            <Link to="/shop" style={{ background:'#0a4a2f', color:'white', padding:'16px 44px', borderRadius:50, fontWeight:700, fontSize:16, textDecoration:'none', boxShadow:'0 6px 24px rgba(10,74,47,0.25)' }}>
              Start Shopping 🌱
            </Link>
            {!user && (
              <Link to="/login" style={{ background:'transparent', color:'#0a4a2f', padding:'16px 36px', borderRadius:50, fontWeight:600, fontSize:16, textDecoration:'none', border:'2px solid #0a4a2f' }}>
                Create Account
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* ── FOOTER ──────────────────────────────────────────── */}
      <footer style={{ background:'#030d07', padding:'60px 5% 32px', color:'rgba(255,255,255,0.45)' }}>
        <div style={{ maxWidth:1200, margin:'0 auto' }}>
          <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr 1fr 1fr', gap:40, marginBottom:48 }}>
            <div>
              <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:16 }}>
                <div style={{ width:36, height:36, background:'linear-gradient(135deg,#22c372,#14784a)', borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', fontSize:18 }}>🌿</div>
                <span style={{ fontFamily:"'Playfair Display',serif", color:'white', fontSize:22, fontWeight:700 }}>ReLeaf</span>
              </div>
              <p style={{ fontSize:13.5, lineHeight:1.75, maxWidth:260 }}>
                Sustainable living made easy. Every purchase funds tree-planting and offsets carbon emissions.
              </p>
            </div>
            {[
              { title:'Shop', links:[['All Products','/shop'],['Personal Care','/shop?category=Personal+Care'],['Clothing','/shop?category=Clothing'],['Garden','/shop?category=Garden']] },
              { title:'Account', links:[['My Profile','/profile'],['My Orders','/orders'],['Wishlist','/wishlist'],['Cart','/cart']] },
              { title:'Help', links:[['About ReLeaf','#'],['Eco Certifications','#'],['Return Policy','#'],['Contact Us','#']] },
            ].map(col => (
              <div key={col.title}>
                <h4 style={{ color:'white', fontWeight:700, fontSize:14, marginBottom:16, letterSpacing:0.5 }}>{col.title}</h4>
                <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                  {col.links.map(([label,to]) => (
                    <Link key={label} to={to} style={{ color:'rgba(255,255,255,0.45)', textDecoration:'none', fontSize:13, transition:'color 0.15s' }}
                      onMouseOver={e => e.target.style.color='white'} onMouseOut={e => e.target.style.color='rgba(255,255,255,0.45)'}>{label}</Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div style={{ borderTop:'1px solid rgba(255,255,255,0.08)', paddingTop:24, display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:12 }}>
            <p style={{ fontSize:12 }}>© {new Date().getFullYear()} ReLeaf. Built with 💚 for the planet.</p>
            <div style={{ display:'flex', gap:16 }}>
              {['Privacy Policy','Terms of Service','Cookie Policy'].map(l => (
                <a key={l} href="#" style={{ color:'rgba(255,255,255,0.35)', fontSize:12, textDecoration:'none' }}>{l}</a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

/* ─── Product Card Sub-component ─────────────────────────── */
function ProductCard({ p, wishlist, onWish, onCart, badge }) {
  const isWished = wishlist.some(i => (i._id||i.id) === (p._id||p.id))
  return (
    <Link to={`/product/${p._id}`} className="prod-card">
      {badge && (
        <div style={{ position:'absolute', top:10, left:10, background:'#0a4a2f', color:'white', fontSize:10, fontWeight:700, padding:'3px 10px', borderRadius:50, letterSpacing:0.5, zIndex:2 }}>{badge}</div>
      )}
      <button className="wish-btn" onClick={e => onWish(e,p)} title={isWished?'Remove from wishlist':'Add to wishlist'}>
        {isWished ? '❤️' : '🤍'}
      </button>
      <div style={{ height:210, background:'#f0fdf4', overflow:'hidden', display:'flex', alignItems:'center', justifyContent:'center' }}>
        <img src={p.image} alt={p.name} style={{ width:'100%', height:'100%', objectFit:'cover', transition:'transform 0.3s' }}
          onError={e => { e.target.onerror=null; e.target.src='https://placehold.co/280x210/e8f5ee/14784a?text=🌿' }}
          onMouseOver={e => e.target.style.transform='scale(1.06)'}
          onMouseOut={e => e.target.style.transform='scale(1)'} />
      </div>
      <div style={{ padding:'14px 16px 16px' }}>
        <p style={{ fontSize:10, color:'#14784a', fontWeight:600, marginBottom:4, letterSpacing:0.5, textTransform:'uppercase' }}>{p.categories?.[0]}</p>
        <h3 style={{ fontFamily:"'Playfair Display',serif", fontSize:15, color:'#0a4a2f', marginBottom:8, fontWeight:600, lineHeight:1.3 }}>{p.name}</h3>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <span style={{ fontSize:17, fontWeight:700, color:'#0a4a2f', fontFamily:"'Playfair Display',serif" }}>₹{p.price?.toLocaleString('en-IN')}</span>
          <span style={{ color:'#f59e0b', fontSize:11 }}>{'★'.repeat(Math.round(p.rating||0))}{'☆'.repeat(5-Math.round(p.rating||0))}</span>
        </div>
      </div>
      <button className="cart-btn" onClick={e => onCart(e,p)}>🛒 Add to Cart</button>
    </Link>
  )
}
