import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import Logo from '../components/Logo'

const I = {
  user: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>,
  lock: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>,
  eye: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>,
  eyeOff: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" /></svg>,
  finger: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 11a2 2 0 0 0-2 2v2a2 2 0 0 0 4 0M8 11a4 4 0 0 1 8 0v3a6 6 0 0 1-.4 2M5.5 9a7 7 0 0 1 11-1.5M6 15a12 12 0 0 0 .5 4" /></svg>,
  shield: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" /></svg>,
}

export default function Login() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/app'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(''); setInfo(''); setLoading(true)
    const { error } = await signIn(email, password)
    setLoading(false)
    if (error) { setError(error.message); return }
    navigate(from, { replace: true })
  }

  async function forgot() {
    setError(''); setInfo('')
    if (!email) { setError('Enter your email above first, then tap “Forgot password?”.'); return }
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/login` })
    if (error) setError(error.message)
    else setInfo('Password reset link sent — check your email.')
  }

  const notAvailable = () => setInfo('Biometric / PIN sign-in is available on the mobile app.')

  return (
    <div className="authx authx--login">
      <div className="authx__logo"><Logo variant="light" /></div>

      <div className="authx__card">
        <h1 className="authx__title">Welcome back</h1>
        <p className="authx__subtitle">Sign in to access your accounts</p>

        {!isSupabaseConfigured && (
          <div className="alert alert--warn">Supabase isn’t configured. Add your keys to <code>.env</code> and restart.</div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="authx__field">
            <label className="authx__label">Username or Email</label>
            <div className="authx__inwrap">
              {I.user}
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="yourname@example.com" autoComplete="email" required />
            </div>
          </div>

          <div className="authx__field">
            <label className="authx__label">Password <button type="button" className="authx__link" onClick={forgot}>Forgot password?</button></label>
            <div className="authx__inwrap">
              {I.lock}
              <input type={showPw ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" autoComplete="current-password" required />
              <button type="button" className="authx__eye" onClick={() => setShowPw((v) => !v)} aria-label="Toggle password">{showPw ? I.eyeOff : I.eye}</button>
            </div>
          </div>

          <div className="authx__row">
            <label className="authx__check"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Remember me</label>
            <button type="button" className="authx__link" onClick={notAvailable}>Use PIN instead</button>
          </div>

          {error && <div className="alert alert--error">{error}</div>}
          {info && <div className="alert alert--success">{info}</div>}

          <button type="submit" className="btn btn--primary btn--block btn--lg authx__submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div className="authx__divider">OR</div>

        <button type="button" className="btn btn--outline btn--block btn--lg" onClick={notAvailable}>{I.finger} Sign in with biometrics</button>

        <p className="authx__alt">Don’t have an account? <Link to="/signup">Create one</Link></p>
      </div>

      <p className="authx__foot">{I.shield} Your connection is encrypted and secure</p>
    </div>
  )
}
