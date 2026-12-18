import { useEffect, useMemo, useState } from 'react'
import { getAccounts, getCachedAccounts, payOut } from '../lib/bank'
import { useAuth } from '../context/AuthContext'
import { formatCurrency, maskAccount } from '../lib/format'

const sv = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }
const I = {
  bill: <svg width="26" height="26" viewBox="0 0 24 24" {...sv}><path d="M5 3v18l2-1 2 1 2-1 2 1 2-1 2 1V3l-2 1-2-1-2 1-2-1-2 1Z" /><path d="M9 8h6M9 12h6M9 16h4" /></svg>,
  bolt: <svg width="22" height="22" viewBox="0 0 24 24" {...sv}><path d="M13 2 3 14h7l-1 8 10-12h-7l1-8Z" /></svg>,
  wifi: <svg width="22" height="22" viewBox="0 0 24 24" {...sv}><path d="M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0" /><line x1="12" y1="20" x2="12.01" y2="20" /></svg>,
  phone: <svg width="22" height="22" viewBox="0 0 24 24" {...sv}><rect x="7" y="2" width="10" height="20" rx="2" /><line x1="11" y1="18" x2="13" y2="18" /></svg>,
  play: <svg width="22" height="22" viewBox="0 0 24 24" {...sv}><rect x="2" y="4" width="20" height="16" rx="3" /><path d="m10 9 5 3-5 3V9Z" /></svg>,
  shield: <svg width="22" height="22" viewBox="0 0 24 24" {...sv}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" /></svg>,
  box: <svg width="22" height="22" viewBox="0 0 24 24" {...sv}><path d="M21 8 12 3 3 8l9 5 9-5ZM3 8v8l9 5 9-5V8" /></svg>,
  arrow: <svg width="15" height="15" viewBox="0 0 24 24" {...sv} strokeWidth="2.2"><polyline points="9 6 15 12 9 18" /></svg>,
  send: <svg width="18" height="18" viewBox="0 0 24 24" {...sv} strokeWidth="2"><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>,
  check: <svg width="26" height="26" viewBox="0 0 24 24" {...sv} strokeWidth="2"><circle cx="12" cy="12" r="9" /><path d="m8 12 2.5 2.5L16 9" /></svg>,
  checkBig: <svg width="34" height="34" viewBox="0 0 24 24" {...sv} strokeWidth="2.4"><path d="m5 13 4 4L19 7" /></svg>,
}

function makeRef() {
  const chars = 'ABCDEF0123456789'
  let s = ''
  for (let i = 0; i < 13; i += 1) s += chars[Math.floor(Math.random() * chars.length)]
  return `BILL-${s}`
}

const acctIcons = {
  checking: <svg width="20" height="20" viewBox="0 0 24 24" {...sv}><path d="M3 21h18M4 10h16M5 10V7l7-4 7 4v3M8 10v7M12 10v7M16 10v7" /></svg>,
  savings: <svg width="20" height="20" viewBox="0 0 24 24" {...sv}><path d="M19 10c0-3-3-5-7-5s-7 2-7 5c0 1.5.8 2.8 2 3.7V17h3v-1.5c.6.1 1.3.2 2 .2s1.4-.1 2-.2V17h3v-3.3c1.2-.9 2-2.2 2-3.7Z" /><circle cx="9" cy="9.5" r=".6" fill="currentColor" /></svg>,
  loan: <svg width="20" height="20" viewBox="0 0 24 24" {...sv}><path d="M10 13a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7l-1 1M14 11a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1-1" /></svg>,
}

const CATS = {
  'Utilities': { icon: I.bolt, tone: 'amber' },
  'Internet & Cable': { icon: I.wifi, tone: 'blue' },
  'Telecom & Airtime': { icon: I.phone, tone: 'green' },
  'Streaming': { icon: I.play, tone: 'red' },
  'Insurance': { icon: I.shield, tone: 'teal' },
  'Subscriptions': { icon: I.box, tone: 'slate' },
}

const BILLERS = [
  ['Electric Company', 'Utilities'], ['Gas Company', 'Utilities'], ['Water Authority', 'Utilities'], ['Waste Management', 'Utilities'],
  ['Comcast / Xfinity', 'Internet & Cable'], ['Cox Communications', 'Internet & Cable'], ['Charter Spectrum', 'Internet & Cable'], ['AT&T Internet', 'Internet & Cable'],
  ['AT&T', 'Telecom & Airtime'], ['Verizon', 'Telecom & Airtime'], ['T-Mobile', 'Telecom & Airtime'], ['Airtime Top-Up', 'Telecom & Airtime'],
  ['Netflix', 'Streaming'], ['Hulu', 'Streaming'], ['Disney+', 'Streaming'], ['Spotify', 'Streaming'], ['Apple Music', 'Streaming'], ['YouTube Premium', 'Streaming'],
  ['Health Insurance', 'Insurance'], ['Auto Insurance', 'Insurance'], ['Home Insurance', 'Insurance'], ['Life Insurance', 'Insurance'],
  ['Adobe Creative Cloud', 'Subscriptions'], ['Microsoft 365', 'Subscriptions'], ['Amazon Prime', 'Subscriptions'], ['iCloud Storage', 'Subscriptions'], ['Google One', 'Subscriptions'],
].map(([name, category]) => ({ name, category }))

