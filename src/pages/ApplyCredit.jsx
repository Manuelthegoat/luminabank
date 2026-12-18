import { useEffect, useMemo, useState } from 'react'
import { formatCurrency, formatDate } from '../lib/format'
import { listLoans, createLoan } from '../lib/loans'
import { pushNotification } from '../lib/notifications'

const I = {
  bank: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 21h18M4 10h16M5 10V7l7-4 7 4v3M8 10v7M12 10v7M16 10v7" /></svg>,
  person: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>,
  briefcase: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>,
  home: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 11l9-8 9 8M5 10v10h14V10" /></svg>,
  cap: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M22 10 12 5 2 10l10 5 10-5Z" /><path d="M6 12v5c0 1 2.7 2.5 6 2.5s6-1.5 6-2.5v-5" /></svg>,
  history: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v5h5" /><path d="M3.05 13A9 9 0 1 0 6 5.3L3 8" /><path d="M12 7v5l4 2" /></svg>,
  shield: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" /><path d="m9 12 2 2 4-4" /></svg>,
  send: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></svg>,
  lock: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>,
  doc: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /></svg>,
  calc: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="2" width="16" height="20" rx="2" /><path d="M8 6h8M8 10h8M8 14h3M8 18h3M15 14v4" /></svg>,
}

const TYPES = [
  { id: 'personal', name: 'Personal Loan', apr: 5.0, desc: 'Flexible cash financing for individual needs', icon: I.person },
  { id: 'business', name: 'Business Loan', apr: 6.5, desc: 'Working capital & expansion financing', icon: I.briefcase },
  { id: 'mortgage', name: 'Mortgage Loan', apr: 4.2, desc: 'Home purchase & property financing', icon: I.home },
  { id: 'education', name: 'Education Loan', apr: 3.5, desc: 'Tuition & academic advancement loans', icon: I.cap },
]

const DURATIONS = [6, 12, 24, 36, 48, 60]
const INCOMES = ['Under $3,000', '$3,000 - $5,000', '$5,000 - $10,000', '$10,000 - $20,000', 'Over $20,000']

function loadApps() {
  try {
    return JSON.parse(localStorage.getItem(APPS_KEY) || '[]')
  } catch {
    return []
  }
}

