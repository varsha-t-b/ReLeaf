import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import Navbar from '../components/Navbar'
import { placeOrder } from '../redux/cartSlice'

const STEPS = [
  { id:0, label:'Shipping',  icon:'📦' },
  { id:1, label:'Payment',   icon:'💳' },
  { id:2, label:'Confirm',   icon:'✅' },
]

const PAYMENT_OPTS = [
  { val:'cod',        icon:'🏠', label:'Cash on Delivery',     desc:'Pay when your order arrives at your door' },
  { val:'upi',        icon:'📱', label:'UPI / BHIM / GPay',    desc:'PhonePe, Google Pay, Paytm & all UPI apps' },
  { val:'card',       icon:'💳', label:'Credit / Debit Card',  desc:'All major cards accepted — 100% secure' },
  { val:'netbanking', icon:'🏦', label:'Net Banking',          desc:'All major Indian banks supported' },
]

export default function CheckoutPage() {
  const dispatch  = useDispatch()
  const navigate  = useNavigate()
  const cartItems = useSelector(s => s.cart.items)
  const user      = useSelector(s => s.user.currentUser)
  const { orderLoading } = useSelector(s => s.cart)

  const [step, setStep] = useState(0)
  const [form, setForm] = useState({
    firstName: user?.name?.split(' ')[0] || '',
    lastName:  user?.name?.split(' ').slice(1).join(' ') || '',
    email:     user?.email || '',
    phone:     '',
    address:   '',
    city:      '',
    pin:       '',
  })
  const [payment,   setPayment]  = useState('cod')
  const [upiId,     setUpiId]    = useState('')
  const [cardNum,   setCardNum]  = useState('')
  const [cardExp,   setCardExp]  = useState('')
  const [cardCvv,   setCardCvv]  = useState('')
  const [coupon,    setCoupon]   = useState('')
  const [discount,  setDiscount] = useState(0)

  const subtotal = cartItems.reduce((a, i) => a + i.price * i.quantity, 0)
  const shipping  = subtotal > 999 ? 0 : 60
  const total     = subtotal + shipping - discount

  function handleInput(e) { setForm(f => ({ ...f, [e.target.name]: e.target.value })) }

  function validateShipping() {
    const req = ['firstName','email','phone','address','city','pin']
    for (const k of req) { if (!form[k]?.trim()) { toast.error(`Please fill ${k.replace(/([A-Z])/g,' $1').toLowerCase()}`); return false } }
    if (!/^\d{6}$/.test(form.pin))   { toast.error('PIN must be 6 digits'); return false }
    if (!/^\d{10}$/.test(form.phone)){ toast.error('Phone must be 10 digits'); return false }
    return true
  }

  function applyCoupon() {
    const c = coupon.trim().toUpperCase()
    if (c === 'RELEAF10') { setDiscount(Math.round(subtotal*0.10)); toast.success('10% off applied! 🎉') }
    else if (c === 'ECO20') { setDiscount(Math.round(subtotal*0.20)); toast.success('20% off applied! 🌿') }
    else if (c === 'GREEN50') { setDiscount(50); toast.success('₹50 off applied! 💚') }
    else { toast.error('Invalid coupon code'); setDiscount(0) }
  }

  async function handlePlaceOrder() {
    if (payment === 'upi' && !upiId.includes('@')) { toast.error('Enter a valid UPI ID (e.g. name@upi)'); return }
    const orderData = {
      items: cartItems.map(i => ({ product: i.id||i._id, name: i.name, image: i.image, price: i.price, quantity: i.quantity })),
      shippingAddress: { firstName: form.firstName, lastName: form.lastName, address: form.address, city: form.city, pin: form.pin, phone: form.phone },
      paymentMethod: payment,
      totalPrice: total,
      shippingPrice: shipping,
    }
    const result = await dispatch(placeOrder(orderData))
    if (placeOrder.fulfilled.match(result)) {
      toast.success('Order placed successfully! 🌿')
      navigate('/orders')
    } else {
      toast.error(result.payload || 'Order failed. Please try again.')
    }
  }

  const inp = { width:'100%', padding:'12px 14px', borderRadius:10, border:'1.5px solid #e5e7eb', fontFamily:"'DM Sans',sans-serif", fontSize:14, outline:'none', boxSizing:'border-box', color:'#111', transition:'border-color 0.2s' }
  const lbl = { display:'block', fontSize:13, fontWeight:600, color:'#374151', marginBottom:6 }

  if (cartItems.length === 0) {
    return (
      <div style={{ minHeight:'100vh', background:'#fafdf9', fontFamily:"'DM Sans',sans-serif" }}>
        <Navbar/>
        <div style={{ maxWidth:500, margin:'80px auto', textAlign:'center', padding:'0 20px' }}>
          <div style={{ fontSize:72, marginBottom:20, opacity:0.4 }}>🛒</div>
          <h2 style={{ fontFamily:"'Playfair Display',serif", color:'#0a4a2f' }}>Your cart is empty</h2>
          <p style={{ color:'#9ca3af', marginBottom:28 }}>Add some eco-friendly products first!</p>
          <Link to="/shop" style={{ background:'#0a4a2f', color:'white', padding:'13px 32px', borderRadius:10, fontWeight:700, textDecoration:'none', fontFamily:"'DM Sans',sans-serif" }}>Shop Now →</Link>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight:'100vh', background:'#f3f4f6', fontFamily:"'DM Sans',sans-serif" }}>
      <Navbar />
      <style>{`
        .pay-opt { display:flex; align-items:center; gap:16px; padding:18px 20px; border:2px solid #e5e7eb; border-radius:14px; cursor:pointer; background:white; transition:all 0.2s; margin-bottom:12px; }
        .pay-opt.selected { border-color:#0a4a2f; background:#f0fdf4; }
        .pay-opt:hover:not(.selected) { border-color:#bbf7d0; }
        .step-dot { width:38px; height:38px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-weight:700; font-size:15px; transition:all 0.3s; flex-shrink:0; }
      `}</style>

      <div style={{ maxWidth:1100, margin:'0 auto', padding:'40px 20px' }}>
        <div style={{ marginBottom:32 }}>
          <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:32, color:'#0a4a2f', margin:'0 0 8px', fontWeight:800 }}>Checkout</h1>
          <Link to="/cart" style={{ color:'#14784a', fontSize:13, fontWeight:600, textDecoration:'none' }}>← Back to Cart</Link>
        </div>

        {/* Step indicator */}
        <div style={{ display:'flex', alignItems:'center', marginBottom:36, maxWidth:440 }}>
          {STEPS.map((s,i) => (
            <div key={s.id} style={{ display:'flex', alignItems:'center', flex: i<STEPS.length-1?1:'auto' }}>
              <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:6 }}>
                <div className="step-dot" style={{ background: i<=step?'#0a4a2f':'#e5e7eb', color: i<=step?'white':'#9ca3af' }}>
                  {i<step ? '✓' : s.icon}
                </div>
                <span style={{ fontSize:11, fontWeight: i===step?700:400, color: i<=step?'#0a4a2f':'#9ca3af', whiteSpace:'nowrap' }}>{s.label}</span>
              </div>
              {i<STEPS.length-1 && <div style={{ flex:1, height:2, background: i<step?'#0a4a2f':'#e5e7eb', margin:'0 10px', marginBottom:22, transition:'background 0.3s' }}/>}
            </div>
          ))}
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 340px', gap:24, alignItems:'start' }}>

          {/* ── Main ── */}
          <div style={{ background:'white', borderRadius:20, padding:32, border:'1px solid #e5e7eb', boxShadow:'0 2px 12px rgba(0,0,0,0.06)' }}>

            {/* STEP 0 — Shipping */}
            {step === 0 && (
              <div>
                <h2 style={{ fontFamily:"'Playfair Display',serif", color:'#0a4a2f', fontSize:22, marginBottom:24, fontWeight:800 }}>📦 Shipping Information</h2>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:16 }}>
                  <div><label style={lbl}>First Name *</label><input name="firstName" value={form.firstName} onChange={handleInput} style={inp} placeholder="John"/></div>
                  <div><label style={lbl}>Last Name</label><input name="lastName" value={form.lastName} onChange={handleInput} style={inp} placeholder="Doe"/></div>
                </div>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:16 }}>
                  <div><label style={lbl}>Email *</label><input name="email" value={form.email} onChange={handleInput} type="email" style={inp} placeholder="john@example.com"/></div>
                  <div><label style={lbl}>Phone * (10 digits)</label><input name="phone" value={form.phone} onChange={handleInput} style={inp} placeholder="9XXXXXXXXX" maxLength={10}/></div>
                </div>
                <div style={{ marginBottom:16 }}><label style={lbl}>Address *</label><input name="address" value={form.address} onChange={handleInput} style={inp} placeholder="House no., Street, Area"/></div>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:28 }}>
                  <div><label style={lbl}>City *</label><input name="city" value={form.city} onChange={handleInput} style={inp} placeholder="Mumbai"/></div>
                  <div><label style={lbl}>PIN Code * (6 digits)</label><input name="pin" value={form.pin} onChange={handleInput} style={inp} placeholder="400001" maxLength={6}/></div>
                </div>
                <button onClick={()=>{ if(validateShipping()) setStep(1) }} style={{ width:'100%', background:'#0a4a2f', color:'white', border:'none', padding:15, borderRadius:12, fontWeight:700, fontSize:16, cursor:'pointer', fontFamily:"'DM Sans',sans-serif" }}>
                  Continue to Payment →
                </button>
              </div>
            )}

            {/* STEP 1 — Payment */}
            {step === 1 && (
              <div>
                <h2 style={{ fontFamily:"'Playfair Display',serif", color:'#0a4a2f', fontSize:22, marginBottom:24, fontWeight:800 }}>💳 Payment Method</h2>
                {PAYMENT_OPTS.map(opt => (
                  <div key={opt.val} className={`pay-opt ${payment===opt.val?'selected':''}`} onClick={()=>setPayment(opt.val)}>
                    <div style={{ width:24, height:24, borderRadius:'50%', border:`2px solid ${payment===opt.val?'#0a4a2f':'#d1d5db'}`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                      {payment===opt.val && <div style={{ width:12, height:12, borderRadius:'50%', background:'#0a4a2f' }}/>}
                    </div>
                    <span style={{ fontSize:28 }}>{opt.icon}</span>
                    <div>
                      <div style={{ fontWeight:700, color:'#111', fontSize:15 }}>{opt.label}</div>
                      <div style={{ color:'#6b7280', fontSize:12, marginTop:2 }}>{opt.desc}</div>
                    </div>
                  </div>
                ))}

                {/* UPI Input */}
                {payment === 'upi' && (
                  <div style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', borderRadius:12, padding:20, marginBottom:12 }}>
                    <label style={lbl}>UPI ID</label>
                    <input value={upiId} onChange={e=>setUpiId(e.target.value)} style={inp} placeholder="yourname@paytm / name@ybl / name@gpay"/>
                    <p style={{ color:'#6b7280', fontSize:12, marginTop:8 }}>📱 Supported: PhonePe, Google Pay, Paytm, BHIM, Amazon Pay & all UPI apps</p>
                  </div>
                )}

                {/* Card Input */}
                {payment === 'card' && (
                  <div style={{ background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:12, padding:20, marginBottom:12 }}>
                    <p style={{ color:'#14784a', fontSize:12, fontWeight:600, marginBottom:14 }}>🔒 Demo Mode — No real charge</p>
                    <div style={{ marginBottom:14 }}><label style={lbl}>Card Number</label><input value={cardNum} onChange={e=>setCardNum(e.target.value)} style={inp} placeholder="1234 5678 9012 3456" maxLength={19}/></div>
                    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                      <div><label style={lbl}>Expiry</label><input value={cardExp} onChange={e=>setCardExp(e.target.value)} style={inp} placeholder="MM/YY" maxLength={5}/></div>
                      <div><label style={lbl}>CVV</label><input value={cardCvv} onChange={e=>setCardCvv(e.target.value)} style={inp} placeholder="123" maxLength={3} type="password"/></div>
                    </div>
                  </div>
                )}

                <div style={{ display:'flex', gap:12, marginTop:8 }}>
                  <button onClick={()=>setStep(0)} style={{ flex:1, background:'#f3f4f6', color:'#374151', border:'none', padding:14, borderRadius:12, fontWeight:600, fontSize:15, cursor:'pointer', fontFamily:"'DM Sans',sans-serif" }}>← Back</button>
                  <button onClick={()=>setStep(2)} style={{ flex:2, background:'#0a4a2f', color:'white', border:'none', padding:14, borderRadius:12, fontWeight:700, fontSize:15, cursor:'pointer', fontFamily:"'DM Sans',sans-serif" }}>Review Order →</button>
                </div>
              </div>
            )}

            {/* STEP 2 — Confirm */}
            {step === 2 && (
              <div>
                <h2 style={{ fontFamily:"'Playfair Display',serif", color:'#0a4a2f', fontSize:22, marginBottom:24, fontWeight:800 }}>✅ Confirm Your Order</h2>
                <div style={{ background:'#f8fafc', borderRadius:14, padding:20, marginBottom:16, border:'1px solid #e5e7eb' }}>
                  <h3 style={{ color:'#0a4a2f', fontSize:14, fontWeight:700, marginBottom:10 }}>📍 Delivering to:</h3>
                  <p style={{ color:'#4b5563', lineHeight:1.8, fontSize:14, margin:0 }}>
                    <strong>{form.firstName} {form.lastName}</strong><br/>
                    {form.address}, {form.city} – {form.pin}<br/>
                    📞 {form.phone} · ✉️ {form.email}
                  </p>
                </div>
                <div style={{ background:'#f8fafc', borderRadius:14, padding:20, marginBottom:20, border:'1px solid #e5e7eb' }}>
                  <h3 style={{ color:'#0a4a2f', fontSize:14, fontWeight:700, marginBottom:12 }}>
                    {PAYMENT_OPTS.find(p=>p.val===payment)?.icon} Payment: {PAYMENT_OPTS.find(p=>p.val===payment)?.label}
                    {payment==='upi' && upiId && <span style={{ color:'#6b7280', fontWeight:400, fontSize:12, marginLeft:8 }}>({upiId})</span>}
                  </h3>
                  {cartItems.map(i=>(
                    <div key={i.id||i._id} style={{ display:'flex', justifyContent:'space-between', fontSize:14, color:'#4b5563', marginBottom:8 }}>
                      <span>{i.name} × {i.quantity}</span>
                      <span style={{ fontWeight:600, color:'#0a4a2f' }}>₹{(i.price*i.quantity).toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>
                <div style={{ display:'flex', gap:12 }}>
                  <button onClick={()=>setStep(1)} style={{ flex:1, background:'#f3f4f6', color:'#374151', border:'none', padding:14, borderRadius:12, fontWeight:600, fontSize:15, cursor:'pointer', fontFamily:"'DM Sans',sans-serif" }}>← Back</button>
                  <button onClick={handlePlaceOrder} disabled={orderLoading} style={{ flex:2, background:'linear-gradient(135deg,#14784a,#0a4a2f)', color:'white', border:'none', padding:14, borderRadius:12, fontWeight:700, fontSize:15, cursor:orderLoading?'wait':'pointer', fontFamily:"'DM Sans',sans-serif", boxShadow:'0 4px 16px rgba(10,74,47,0.3)' }}>
                    {orderLoading ? '⏳ Placing Order...' : '🌿 Place Order'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* ── Order Summary ── */}
          <div style={{ background:'white', borderRadius:20, padding:24, border:'1px solid #e5e7eb', boxShadow:'0 2px 12px rgba(0,0,0,0.05)', position:'sticky', top:90 }}>
            <h3 style={{ fontFamily:"'Playfair Display',serif", color:'#0a4a2f', fontSize:18, margin:'0 0 20px', fontWeight:800 }}>Order Summary</h3>
            <div style={{ maxHeight:260, overflowY:'auto', marginBottom:16 }}>
              {cartItems.map(i=>(
                <div key={i.id||i._id} style={{ display:'flex', gap:12, alignItems:'center', marginBottom:14 }}>
                  <div style={{ width:52, height:52, borderRadius:10, overflow:'hidden', background:'#f5faf7', flexShrink:0 }}>
                    <img src={i.image} alt={i.name} style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
                  </div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontSize:13, fontWeight:600, color:'#0a4a2f', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{i.name}</div>
                    <div style={{ fontSize:12, color:'#9ca3af' }}>Qty: {i.quantity}</div>
                  </div>
                  <div style={{ fontWeight:700, color:'#0a4a2f', fontSize:14, flexShrink:0 }}>₹{(i.price*i.quantity).toLocaleString('en-IN')}</div>
                </div>
              ))}
            </div>

            {/* Coupon */}
            <div style={{ display:'flex', gap:8, marginBottom:16 }}>
              <input value={coupon} onChange={e=>setCoupon(e.target.value)} placeholder="Coupon code" style={{ ...inp, flex:1, padding:'9px 12px', fontSize:13 }}/>
              <button onClick={applyCoupon} style={{ background:'#0a4a2f', color:'white', border:'none', padding:'9px 14px', borderRadius:8, fontSize:13, fontWeight:600, cursor:'pointer', whiteSpace:'nowrap', fontFamily:"'DM Sans',sans-serif" }}>Apply</button>
            </div>
            <div style={{ fontSize:12, color:'#9ca3af', marginBottom:16 }}>Try: RELEAF10, ECO20, GREEN50</div>

            <div style={{ borderTop:'1px solid #f3f4f6', paddingTop:16, display:'flex', flexDirection:'column', gap:10 }}>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:13, color:'#6b7280' }}><span>Subtotal</span><span style={{ fontWeight:600 }}>₹{subtotal.toLocaleString('en-IN')}</span></div>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:13, color:'#6b7280' }}><span>Shipping</span><span style={{ fontWeight:600, color:shipping===0?'#14784a':'inherit' }}>{shipping===0?'🎉 FREE':`₹${shipping}`}</span></div>
              {discount > 0 && <div style={{ display:'flex', justifyContent:'space-between', fontSize:13, color:'#14784a' }}><span>Coupon Discount</span><span style={{ fontWeight:600 }}>-₹{discount.toLocaleString('en-IN')}</span></div>}
              <div style={{ display:'flex', justifyContent:'space-between', borderTop:'1px solid #f3f4f6', paddingTop:12, marginTop:4 }}>
                <span style={{ fontFamily:"'Playfair Display',serif", fontWeight:700, color:'#0a4a2f', fontSize:16 }}>Total</span>
                <span style={{ fontFamily:"'Playfair Display',serif", fontWeight:800, color:'#0a4a2f', fontSize:22 }}>₹{total.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div style={{ background:'#f0fdf4', borderRadius:10, padding:'12px 14px', marginTop:16, fontSize:12, color:'#065f46', display:'flex', gap:8, alignItems:'flex-start' }}>
              <span style={{ fontSize:16 }}>🔒</span>
              <div>Secure 256-bit encrypted checkout. Your payment info is never stored on our servers.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