const FILTERS = ['All Billers', ...Object.keys(CATS)]

export default function BillPay() {
  const { user } = useAuth()
  const [accounts, setAccounts] = useState(() => getCachedAccounts(user))
  const [accountId, setAccountId] = useState(() => {
    const cached = getCachedAccounts(user)
    return cached.find((a) => a.type === 'checking')?.id || cached[0]?.id || ''
  })
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All Billers')
  const [selected, setSelected] = useState(null)
  const [reference, setReference] = useState('')
  const [amount, setAmount] = useState('')
  const [pin, setPin] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [successOpen, setSuccessOpen] = useState(false)
  const [receipt, setReceipt] = useState(null)

  async function reload() {
    const a = await getAccounts()
    setAccounts(a)
    setAccountId((prev) => prev || a.find((x) => x.type === 'checking')?.id || a[0]?.id || '')
  }
  useEffect(() => {
    reload().catch((e) => setError(e.message))
  }, [user])

  const checking = accounts.find((a) => a.type === 'checking') || accounts[0]

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    return BILLERS.filter((b) => {
      if (filter !== 'All Billers' && b.category !== filter) return false
      if (!q) return true
      return b.name.toLowerCase().includes(q) || b.category.toLowerCase().includes(q)
    })
  }, [query, filter])

  function startPay(biller) {
    setSelected(biller)
    setReference('')
    setAmount('')
    setPin('')
    setError('')
    setNotice('')
  }

  function reviewPay(e) {
    e.preventDefault()
    setError('')
    const value = Number(amount)
    if (!Number.isFinite(value) || value <= 0) {
      setError('Enter a valid amount.')
      return
    }
    if (!/^\d{4}$/.test(pin)) {
      setError('Enter your 4-digit transaction PIN.')
      return
    }
    setConfirmOpen(true)
  }

  async function confirmPay() {
    setConfirmOpen(false)
    setError('')
    setBusy(true)
    const value = Number(amount)
    try {
      const ref = makeRef()
      await payOut({
        accountId,
        amount: value,
        description: `Bill payment — ${selected.name}${reference ? ` (Ref: ${reference})` : ''} [${ref}]`,
        pin,
      })
      setReceipt({
        ref,
        biller: selected.name,
        reference: reference || '—',
        amount: value,
        date: new Date(),
      })
      setSelected(null)
      setSuccessOpen(true)
      await reload()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  function payAnother() {
    setReceipt(null)
    setReference('')
    setAmount('')
    setPin('')
    setNotice('')
  }

  // ---------- Payment detail view ----------
  if (selected) {
    const cat = CATS[selected.category]
    return (
      <div className="dc">
        <div className="appbanner">
          <div className="appbanner__title">
            <span className={`appbanner__icon bill__icon--${cat.tone}`}>{cat.icon}</span>
            <div>
              <h1>Pay {selected.name}</h1>
              <p>{selected.category}</p>
            </div>
          </div>
          <button type="button" className="btn btn--ghost-light" onClick={() => setSelected(null)}>← Back</button>
        </div>

        <div className="panel">
          <form onSubmit={reviewPay}>
            <p className="wiz__heading">SELECT SOURCE ACCOUNT</p>
            <div className="wiz__accts">
              {accounts.map((a) => (
                <button type="button" key={a.id} className={`wiz__acct${accountId === a.id ? ' is-selected' : ''}`} onClick={() => setAccountId(a.id)}>
                  <span className="wiz__acct-icon">{acctIcons[a.type] || acctIcons.checking}</span>
                  <span className="wiz__acct-info">
                    <strong>{a.name}</strong>
                    <small>{maskAccount(a.account_number)}</small>
                  </span>
                  <span className="wiz__acct-bal">{formatCurrency(a.balance)}</span>
                </button>
              ))}
            </div>

            <div className="dc__field" style={{ marginBottom: 18 }}>
              <label>Account Number</label>
              <input type="text" value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Enter reference number" />
            </div>

            <div className="dc__grid">
              <div className="dc__field">
                <label>Payment Amount</label>
                <div className="dc__amount">
                  <span>$</span>
                  <input type="number" min="0.01" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" required />
                </div>
              </div>
              <div className="dc__field">
                <label>Transaction PIN</label>
                <input type="password" inputMode="numeric" maxLength={4} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} placeholder="••••" required />
              </div>
            </div>

            {error && <div className="alert alert--error">{error}</div>}

            <button type="submit" className="btn btn--primary btn--block btn--lg" disabled={busy} style={{ marginTop: 20, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 9 }}>
              {busy ? 'Processing…' : <>Review &amp; Pay Bill {I.send}</>}
            </button>
          </form>
        </div>

        {confirmOpen && (
          <div className="modal__scrim" onClick={() => setConfirmOpen(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <h3>Confirm Bill Payment</h3>
              <p>Pay <strong>{formatCurrency(amount)}</strong> to {selected.name}?</p>
              <div className="modal__actions">
                <button type="button" className="btn btn--outline" onClick={() => setConfirmOpen(false)}>Cancel</button>
                <button type="button" className="btn btn--primary" onClick={confirmPay}>Confirm</button>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  // ---------- Receipt view ----------
  if (receipt) {
    return (
      <div className="dc">
        <div className="appbanner">
          <div className="appbanner__title">
            <span className="appbanner__icon bill__icon--green">{I.check}</span>
            <div>
              <h1>Bill Payment Receipt</h1>
              <p>Transaction Ref: {receipt.ref}</p>
            </div>
          </div>
          <button type="button" className="btn btn--ghost-light" onClick={payAnother}>← Back</button>
        </div>

        <div className="panel receipt">
          <div className="receipt__head">
            <span className="receipt__icon">{I.checkBig}</span>
            <h2>Payment Submitted</h2>
            <p className="muted">Your payment request has been received</p>
          </div>
          <dl className="receipt__rows">
            <div><dt>Biller</dt><dd>{receipt.biller}</dd></div>
            <div><dt>Account Reference</dt><dd>{receipt.reference}</dd></div>
            <div><dt>Amount</dt><dd className="loan__green" style={{ color: 'var(--up)' }}>{formatCurrency(receipt.amount)}</dd></div>
            <div><dt>Date</dt><dd>{receipt.date.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })}</dd></div>
          </dl>
          <button type="button" className="btn btn--primary btn--block btn--lg" onClick={payAnother}>Pay Another Bill</button>
        </div>

        {successOpen && (
          <div className="modal__scrim" onClick={() => setSuccessOpen(false)}>
            <div className="modal modal--center" onClick={(e) => e.stopPropagation()}>
              <span className="modal__icon">{I.check}</span>
              <h3>Success</h3>
              <p>Bill payment submitted successfully. We will process it shortly.</p>
              <button type="button" className="btn btn--primary btn--block" onClick={() => setSuccessOpen(false)}>Dismiss</button>
            </div>
          </div>
        )}
      </div>
    )
  }

  // ---------- Biller directory view ----------
  return (
    <div className="dc">
      <div className="appbanner bill__banner">
        <div className="appbanner__title">
          <span className="appbanner__icon">{I.bill}</span>
          <div>
            <h1>Pay a Bill</h1>
            <p>Select a biller category or pay saved billers</p>
          </div>
        </div>
        <div className="appbanner__right">
          <span>Checking Balance</span>
          <strong>{formatCurrency(checking?.balance || 0)}</strong>
        </div>
      </div>

      {notice && <div className="alert alert--success">{notice}</div>}

      <div className="panel bill__directory">
        <div className="bill__search">
          <svg width="18" height="18" viewBox="0 0 24 24" {...sv}><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
          <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search billers (e.g. Netflix, AT&T, Electric, Insurance)..." />
        </div>

        <div className="bill__pills bill__tabs">
          {FILTERS.map((f) => (
            <button key={f} type="button" className={`txf__pill${filter === f ? ' is-active' : ''}`} onClick={() => setFilter(f)}>{f}</button>
          ))}
        </div>

        {error && <div className="alert alert--error">{error}</div>}

        <div className="bill__grid">
          {list.map((b) => {
            const cat = CATS[b.category]
            return (
              <div key={b.name} className="bill__card">
                <span className={`bill__icon bill__icon--${cat.tone}`}>{cat.icon}</span>
                <div className="bill__info">
                  <strong>{b.name}</strong>
                  <small>{b.category}</small>
                </div>
                <button type="button" className="btn btn--primary bill__pay" onClick={() => startPay(b)}>Pay {I.arrow}</button>
              </div>
            )
          })}
          {list.length === 0 && <p className="muted">No billers match your search.</p>}
        </div>
      </div>
    </div>
  )
}
