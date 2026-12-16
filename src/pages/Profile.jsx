import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { getAccounts, resetDemoData, hasTransactionPin, setTransactionPin } from '../lib/bank'
import { getProfile, updateProfile, uploadAvatar } from '../lib/profile'
import { formatCurrency } from '../lib/format'

const I = {
  camera: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" /><circle cx="12" cy="13" r="4" /></svg>,
  users: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg>,
  person: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>,
  bank: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></svg>,
  shield: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>,
  check: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M9 12l2 2 4-4" /><circle cx="12" cy="12" r="9" /></svg>,
  pin: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>,
  lock: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>,
}

const RELATIONSHIPS = ['Spouse', 'Parent', 'Child', 'Sibling', 'Other Relative', 'Business Partner', 'Other']
const ACCT_META = {
  checking: { label: 'Checking Account', badge: 'PRIMARY', balLabel: 'Available Balance', numLabel: 'Account Number' },
  savings: { label: 'Savings Account', badge: 'SECONDARY', balLabel: 'Savings Balance', numLabel: 'Account Number' },
  loan: { label: 'Loan Credit Facility', badge: 'CREDIT', balLabel: 'Outstanding Liability', numLabel: 'Reference ID' },
}

function initials(name) {
  return (name || 'U').split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()
}

