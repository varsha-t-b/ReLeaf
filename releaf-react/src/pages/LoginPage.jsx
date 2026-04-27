import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, Link } from 'react-router-dom'
import { loginUser, registerUser } from '../redux/userSlice'
import toast from 'react-hot-toast'
import Navbar from '../components/Navbar'
import api from '../utils/api'

/* Tab keys */
const TAB_LOGIN    = 'login'
const TAB_REGISTER = 'register'
const TAB_FORGOT   = 'forgot'
const TAB_RESET    = 'reset'

export default function LoginPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const loading  = useSelector(s => s.user.loading)

  const [tab, setTab] = useState(TAB_LOGIN)

  // Login
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPass,  setLoginPass]  = useState('')
  const [showPass,   setShowPass]   = useState(false)

  // Register
  const [regName,  setRegName]  = useState('')
  const [regEmail, setRegEmail] = useState('')
  const [regPass,  setRegPass]  = useState('')
  const [showReg,  setShowReg]  = useState(false)

  // Forgot password
  const [forgotEmail,    setForgotEmail]    = useState('')
  const [forgotLoading,  setForgotLoading]  = useState(false)
  const [resetToken,     setResetToken]     = useState('')   // returned from backend (demo mode)
  const [resetTokenInput,setResetTokenInput]= useState('')
  const [newPass,        setNewPass]        = useState('')
  const [confirmPass,    setConfirmPass]    = useState('')
  const [resetLoading,   setResetLoading]   = useState(false)

  /* ── handlers ─────────────────────────────────────────── */
  async function handleLogin() {
    if (!loginEmail || !loginPass) { toast.error('Please fill all fields'); return }
    const result = await dispatch(loginUser({ email: loginEmail, password: loginPass }))
    if (loginUser.fulfilled.match(result)) {
      toast.success(`Welcome back, ${result.payload.name}! 🌿`)
      navigate('/')
    } else {
      toast.error(result.payload || 'Login failed')
    }
  }

  async function handleRegister() {
    if (!regName || !regEmail || !regPass) { toast.error('Please fill all fields'); return }
    if (regPass.length < 6) { toast.error('Password must be 6+ characters'); return }
    const result = await dispatch(registerUser({ name: regName, email: regEmail, password: regPass }))
    if (registerUser.fulfilled.match(result)) {
      toast.success(`Welcome, ${result.payload.name}! 🌿`)
      navigate('/')
    } else {
      toast.error(result.payload || 'Registration failed')
    }
  }

  async function handleForgot() {
    if (!forgotEmail) { toast.error('Enter your email'); return }
    setForgotLoading(true)
    try {
      const { data } = await api.post('/auth/forgot-password', { email: forgotEmail })
      toast.success('Reset token generated!')
      // In demo mode the token is returned directly; in production it would be emailed
      if (data.resetToken) {
        setResetToken(data.resetToken)
        setResetTokenInput(data.resetToken) // pre-fill for convenience (demo)
        setTab(TAB_RESET)
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong')
    } finally {
      setForgotLoading(false)
    }
  }

  async function handleReset() {
    if (!resetTokenInput) { toast.error('Paste your reset token'); return }
    if (!newPass || !confirmPass) { toast.error('Fill all password fields'); return }
    if (newPass !== confirmPass) { toast.error('Passwords do not match'); return }
    if (newPass.length < 6) { toast.error('Password must be 6+ characters'); return }
    setResetLoading(true)
    try {
      const { data } = await api.post('/auth/reset-password', { token: resetTokenInput, newPassword: newPass })
      toast.success('Password reset! Logging you in…')
      // Backend returns user + sets cookie
      navigate('/')
      window.location.reload()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed. Token may have expired.')
    } finally {
      setResetLoading(false)
    }
  }

  /* ── styles ──────────────────────────────────────────── */
  const inp = {
    width:'100%', padding:'12px 14px', border:'1.5px solid #e5e7eb',
    borderRadius:10, fontSize:14, fontFamily:"'DM Sans',sans-serif",
    outline:'none', background:'#f9fafb', color:'#111',
    marginBottom:14, boxSizing:'border-box', transition:'border-color 0.2s',
  }
  const btn = {
    width:'100%', padding:14, background:'#0a4a2f', color:'white',
    border:'none', borderRadius:10, fontSize:15, fontWeight:700,
    cursor:'pointer', fontFamily:"'DM Sans',sans-serif", marginTop:4,
    opacity: (loading || forgotLoading || resetLoading) ? 0.7 : 1,
    transition:'opacity 0.2s',
  }

  const TABS = [
    { key:TAB_LOGIN,    label:'Sign In' },
    { key:TAB_REGISTER, label:'Register' },
  ]

  return (
    <div style={{ minHeight:'100vh', background:'linear-gradient(135deg,#f0fdf4 0%,#ecfdf5 50%,#f9fafb 100%)', display:'flex', flexDirection:'column', fontFamily:"'DM Sans',sans-serif" }}>
      <Navbar />
      <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', padding:'40px 20px' }}>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:0, background:'white', borderRadius:24, overflow:'hidden', maxWidth:860, width:'100%', boxShadow:'0 8px 48px rgba(0,0,0,0.1)', border:'1px solid #f0f0f0' }}>

          {/* Left — brand panel */}
          <div style={{ background:'linear-gradient(150deg,#052e16,#065f46,#047857)', padding:'56px 44px', display:'flex', flexDirection:'column', justifyContent:'space-between', position:'relative', overflow:'hidden' }}>
            <div style={{ position:'absolute', top:-80, right:-80, width:280, height:280, borderRadius:'50%', background:'rgba(255,255,255,0.05)' }} />
            <div style={{ position:'absolute', bottom:-60, left:-40, width:220, height:220, borderRadius:'50%', background:'rgba(255,255,255,0.04)' }} />
            <div style={{ position:'relative', zIndex:1 }}>
              <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:40 }}>
                <div style={{ width:40, height:40, background:'rgba(255,255,255,0.15)', borderRadius:12, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20 }}>🌿</div>
                <span style={{ fontFamily:"'Playfair Display',serif", color:'white', fontSize:22, fontWeight:700 }}>ReLeaf</span>
              </div>
              <h2 style={{ fontFamily:"'Playfair Display',serif", color:'white', fontSize:32, fontWeight:700, lineHeight:1.25, marginBottom:16 }}>
                Shop with purpose.<br/>Live sustainably.
              </h2>
              <p style={{ color:'rgba(255,255,255,0.7)', fontSize:15, lineHeight:1.75, marginBottom:40 }}>
                Join 5,000+ conscious shoppers making small choices with a big impact on our planet every day.
              </p>
              <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
                {[['🌱','50+ eco-certified products'],['♻️','Zero-waste packaging on every order'],['🚚','Carbon-neutral shipping'],['💚','5% of sales plants trees']].map(([icon,text]) => (
                  <div key={text} style={{ display:'flex', alignItems:'center', gap:12 }}>
                    <span style={{ fontSize:18 }}>{icon}</span>
                    <span style={{ color:'rgba(255,255,255,0.82)', fontSize:14 }}>{text}</span>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ color:'rgba(255,255,255,0.35)', fontSize:12, marginTop:40, position:'relative', zIndex:1 }}>
              © {new Date().getFullYear()} ReLeaf. All rights reserved.
            </div>
          </div>

          {/* Right — form */}
          <div style={{ padding:'48px 44px', display:'flex', flexDirection:'column', justifyContent:'center' }}>

            {/* Login / Register tabs */}
            {(tab === TAB_LOGIN || tab === TAB_REGISTER) && (
              <>
                <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:26, color:'#0a4a2f', marginBottom:6, fontWeight:700 }}>
                  {tab === TAB_LOGIN ? 'Welcome back!' : 'Create your account'}
                </h2>
                <p style={{ color:'#6b7280', fontSize:14, marginBottom:28 }}>
                  {tab === TAB_LOGIN ? "Sign in to your ReLeaf account." : "Join us and start your green journey."}
                </p>

                {/* Tab switcher */}
                <div style={{ display:'flex', background:'#f3f4f6', borderRadius:10, padding:4, marginBottom:28 }}>
                  {TABS.map(t => (
                    <button key={t.key} onClick={() => setTab(t.key)} style={{
                      flex:1, padding:'10px', border:'none', borderRadius:7,
                      fontSize:14, fontWeight: tab===t.key?700:500,
                      fontFamily:"'DM Sans',sans-serif", cursor:'pointer',
                      background: tab===t.key?'white':'transparent',
                      color:      tab===t.key?'#0a4a2f':'#6b7280',
                      boxShadow:  tab===t.key?'0 2px 8px rgba(0,0,0,0.08)':'none',
                      transition:'all 0.2s',
                    }}>{t.label}</button>
                  ))}
                </div>

                {tab === TAB_LOGIN ? (
                  <>
                    <label style={{ fontSize:12, fontWeight:600, color:'#374151', display:'block', marginBottom:6 }}>Email Address</label>
                    <input value={loginEmail} onChange={e => setLoginEmail(e.target.value)} type="email" placeholder="you@example.com" style={inp}
                      onFocus={e => e.target.style.borderColor='#0a4a2f'} onBlur={e => e.target.style.borderColor='#e5e7eb'} />
                    <label style={{ fontSize:12, fontWeight:600, color:'#374151', display:'block', marginBottom:6 }}>Password</label>
                    <div style={{ position:'relative', marginBottom:6 }}>
                      <input value={loginPass} onChange={e => setLoginPass(e.target.value)} type={showPass?'text':'password'} placeholder="Enter your password"
                        style={{ ...inp, marginBottom:0, paddingRight:44 }}
                        onFocus={e => e.target.style.borderColor='#0a4a2f'} onBlur={e => e.target.style.borderColor='#e5e7eb'}
                        onKeyDown={e => e.key==='Enter' && handleLogin()} />
                      <button type="button" onClick={() => setShowPass(s=>!s)} style={{ position:'absolute', right:14, top:'50%', transform:'translateY(-50%)', border:'none', background:'none', cursor:'pointer', color:'#9ca3af', fontSize:14 }}>
                        {showPass ? '🙈' : '👁️'}
                      </button>
                    </div>
                    <div style={{ textAlign:'right', marginBottom:18 }}>
                      <button onClick={() => setTab(TAB_FORGOT)} style={{ border:'none', background:'none', cursor:'pointer', color:'#14784a', fontSize:13, fontWeight:600, padding:0 }}>
                        Forgot Password?
                      </button>
                    </div>
                    <button onClick={handleLogin} disabled={loading} style={btn}>
                      {loading ? 'Signing in…' : 'Sign In →'}
                    </button>
                  </>
                ) : (
                  <>
                    <label style={{ fontSize:12, fontWeight:600, color:'#374151', display:'block', marginBottom:6 }}>Full Name</label>
                    <input value={regName} onChange={e => setRegName(e.target.value)} type="text" placeholder="Your full name" style={inp}
                      onFocus={e => e.target.style.borderColor='#0a4a2f'} onBlur={e => e.target.style.borderColor='#e5e7eb'} />
                    <label style={{ fontSize:12, fontWeight:600, color:'#374151', display:'block', marginBottom:6 }}>Email Address</label>
                    <input value={regEmail} onChange={e => setRegEmail(e.target.value)} type="email" placeholder="you@example.com" style={inp}
                      onFocus={e => e.target.style.borderColor='#0a4a2f'} onBlur={e => e.target.style.borderColor='#e5e7eb'} />
                    <label style={{ fontSize:12, fontWeight:600, color:'#374151', display:'block', marginBottom:6 }}>Password</label>
                    <div style={{ position:'relative' }}>
                      <input value={regPass} onChange={e => setRegPass(e.target.value)} type={showReg?'text':'password'} placeholder="Min. 6 characters"
                        style={{ ...inp, paddingRight:44 }}
                        onFocus={e => e.target.style.borderColor='#0a4a2f'} onBlur={e => e.target.style.borderColor='#e5e7eb'} />
                      <button type="button" onClick={() => setShowReg(s=>!s)} style={{ position:'absolute', right:14, top:'50%', transform:'translateY(-50%)', border:'none', background:'none', cursor:'pointer', color:'#9ca3af', fontSize:14, marginTop:-7 }}>
                        {showReg ? '🙈' : '👁️'}
                      </button>
                    </div>
                    <button onClick={handleRegister} disabled={loading} style={btn}>
                      {loading ? 'Creating account…' : 'Create Account →'}
                    </button>
                    <p style={{ textAlign:'center', fontSize:12, color:'#9ca3af', marginTop:14 }}>
                      By registering, you agree to our <a href="#" style={{ color:'#14784a' }}>Terms of Service</a>.
                    </p>
                  </>
                )}
              </>
            )}

            {/* ── Forgot Password ── */}
            {tab === TAB_FORGOT && (
              <>
                <button onClick={() => setTab(TAB_LOGIN)} style={{ border:'none', background:'none', cursor:'pointer', color:'#14784a', fontSize:13, fontWeight:600, padding:0, marginBottom:20, display:'flex', alignItems:'center', gap:4 }}>
                  ← Back to Sign In
                </button>
                <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:26, color:'#0a4a2f', marginBottom:8, fontWeight:700 }}>Forgot Password?</h2>
                <p style={{ color:'#6b7280', fontSize:14, marginBottom:28, lineHeight:1.65 }}>
                  Enter the email address linked to your account. We'll send you a reset link.
                </p>
                <div style={{ background:'#f0fdf4', borderRadius:12, padding:'16px 18px', marginBottom:24, border:'1px solid #bbf7d0' }}>
                  <p style={{ fontSize:13, color:'#166534', lineHeight:1.6 }}>
                    <strong>Demo mode:</strong> The reset token will be shown directly on screen. In a production app, it would be sent to your email.
                  </p>
                </div>
                <label style={{ fontSize:12, fontWeight:600, color:'#374151', display:'block', marginBottom:6 }}>Your Email Address</label>
                <input value={forgotEmail} onChange={e => setForgotEmail(e.target.value)} type="email" placeholder="you@example.com" style={inp}
                  onFocus={e => e.target.style.borderColor='#0a4a2f'} onBlur={e => e.target.style.borderColor='#e5e7eb'}
                  onKeyDown={e => e.key==='Enter' && handleForgot()} />
                <button onClick={handleForgot} disabled={forgotLoading} style={btn}>
                  {forgotLoading ? 'Sending…' : 'Send Reset Link →'}
                </button>
              </>
            )}

            {/* ── Reset Password ── */}
            {tab === TAB_RESET && (
              <>
                <button onClick={() => setTab(TAB_FORGOT)} style={{ border:'none', background:'none', cursor:'pointer', color:'#14784a', fontSize:13, fontWeight:600, padding:0, marginBottom:20, display:'flex', alignItems:'center', gap:4 }}>
                  ← Back
                </button>
                <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:26, color:'#0a4a2f', marginBottom:8, fontWeight:700 }}>Reset Password</h2>
                <p style={{ color:'#6b7280', fontSize:14, marginBottom:24, lineHeight:1.65 }}>
                  Paste your reset token and choose a new password.
                </p>
                {resetToken && (
                  <div style={{ background:'#fef3c7', borderRadius:10, padding:'12px 16px', marginBottom:18, border:'1px solid #fde68a' }}>
                    <p style={{ fontSize:11, color:'#92400e', fontWeight:600, marginBottom:4 }}>YOUR RESET TOKEN (Demo)</p>
                    <code style={{ fontSize:12, color:'#78350f', wordBreak:'break-all' }}>{resetToken}</code>
                  </div>
                )}
                <label style={{ fontSize:12, fontWeight:600, color:'#374151', display:'block', marginBottom:6 }}>Reset Token</label>
                <input value={resetTokenInput} onChange={e => setResetTokenInput(e.target.value)} type="text" placeholder="Paste token from email" style={inp}
                  onFocus={e => e.target.style.borderColor='#0a4a2f'} onBlur={e => e.target.style.borderColor='#e5e7eb'} />
                <label style={{ fontSize:12, fontWeight:600, color:'#374151', display:'block', marginBottom:6 }}>New Password</label>
                <input value={newPass} onChange={e => setNewPass(e.target.value)} type="password" placeholder="Min. 6 characters" style={inp}
                  onFocus={e => e.target.style.borderColor='#0a4a2f'} onBlur={e => e.target.style.borderColor='#e5e7eb'} />
                <label style={{ fontSize:12, fontWeight:600, color:'#374151', display:'block', marginBottom:6 }}>Confirm New Password</label>
                <input value={confirmPass} onChange={e => setConfirmPass(e.target.value)} type="password" placeholder="Repeat new password" style={inp}
                  onFocus={e => e.target.style.borderColor='#0a4a2f'} onBlur={e => e.target.style.borderColor='#e5e7eb'} />
                <button onClick={handleReset} disabled={resetLoading} style={btn}>
                  {resetLoading ? 'Resetting…' : 'Reset Password →'}
                </button>
              </>
            )}

          </div>
        </div>
      </div>
    </div>
  )
}
