import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { formatCurrency, formatDate } from '../lib/format'
import { listLoans, repayLoan } from '../lib/loans'

const I = {
  receipt: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 3v18l2-1 2 1 2-1 2 1 2-1 2 1V3l-2 1-2-1-2 1-2-1-2 1Z" /><path d="M9 8h6M9 12h6" /></svg>,
  bank: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 21h18M4 10h16M5 10V7l7-4 7 4v3M8 10v7M12 10v7M16 10v7" /></svg>,
  warn: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 8v4M12 16h.01" /></svg>,
  check: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="m8 12 2.5 2.5L16 9" /></svg>,
  vault: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 21h18M4 10h16M5 10V7l7-4 7 4v3M8 10v7M12 10v7M16 10v7" /></svg>,
  clock: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>,
  pay: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></svg>,
}

export default function CreditHistory() {
  const navigate = useNavigate()
  const [apps, setApps] = useState([])
  const [loading, setLoading] = useState(true)
  const [payFor, setPayFor] = useState(null)
  const [amount, setAmount] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function reload() {
    const data = await listLoans()
    setApps(data)
    return data
  }

  useEffect(() => {
    reload().catch((e) => setError(e.message)).finally(() => setLoading(false))
  }, [])

  const stats = useMemo(() => {
    const principal = apps.reduce((s, a) => s + Number(a.amount || 0), 0)
    const repaid = apps.reduce((s, a) => s + Number(a.repaid || 0), 0)
    const outstanding = apps
      .filter((a) => a.status === 'Active')
      .reduce((s, a) => s + Math.max(Number(a.total || 0) - Number(a.repaid || 0), 0), 0)
    return { principal, repaid, outstanding }
  }, [apps])

  function openPay(app) {
    setError('')
    setNotice('')
    setAmount(String(app.monthly || ''))
    setPayFor(payFor?.id === app.id ? null : app)
  }

  async function submitPay(e) {
    e.preventDefault()
    setError('')
    const value = Number(amount)
    if (!Number.isFinite(value) || value <= 0) {
      setError('Enter a valid amount.')
      return
    }
    setBusy(true)
    try {
      const { paid } = await repayLoan({ loan: payFor, amount: value })
      await reload()
      setNotice(`${formatCurrency(paid)} repaid on ${payFor.ref}.`)
      setPayFor(null)
      setAmount('')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  function statusBadge(a) {
    if (a.status === 'Paid') return <span className="txbadge txbadge--credit">Paid</span>
    if (a.status === 'Active') return <span className="txbadge" style={{ background: '#e7f0fa', color: '#1c6aa6' }}>Active</span>
    return <span className="loan__pending">{I.clock} Pending Approval</span>
  }

  return (
    <div className="dc credit-history-page">
      <div className="appbanner credit-history-page__banner">
        <div className="appbanner__title">
          <span className="appbanner__icon">{I.receipt}</span>
          <div>
            <h1>Loan &amp; Repayment Portal</h1>
            <p>Manage active financing, view schedules, and make online repayments</p>
          </div>
        </div>
        <button type="button" className="btn btn--ghost-light" onClick={() => navigate('/app/apply-credit')}>+ Apply for New Loan</button>
      </div>

      <div className="cardstats credit-history-page__stats">
        <div className="panel cardstat">
          <div>
            <span>Active Loan Balance</span>
            <strong>{formatCurrency(stats.outstanding)}</strong>
            <small className="cardstat__sub">Total outstanding loan liability</small>
          </div>
          <span className="cardstat__icon cardstat__icon--amber">{I.warn}</span>
        </div>
        <div className="panel cardstat">
          <div>
            <span>Total Amount Repaid</span>
            <strong className="amount--up">{formatCurrency(stats.repaid)}</strong>
            <small className="cardstat__sub">Repaid across active loans</small>
          </div>
          <span className="cardstat__icon cardstat__icon--green">{I.check}</span>
        </div>
        <div className="panel cardstat">
          <div>
            <span>Total Principal Borrowed</span>
            <strong>{formatCurrency(stats.principal)}</strong>
            <small className="cardstat__sub">Approved facility capital</small>
          </div>
          <span className="cardstat__icon">{I.vault}</span>
        </div>
      </div>

      <div className="panel loanlist-panel">
        <div className="txlist__head">
          <h2>{I.receipt} My Loan Applications &amp; Repayment Schedules</h2>
          <span className="muted">{apps.length} Total Records</span>
        </div>

        {notice && <div className="alert alert--success">{notice}</div>}

        {loading ? (
          <p className="muted" style={{ padding: '14px 0' }}>Loading…</p>
        ) : apps.length === 0 ? (
          <div className="inv__empty">
            <span className="inv__empty-icon">{I.bank}</span>
            <p>No loan applications yet. Apply for a loan to see it here.</p>
          </div>
        ) : (
          <div className="loanlist">
            {apps.map((a) => {
              const repaid = Number(a.repaid || 0)
              const remaining = Math.max(Number(a.total) - repaid, 0)
              const pct = a.total ? Math.min(100, Math.round((repaid / a.total) * 100)) : 0
              const active = a.status === 'Active' || a.status === 'Paid'
              return (
                <div key={a.id} className="loanrow">
                  <div className="loanrow__main">
                    <span className="loanrow__icon">{I.bank}</span>
                    <div className="loanrow__info">
                      <div className="loanrow__title">
                        <strong>{a.type}</strong>
                        <span className="loanrow__ref">Ref: {a.ref}</span>
                      </div>
                      <div className="muted">Applied: {formatDate(a.created_at)} • {a.months} Months @ {Number(a.apr).toFixed(2)}% APR</div>
                    </div>
                    <div className="loanrow__right">
                      <div className="loanrow__col">
                        <small>Total Principal</small>
                        <strong>{formatCurrency(a.amount)}</strong>
                      </div>
                      {active && (
                        <div className="loanrow__col">
                          <small>Remaining Balance</small>
                          <strong className="amount--up">{formatCurrency(remaining)}</strong>
                        </div>
                      )}
                      <div className="loanrow__col">
                        <small>Status</small>
                        {statusBadge(a)}
                      </div>
                      {a.status !== 'Paid' && (
                        <button type="button" className="btn btn--primary loanrow__pay" onClick={() => openPay(a)}>
                          {I.pay} Make Repayment
                        </button>
                      )}
                    </div>
                  </div>

                  {payFor?.id === a.id && (
                    <form className="loanrow__payform" onSubmit={submitPay}>
                      <div className="dc__amount">
                        <span>$</span>
                        <input type="number" min="0.01" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" required />
                      </div>
                      <button type="submit" className="btn btn--primary" disabled={busy}>{busy ? 'Processing…' : 'Repay from Checking'}</button>
                      <button type="button" className="btn btn--ghost" onClick={() => setPayFor(null)}>Cancel</button>
                    </form>
                  )}
                  {payFor?.id === a.id && error && <div className="alert alert--error">{error}</div>}

                  {repaid > 0 && (
                    <div className="loanrow__progress">
                      <div className="loanrow__progress-top">
                        <span>Repayment Progress ({pct}%)</span>
                        <span>Paid: {formatCurrency(repaid)} / {formatCurrency(a.total)}</span>
                      </div>
                      <div className="loanbar"><div className="loanbar__fill" style={{ width: `${pct}%` }} /></div>
                      <div className="loanrow__progress-top loanrow__progress-foot">
                        <span>Monthly Installment: <strong>{formatCurrency(a.monthly)}</strong></span>
                        {a.status !== 'Paid' && <span>Next Payment Due: <strong>{formatDate(new Date(Date.now() + 30 * 864e5).toISOString())}</strong></span>}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