export default function Profile() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const [tab, setTab] = useState('personal')
  const [accounts, setAccounts] = useState([])
  const [profile, setProfile] = useState(null)
  const [avatarUrl, setAvatarUrl] = useState('')
  const [avatarBusy, setAvatarBusy] = useState(false)
  const [avatarErr, setAvatarErr] = useState('')

  // Personal + co-signer form
  const [form, setForm] = useState({ full_name: '', phone: '', country: '', co_name: '', co_relationship: '', co_email: '', co_phone: '' })
  const [saveMsg, setSaveMsg] = useState('')
  const [saveErr, setSaveErr] = useState('')
  const [saveBusy, setSaveBusy] = useState(false)

  // Security
  const [pinSet, setPinSet] = useState(false)
  const [showPin, setShowPin] = useState(false)
  const [pin, setPin] = useState('')
  const [pin2, setPin2] = useState('')
  const [pinMsg, setPinMsg] = useState('')
  const [pinErr, setPinErr] = useState('')
  const [pinBusy, setPinBusy] = useState(false)

  const [showPw, setShowPw] = useState(false)
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [pwMsg, setPwMsg] = useState('')
  const [pwErr, setPwErr] = useState('')
  const [pwBusy, setPwBusy] = useState(false)

  const [resetBusy, setResetBusy] = useState(false)
  const [resetMsg, setResetMsg] = useState('')

  useEffect(() => {
    getAccounts().then(setAccounts).catch(() => {})
    hasTransactionPin().then(setPinSet).catch(() => {})
    getProfile().then((p) => {
      setProfile(p)
      setAvatarUrl(p.avatar_url || '')
      setForm({
        full_name: p.full_name || user?.user_metadata?.full_name || '',
        phone: p.phone || '', country: p.country || '',
        co_name: p.co_name || '', co_relationship: p.co_relationship || '',
        co_email: p.co_email || '', co_phone: p.co_phone || '',
      })
    }).catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const name = form.full_name || user?.email?.split('@')[0] || 'Account Holder'
  const checking = accounts.find((a) => a.type === 'checking')
  const savings = accounts.find((a) => a.type === 'savings')

  async function saveProfile(e) {
    e.preventDefault()
    setSaveMsg(''); setSaveErr('')
    if (!form.full_name.trim()) { setSaveErr('Full legal name is required.'); return }
    setSaveBusy(true)
    try {
      await updateProfile({
        full_name: form.full_name.trim(), phone: form.phone, country: form.country,
        co_name: form.co_name, co_relationship: form.co_relationship, co_email: form.co_email, co_phone: form.co_phone,
      })
      await supabase.auth.updateUser({ data: { full_name: form.full_name.trim() } })
      setProfile((p) => ({ ...(p || {}), ...form }))
      setSaveMsg('Profile changes saved.')
    } catch (err) { setSaveErr(err.message) } finally { setSaveBusy(false) }
  }

  async function handleAvatar(e) {
    const file = e.target.files?.[0]
    e.target.value = '' // allow re-selecting the same file
    if (!file) return
    setAvatarErr(''); setAvatarBusy(true)
    try {
      const url = await uploadAvatar(file)
      setAvatarUrl(url)
      window.dispatchEvent(new CustomEvent('avatar-updated', { detail: url }))
    } catch (err) { setAvatarErr(err.message) } finally { setAvatarBusy(false) }
  }

  async function savePin(e) {
    e.preventDefault()
    setPinMsg(''); setPinErr('')
    if (!/^\d{4}$/.test(pin)) { setPinErr('PIN must be exactly 4 digits.'); return }
    if (pin !== pin2) { setPinErr('PINs do not match.'); return }
    setPinBusy(true)
    try {
      await setTransactionPin(pin)
      setPinMsg('Transaction PIN saved.')
      setPin(''); setPin2(''); setPinSet(true); setShowPin(false)
    } catch (err) { setPinErr(err.message) } finally { setPinBusy(false) }
  }

  async function changePassword(e) {
    e.preventDefault()
    setPwMsg(''); setPwErr('')
    if (pw.length < 6) { setPwErr('Password must be at least 6 characters.'); return }
    if (pw !== pw2) { setPwErr('Passwords do not match.'); return }
    setPwBusy(true)
    const { error } = await supabase.auth.updateUser({ password: pw })
    setPwBusy(false)
    if (error) { setPwErr(error.message); return }
    setPwMsg('Password changed.'); setPw(''); setPw2(''); setShowPw(false)
  }

  async function doReset() {
    if (!window.confirm('Delete all your accounts and transactions? Fresh zero-balance accounts will be created on next load.')) return
    setResetBusy(true); setResetMsg('')
    try {
      await resetDemoData()
      setResetMsg('Data cleared. Reloading…')
      setTimeout(() => { navigate('/app', { replace: true }); window.location.reload() }, 600)
    } catch (err) { setResetMsg(err.message) } finally { setResetBusy(false) }
  }

  function goSecurity(opener) {
    setTab('security')
    if (opener === 'pin') setShowPin(true)
    if (opener === 'pw') setShowPw(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const hasCo = profile?.co_name

  return (
    <div className="dc">
      {/* Banner */}
      <div className="acct__banner">
        <div className="acct__id">
          <div className="acct__avatarwrap">
            <span className="acct__avatar">
              {avatarUrl ? <img src={avatarUrl} alt={name} /> : initials(name)}
            </span>
            <label className="acct__avatarbtn" title="Change photo">
              {avatarBusy ? '…' : I.camera}
              <input type="file" accept="image/*" onChange={handleAvatar} hidden disabled={avatarBusy} />
            </label>
          </div>
          <div>
            <div className="acct__name">
              <h1>{name}</h1>
              <span className="acct__badge">{(profile?.account_type || 'Personal Account').toUpperCase()}</span>
            </div>
            <p className="acct__email">{user?.email}</p>
            <div className="acct__chips">
              {checking && <span className="acct__chip">{I.bank} Checking: <strong>{checking.account_number}</strong></span>}
              {savings && <span className="acct__chip">{I.bank} Savings: <strong>{savings.account_number}</strong></span>}
            </div>
            {avatarErr && <p className="acct__avataremsg">{avatarErr}</p>}
          </div>
        </div>
        <div className="acct__actions">
          <button type="button" className="btn btn--ghost-light" onClick={() => goSecurity('pin')}>{I.pin} Change PIN</button>
          <button type="button" className="btn btn--ghost-light" onClick={() => goSecurity('pw')}>{I.lock} Password</button>
        </div>
      </div>

      {/* Co-Account Holder */}
      <div className="panel acct__co">
        <div className="acct__co-head">
          <span className="acct__co-icon">{I.users}</span>
          <div>
            <strong>Co-Account Holder Details</strong>
            <small>Joint account co-owner information &amp; status</small>
          </div>
          {hasCo && <span className="acct__verified">{I.check} Verified Co-Signer</span>}
        </div>
        {hasCo ? (
          <div className="acct__co-grid">
            <div className="acct__co-field"><small>FULL LEGAL NAME</small><strong>{profile.co_name}</strong></div>
            <div className="acct__co-field"><small>RELATIONSHIP</small><strong>{profile.co_relationship || '—'}</strong></div>
            <div className="acct__co-field"><small>CONTACT EMAIL</small><strong>{profile.co_email || '—'}</strong></div>
            <div className="acct__co-field"><small>CONTACT PHONE</small><strong>{profile.co_phone || '—'}</strong></div>
          </div>
        ) : (
          <p className="muted" style={{ margin: 0 }}>No co-account holder added. Add one under <button type="button" className="linklike" onClick={() => setTab('personal')}>Personal info</button>.</p>
        )}
      </div>

      {/* Tabs */}
      <div className="acct__tabs">
        <button className={`acct__tab${tab === 'personal' ? ' is-active' : ''}`} onClick={() => setTab('personal')}>{I.person} Personal info</button>
        <button className={`acct__tab${tab === 'banking' ? ' is-active' : ''}`} onClick={() => setTab('banking')}>{I.bank} Account Numbers &amp; Banking</button>
        <button className={`acct__tab${tab === 'security' ? ' is-active' : ''}`} onClick={() => setTab('security')}>{I.shield} Security &amp; Credentials</button>
      </div>

      {tab === 'personal' && (
        <div className="panel">
          <h2 className="acct__section">{I.person} Personal Information</h2>
          <form onSubmit={saveProfile}>
            <div className="dc__grid">
              <div className="dc__field">
                <label>Full Legal Name</label>
                <input type="text" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
              </div>
              <div className="dc__field">
                <label>Email Address</label>
                <input type="email" value={user?.email || ''} readOnly disabled />
              </div>
              <div className="dc__field">
                <label>Phone Number</label>
                <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+1 234 567 890" />
              </div>
              <div className="dc__field">
                <label>Country</label>
                <input type="text" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} placeholder="Country" />
              </div>
            </div>

            <div className="acct__divider"><span>Co-Account Holder (optional)</span></div>
            <div className="dc__grid">
              <div className="dc__field">
                <label>Full Legal Name</label>
                <input type="text" value={form.co_name} onChange={(e) => setForm({ ...form, co_name: e.target.value })} placeholder="Co-signer name" />
              </div>
              <div className="dc__field">
                <label>Relationship</label>
                <select value={form.co_relationship} onChange={(e) => setForm({ ...form, co_relationship: e.target.value })}>
                  <option value="">Select relationship</option>
                  {RELATIONSHIPS.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div className="dc__field">
                <label>Contact Email</label>
                <input type="email" value={form.co_email} onChange={(e) => setForm({ ...form, co_email: e.target.value })} placeholder="name@email.com" />
              </div>
              <div className="dc__field">
                <label>Contact Phone</label>
                <input type="tel" value={form.co_phone} onChange={(e) => setForm({ ...form, co_phone: e.target.value })} placeholder="+1 234 567 890" />
              </div>
            </div>

            {saveErr && <div className="alert alert--error">{saveErr}</div>}
            {saveMsg && <div className="alert alert--success">{saveMsg}</div>}
            <div className="acct__save">
              <button type="submit" className="btn btn--primary btn--lg" disabled={saveBusy}>{saveBusy ? 'Saving…' : 'Save Profile Changes'}</button>
            </div>
          </form>
        </div>
      )}

      {tab === 'banking' && (
        <div className="panel">
          <h2 className="acct__section">{I.bank} Active Banking Accounts &amp; Numbers</h2>
          {accounts.length === 0 ? <p className="muted">No accounts found.</p> : (
            <div className="acct__accounts">
              {accounts.map((a) => {
                const meta = ACCT_META[a.type] || ACCT_META.checking
                return (
                  <div key={a.id} className={`acct__acctcard acct__acctcard--${a.type}`}>
                    <div className="acct__acctcard-head">
                      <span>{I.bank} {meta.label}</span>
                      <span className="acct__acctbadge">{meta.badge}</span>
                    </div>
                    <small>{meta.numLabel}</small>
                    <strong className="acct__acctnum">{a.account_number}</strong>
                    <div className="acct__acctbal">
                      <span>{meta.balLabel}</span>
                      <strong>{formatCurrency(a.balance)}</strong>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {tab === 'security' && (
        <div className="panel">
          <h2 className="acct__section">{I.shield} Security &amp; Authentication Controls</h2>
          <div className="acct__seccards">
            <div className="acct__seccard">
              <div className="acct__seccard-head">{I.lock} <strong>Account Password</strong></div>
              <p>Regularly update your login password to ensure security.</p>
              {!showPw ? (
                <button type="button" className="btn btn--primary" onClick={() => setShowPw(true)}>Update Password</button>
              ) : (
                <form onSubmit={changePassword} className="acct__secform">
                  <div className="dc__field"><label>New Password</label>
                    <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" minLength={6} /></div>
                  <div className="dc__field"><label>Confirm New Password</label>
                    <input type="password" value={pw2} onChange={(e) => setPw2(e.target.value)} autoComplete="new-password" /></div>
                  {pwErr && <div className="alert alert--error">{pwErr}</div>}
                  {pwMsg && <div className="alert alert--success">{pwMsg}</div>}
                  <div className="acct__secbtns">
                    <button type="submit" className="btn btn--primary" disabled={pwBusy}>{pwBusy ? 'Updating…' : 'Save Password'}</button>
                    <button type="button" className="btn btn--outline" onClick={() => setShowPw(false)}>Cancel</button>
                  </div>
                </form>
              )}
              {pwMsg && !showPw && <div className="alert alert--success" style={{ marginTop: 12 }}>{pwMsg}</div>}
            </div>

            <div className="acct__seccard">
              <div className="acct__seccard-head">{I.pin} <strong>Transaction PIN</strong></div>
              <p>4-digit authorization PIN for approving money transfers. {pinSet ? 'A PIN is currently set.' : 'No PIN set yet.'}</p>
              {!showPin ? (
                <button type="button" className="btn btn--primary" onClick={() => setShowPin(true)}>{pinSet ? 'Change PIN' : 'Set PIN'}</button>
              ) : (
                <form onSubmit={savePin} className="acct__secform">
                  <div className="dc__field"><label>{pinSet ? 'New PIN' : 'PIN'}</label>
                    <input type="password" inputMode="numeric" maxLength={4} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} placeholder="••••" autoComplete="off" /></div>
                  <div className="dc__field"><label>Confirm PIN</label>
                    <input type="password" inputMode="numeric" maxLength={4} value={pin2} onChange={(e) => setPin2(e.target.value.replace(/\D/g, ''))} placeholder="••••" autoComplete="off" /></div>
                  {pinErr && <div className="alert alert--error">{pinErr}</div>}
                  {pinMsg && <div className="alert alert--success">{pinMsg}</div>}
                  <div className="acct__secbtns">
                    <button type="submit" className="btn btn--primary" disabled={pinBusy}>{pinBusy ? 'Saving…' : 'Save PIN'}</button>
                    <button type="button" className="btn btn--outline" onClick={() => setShowPin(false)}>Cancel</button>
                  </div>
                </form>
              )}
              {pinMsg && !showPin && <div className="alert alert--success" style={{ marginTop: 12 }}>{pinMsg}</div>}
            </div>
          </div>

          <div className="acct__danger">
            <div>
              <strong>Reset account data</strong>
              <small>Clear your accounts and transactions back to fresh zero-balance accounts.</small>
            </div>
            <div className="acct__secbtns">
              {resetMsg && <span className="muted">{resetMsg}</span>}
              <button className="btn btn--outline" onClick={doReset} disabled={resetBusy}>{resetBusy ? 'Clearing…' : 'Reset data'}</button>
              <button className="btn btn--outline" onClick={async () => { await signOut(); navigate('/', { replace: true }) }}>Sign out</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
