import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { applyForCard } from '../lib/cards'

const I = {
  card: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></svg>,
  layers: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" /></svg>,
  brand: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20M6 15h4" /></svg>,
  user: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>,
  eye: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>,
  back: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></svg>,
  contactless: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M8.5 8.5a5 5 0 0 1 0 7M11.5 6a9 9 0 0 1 0 12M5.5 11a2 2 0 0 1 0 2" /></svg>,
}

const TIERS = [
  { name: 'Standard', fee: 5 },
  { name: 'Gold', fee: 15 },
  { name: 'Platinum', fee: 30 },
  { name: 'Black', fee: 50 },
]

const BRANDS = ['Visa', 'Mastercard', 'American Express', 'Discover']

function BrandMark({ brand }) {
  switch (brand) {
    case 'Mastercard':
      return (
        <span className="brandmark brandmark--mc">
          <span className="brandmark__mc1" />
          <span className="brandmark__mc2" />
        </span>
      )
    case 'American Express':
      return <span className="brandmark brandmark--amex">AMEX</span>
    case 'Discover':
      return <span className="brandmark brandmark--disc">DISC<span>❱</span>VER</span>
    default:
      return <span className="brandmark brandmark--visa">VISA</span>
  }
}

function expDate() {
  const d = new Date()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const yy = String((d.getFullYear() + 4) % 100).padStart(2, '0')
  return `${mm}/${yy}`
}

export default function ApplyCard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const defaultName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || ''

  const [tier, setTier] = useState('Standard')
  const [brand, setBrand] = useState('Visa')
  const [cardholder, setCardholder] = useState(defaultName)
  const [billingStreet, setBillingStreet] = useState('')
  const [city, setCity] = useState('')
  const [country, setCountry] = useState('')
  const [postal, setPostal] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  const last4 = useMemo(() => String(Math.floor(1000 + Math.random() * 9000)), [])
  const exp = useMemo(() => expDate(), [])
  const fee = TIERS.find((t) => t.name === tier)?.fee ?? 0

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (!cardholder.trim()) {
      setError('Enter the cardholder name.')
      return
    }
    setBusy(true)
    try {
      await applyForCard({ tier, brand, cardholder: cardholder.trim(), fee, billingStreet, city, country, postal })
      setDone(true)
      setTimeout(() => navigate('/app/cards'), 1400)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <div className="dc">
      <div className="appbanner">
        <div className="appbanner__title">
          <span className="appbanner__icon">{I.card}</span>
          <div>
            <h1>Apply for Virtual Card</h1>
            <p>Select your card tier and complete instant issuance</p>
          </div>
        </div>
        <button type="button" className="btn btn--ghost-light" onClick={() => navigate('/app/cards')}>
          {I.back} Back
        </button>
      </div>

      <div className="applycard">
        <form className="panel applycard__form" onSubmit={submit}>
          <p className="wiz__heading fund__heading">{I.layers} SELECT CARD TIER</p>
          <div className="applycard__tiers">
            {TIERS.map((t) => (
              <button
                type="button"
                key={t.name}
                className={`applycard__tier${tier === t.name ? ' is-selected' : ''}`}
                onClick={() => setTier(t.name)}
              >
                <strong>{t.name}</strong>
                <small>Fee: ${t.fee}</small>
              </button>
            ))}
          </div>

          <p className="wiz__heading fund__heading">{I.brand} SELECT CARD BRAND</p>
          <div className="applycard__brands">
            {BRANDS.map((b) => (
              <button
                type="button"
                key={b}
                className={`applycard__brand${brand === b ? ' is-selected' : ''}`}
                onClick={() => setBrand(b)}
              >
                <BrandMark brand={b} />
                <span>{b}</span>
              </button>
            ))}
          </div>

          <p className="wiz__heading fund__heading">{I.user} CARDHOLDER &amp; BILLING ADDRESS</p>
          <div className="dc__field">
            <label>Cardholder Name</label>
            <input type="text" value={cardholder} onChange={(e) => setCardholder(e.target.value)} placeholder="Full name" />
          </div>
          <div className="dc__field">
            <label>Billing Street Address</label>
            <input type="text" value={billingStreet} onChange={(e) => setBillingStreet(e.target.value)} placeholder="Street address" />
          </div>
          <div className="applycard__row3">
            <div className="dc__field">
              <label>City</label>
              <input type="text" value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" />
            </div>
            <div className="dc__field">
              <label>Country</label>
              <input type="text" value={country} onChange={(e) => setCountry(e.target.value)} placeholder="Country" />
            </div>
            <div className="dc__field">
              <label>Postal / Zip Code</label>
              <input type="text" value={postal} onChange={(e) => setPostal(e.target.value)} placeholder="00000" />
            </div>
          </div>

          {error && <div className="alert alert--error">{error}</div>}
          {done && <div className="alert alert--success">Card application submitted — pending review.</div>}

          <button type="submit" className="btn btn--primary btn--block btn--lg" disabled={busy}>
            {busy ? 'Submitting…' : 'Submit Card Application →'}
          </button>
        </form>

        <aside className="applycard__aside">
          <p className="applycard__previewhead">{I.eye} Live Card Preview</p>
          <div className={`previewcard previewcard--${tier.toLowerCase()}`}>
            <div className="previewcard__top">
              <span className="previewcard__tier">{tier.toUpperCase()} TIER</span>
              <span className="previewcard__brandrow">
                <span className="previewcard__contactless">{I.contactless}</span>
                <BrandMark brand={brand} />
              </span>
            </div>
            <span className="previewcard__chip" />
            <div className="previewcard__number">
              <span>••••</span><span>••••</span><span>••••</span><span>{last4}</span>
            </div>
            <div className="previewcard__foot">
              <div>
                <small>CARDHOLDER</small>
                <strong>{(cardholder || 'YOUR NAME').toUpperCase()}</strong>
              </div>
              <div className="previewcard__exp">
                <small>EXPIRES</small>
                <strong>{exp}</strong>
              </div>
            </div>
          </div>

          <dl className="applycard__summary">
            <div><dt>Card Tier:</dt><dd>{tier}</dd></div>
            <div><dt>Card Network:</dt><dd>{brand}</dd></div>
            <div><dt>Issuance Fee:</dt><dd>${fee}</dd></div>
          </dl>
        </aside>
      </div>
    </div>
  )
}