export default function ApplyCredit() {
  const [typeId, setTypeId] = useState('personal')
  const [amount, setAmount] = useState('5000')
  const [months, setMonths] = useState(12)
  const [income, setIncome] = useState(INCOMES[1])
  const [purpose, setPurpose] = useState('Personal Expenses')
  const [notice, setNotice] = useState('')
  const [showHistory, setShowHistory] = useState(false)
  const [apps, setApps] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    listLoans().then(setApps).catch((e) => setError(e.message))
  }, [])

  const type = TYPES.find((t) => t.id === typeId)

  const calc = useMemo(() => {
    const P = Number(amount) || 0
    const r = type.apr / 100 / 12
    const n = months
    const monthly = r === 0 ? P / n : (P * r) / (1 - Math.pow(1 + r, -n))
    const total = monthly * n
    const interest = total - P
    return { P, monthly, total, interest }
  }, [amount, months, type])

  async function submit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await createLoan({
        type: type.name,
        apr: type.apr,
        amount: calc.P,
        months,
        monthly: Number(calc.monthly.toFixed(2)),
        total: Number(calc.total.toFixed(2)),
        purpose,
      })
      try { await pushNotification('Loan Application Received', `${type.name} for ${formatCurrency(calc.P)} submitted — under review.`) } catch { /* non-fatal */ }
      setApps(await listLoans())
      setNotice(`${type.name} application for ${formatCurrency(calc.P)} submitted — under review.`)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="dc apply-credit-page">
      <div className="appbanner apply-credit-page__banner">
        <div className="appbanner__title">
          <span className="appbanner__icon">{I.bank}</span>
          <div>
            <h1>Loan &amp; Financing Services</h1>
            <p>Apply for personal, business, mortgage, or education financing with low annual rates</p>
          </div>
        </div>
        <button type="button" className="btn btn--ghost-light" onClick={() => setShowHistory((s) => !s)}>
          {I.history} Loan History &amp; Repayments
        </button>
      </div>

      <div className="loan__types">
        {TYPES.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`loan__type${typeId === t.id ? ' is-selected' : ''}`}
            onClick={() => { setTypeId(t.id); setNotice('') }}
          >
            <div className="loan__type-top">
              <span className="loan__type-icon">{t.icon}</span>
              <span className="loan__apr">{t.apr.toFixed(1)}% APR</span>
            </div>
            <strong>{t.name}</strong>
            <small>{t.desc}</small>
          </button>
        ))}
      </div>

      {showHistory && (
        <div className="panel">
          <h2 className="inv__heading">Loan History &amp; Repayments</h2>
          {apps.length === 0 ? (
            <p className="muted">No loan applications yet.</p>
          ) : (
            <div className="txtable-wrap">
              <table className="txtable">
                <thead><tr><th>Date</th><th>Type</th><th>Amount</th><th>Term</th><th>Monthly</th><th>Status</th></tr></thead>
                <tbody>
                  {apps.map((a) => (
                    <tr key={a.id}>
                      <td data-label="Date">{formatDate(a.created_at)}</td>
                      <td data-label="Type">{a.type}</td>
                      <td data-label="Amount">{formatCurrency(a.amount)}</td>
                      <td data-label="Term">{a.months} mo</td>
                      <td data-label="Monthly">{formatCurrency(a.monthly)}</td>
                      <td data-label="Status"><span className="txbadge txbadge--debit">{a.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <div className="loan__grid">
        <form className="panel loan__form apply-credit-page__form" onSubmit={submit}>
          <div className="loan__form-head">
            <h2>{I.doc} Loan Application Form</h2>
            <span className="loan__form-tag">{type.name}</span>
          </div>

          {notice && <div className="alert alert--success">{notice}</div>}

          <div className="dc__field">
            <label>Requested Amount</label>
            <div className="dc__amount">
              <span>$</span>
              <input type="number" min="100" step="100" value={amount} onChange={(e) => setAmount(e.target.value)} required />
            </div>
          </div>

          <div className="dc__grid">
            <div className="dc__field">
              <label>Loan Duration (Months)</label>
              <select value={months} onChange={(e) => setMonths(Number(e.target.value))}>
                {DURATIONS.map((m) => (
                  <option key={m} value={m}>{m} Months{m % 12 === 0 ? ` (${m / 12} Year${m > 12 ? 's' : ''})` : ''}</option>
                ))}
              </select>
            </div>
            <div className="dc__field">
              <label>Monthly Income Range</label>
              <select value={income} onChange={(e) => setIncome(e.target.value)}>
                {INCOMES.map((x) => <option key={x} value={x}>{x}</option>)}
              </select>
            </div>
          </div>

          <div className="dc__field">
            <label>Loan Purpose / Reason</label>
            <textarea rows={3} value={purpose} onChange={(e) => setPurpose(e.target.value)} />
          </div>

          <div className="loan__terms">
            <strong>{I.shield} Loan Agreement &amp; Approval Terms</strong>
            <p>Upon approval by administration, loan funds will be disbursed directly to your Checking Account, and a monthly repayment schedule will be created.</p>
          </div>

          {error && <div className="alert alert--error">{error}</div>}

          <button type="submit" className="btn btn--primary btn--block btn--lg" disabled={busy}>{I.send} {busy ? 'Submitting…' : 'Submit Loan Application'}</button>
        </form>

        <div className="loan__side">
          <div className="panel loan__summary">
            <div className="loan__summary-head">
              <h2>{I.calc} Amortization Summary</h2>
              <span className="loan__apr-badge">{type.apr}% APR</span>
            </div>
            <div className="loan__estimate">
              <span>ESTIMATED MONTHLY PAYMENT</span>
              <strong>{formatCurrency(calc.monthly)}</strong>
              <small>For {months} Consecutive Months</small>
            </div>
            <dl className="loan__rows">
              <div><dt>Requested Principal</dt><dd>{formatCurrency(calc.P)}</dd></div>
              <div><dt>Annual Interest Rate</dt><dd className="loan__rate">{type.apr}% APR</dd></div>
              <div><dt>Total Estimated Interest</dt><dd className="loan__amber">{formatCurrency(calc.interest)}</dd></div>
              <div><dt>Total Repayable Amount</dt><dd className="loan__green">{formatCurrency(calc.total)}</dd></div>
            </dl>
            <div className="loan__guarantee">{I.lock} Fixed Rate Guarantee</div>
          </div>

          <div className="panel loan__timeline">
            <h2 className="inv__heading">Loan Approval Timeline</h2>
            <ol>
              <li>Submit your loan facility &amp; duration request.</li>
              <li>Bank credit officers review your application within 24 hours.</li>
              <li>Upon approval, funds are disbursed directly to your Checking account.</li>
              <li>Repayments can be made anytime from your dashboard.</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  )
}
