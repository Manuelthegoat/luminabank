import { useEffect, useState } from 'react'
import { Link, useLocation, Navigate } from 'react-router-dom'
import { formatCurrency } from '../lib/format'
import { submitPaymentProof } from '../lib/payments'
import { listPaymentMethods } from '../lib/admin'

const networks = { Bitcoin: 'Bitcoin', Ethereum: 'Ethereum (ERC-20)', USDT: 'USDT (TRC-20)', 'Pay with Wire': 'Bank wire' }

function PaymentIcon({ type }) {
  if (type === 'upload') return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4m0 0L7 9m5-5 5 5M4 16v4h16v-4" /></svg>
  if (type === 'shield') return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 20 6v5c0 5-3.4 8.5-8 10-4.6-1.5-8-5-8-10V6l8-3Z"/><path d="m9 12 2 2 4-4"/></svg>
  if (type === 'info') return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></svg>
  if (type === 'arrow') return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>
  if (type === 'card') return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/></svg>
  return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></svg>
}

export default function PaymentPage() {
  const { state } = useLocation()
  const [file, setFile] = useState(null)
  const [copied, setCopied] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [paymentMethods, setPaymentMethods] = useState({})
  useEffect(() => {
    listPaymentMethods().then((rows) => setPaymentMethods(Object.fromEntries(rows.map((row) => [row.method, row]))))
      .catch((e) => setError(e.message))
  }, [])

  const payment = paymentMethods[state?.gateway]
  const [reference] = useState(() => `DEP-${crypto.randomUUID().slice(0, 8).toUpperCase()}`)

  if (!state?.gateway || !state?.amount || !state?.accountId) return <Navigate to="/app/fund" replace />

  async function copyAddress() {
    if (!payment?.address) return
    await navigator.clipboard.writeText(payment.address)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    if (!payment?.address) { setError('This payment gateway is not configured yet. Please contact support.'); return }
    if (!file) { setError('Upload your payment confirmation to submit this deposit.'); return }
    setBusy(true)
    try {
      await submitPaymentProof({ file, amount: state.amount, gateway: state.gateway, accountId: state.accountId, reference })
      setSuccess('Your payment proof was submitted for review. Funds will be credited after confirmation.')
      setFile(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="payment-page">
      <section className="payment-hero">
        <div className="payment-hero__heading"><span className="payment-hero__icon"><PaymentIcon type="card" /></span><div><h1>Make Deposit</h1><p>Secure payment processing for your account</p></div></div>
        <div className="payment-hero__badges"><span><PaymentIcon type="shield"/>256-Bit Encrypted</span><span>♙&nbsp; SSL Secure</span></div>
      </section>

      <section className="payment-card payment-summary">
        <span className="payment-eyebrow">TOTAL PAYMENT AMOUNT</span>
        <strong className="payment-total">{formatCurrency(state.amount)}</strong>
        <span className="payment-method"><i /> Payment Method: <b>{state.gateway}</b></span>
        <div className="payment-qr-wrap">
          {payment?.qr_url ? <img className="payment-qr" src={payment.qr_url} alt={`${state.gateway} payment QR code`} /> : payment?.address ? <img className="payment-qr" src={`https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(payment.address)}`} alt={`${state.gateway} payment QR code`} /> : <div className="payment-qr payment-qr--empty"><PaymentIcon type="info"/><span>Payment QR unavailable</span><small>Payment details not configured</small></div>}
        </div>
      </section>

      <section className="payment-card payment-details">
        <div className="payment-card__head"><h2><PaymentIcon type="info"/>Payment Details &amp; Instructions</h2><span>{reference}</span></div>
        <label className="payment-address-label">{state.gateway === 'Pay with Wire' ? 'Wire Account Number' : `Official ${state.gateway} Wallet Address`}</label>
        <div className="payment-address"><code>{payment?.address || 'Payment details not configured'}</code><button type="button" onClick={copyAddress} disabled={!payment?.address}>{copied ? 'Copied!' : 'Copy'}</button></div>
        <p className="payment-network"><b>{networks[state.gateway] || state.gateway}</b><span>Please send the exact amount to avoid deposit delays.</span></p>
      </section>

      <form className="payment-card payment-proof" onSubmit={handleSubmit}>
        <label className="payment-proof__title"><PaymentIcon type="upload"/>Upload Payment Confirmation Proof</label>
        <input type="file" accept="image/png,image/jpeg,image/webp,application/pdf" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        <p className="payment-proof__hint"><PaymentIcon type="info"/>{file ? file.name : 'Upload a screenshot, photo, or PDF of your payment confirmation (up to 5 MB).'}</p>
        {error && <div className="alert alert--error">{error}</div>}
        {success && <div className="alert alert--success">{success}</div>}
        <button type="submit" className="fund-submit" disabled={busy}>{busy ? 'Submitting…' : 'Submit Payment Proof'}<PaymentIcon type="arrow"/></button>
        <Link className="payment-back" to="/app/fund">Back to Fund Account</Link>
      </form>
    </div>
  )
}
