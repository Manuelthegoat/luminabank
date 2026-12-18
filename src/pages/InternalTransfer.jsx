import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { ensureSeedAccounts, getCachedAccounts, transfer } from '../lib/bank'
import { formatCurrency, maskAccount } from '../lib/format'

const swapIcon = (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M7 10l-4 4 4 4M3 14h14M17 14l4-4-4-4M21 10H7" />
  </svg>
)

const acctIcons = {
  checking: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 21h18M4 10h16M5 10V7l7-4 7 4v3M8 10v7M12 10v7M16 10v7" />
    </svg>
  ),
  savings: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 10c0-3-3-5-7-5s-7 2-7 5c0 1.5.8 2.8 2 3.7V17h3v-1.5c.6.1 1.3.2 2 .2s1.4-.1 2-.2V17h3v-3.3c1.2-.9 2-2.2 2-3.7Z" />
      <circle cx="9" cy="9.5" r=".6" fill="currentColor" />
    </svg>
  ),
  loan: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 13a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7l-1 1M14 11a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1-1" />
    </svg>
  ),
}

const STEPS = ['From Account', 'To Account', 'Amount & PIN']

export default function InternalTransfer() {
  const { user } = useAuth()
  const [accounts, setAccounts] = useState(() => getCachedAccounts(user))
  const [fromId, setFromId] = useState(() => {
    const cached = getCachedAccounts(user)
    return cached.find((a) => a.type === 'checking')?.id || cached[0]?.id || ''
  })
  const [toId, setToId] = useState('')
  const [step, setStep] = useState(1)
  const [amount, setAmount] = useState('')
  const [memo, setMemo] = useState('')
  const [pin, setPin] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function reload() {
    const data = await ensureSeedAccounts(user)
    setAccounts(data)
    setFromId((prev) => prev || data.find((a) => a.type === 'checking')?.id || data[0]?.id || '')
  }

  useEffect(() => {
    reload().catch((e) => setError(e.message))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  const from = accounts.find((a) => a.id === fromId)
  const to = accounts.find((a) => a.id === toId)

  function next() {
    setError('')
    if (step === 2 && !toId) {
      setError('Select a destination account.')
      return
    }
    setStep((s) => Math.min(3, s + 1))
  }

  function back() {
    setError('')
    setStep((s) => Math.max(1, s - 1))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!/^\d{4}$/.test(pin)) {
      setError('Enter your 4-digit transaction PIN.')
      return
    }
    setBusy(true)
    try {
      await transfer({ fromId, toId, amount, memo: memo || `Transfer to ${to?.name || 'account'}`, pin })
      setSuccess(`${formatCurrency(amount)} moved from ${from?.name} to ${to?.name}.`)
      setStep(1)
      setToId('')
      setAmount('')
      setMemo('')
      setPin('')
      await reload()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  function AccountCard({ a, selected, onClick }) {
    return (
      <button type="button" className={`wiz__acct${selected ? ' is-selected' : ''}`} onClick={onClick}>
        <span className="wiz__acct-icon">{acctIcons[a.type] || acctIcons.checking}</span>
        <span className="wiz__acct-info">
          <strong>{a.name}</strong>
          <small>{maskAccount(a.account_number)}</small>
        </span>
        <span className="wiz__acct-bal">{formatCurrency(a.balance)}</span>
      </button>
    )
  }

  return (
    <div className="dc transfer-flow">
      <div className="appbanner transfer-flow__banner">
        <div className="appbanner__title">
          <span className="appbanner__icon">{swapIcon}</span>
          <div>
            <h1>Internal Transfer</h1>
            <p>Move money instantly between your own accounts</p>
          </div>
        </div>
        <div className="appbanner__right">
          <span>Selected Balance</span>
          <strong>{formatCurrency(from?.balance || 0)}</strong>
        </div>
      </div>

      <div className="panel transfer-flow__panel">
        <div className="wiz__steps">
          {STEPS.map((label, i) => {
            const n = i + 1
            return (
              <div key={label} className={`wiz__step${step === n ? ' is-active' : ''}${step > n ? ' is-done' : ''}`}>
                <span className="wiz__num">{step > n ? '✓' : n}</span>
                <span className="wiz__label">{label}</span>
                {i < STEPS.length - 1 && <span className="wiz__line" />}
              </div>
            )
          })}
        </div>

        {success && <div className="alert alert--success">{success}</div>}

        {step === 1 && (
          <>
            <p className="wiz__heading">SELECT SOURCE ACCOUNT</p>
            <div className="wiz__accts">
              {accounts.map((a) => (
                <AccountCard
                  key={a.id}
                  a={a}
                  selected={fromId === a.id}
                  onClick={() => {
                    setFromId(a.id)
                    if (toId === a.id) setToId('')
                  }}
                />
              ))}
            </div>
            {error && <div className="alert alert--error">{error}</div>}
            <button type="button" className="btn btn--primary btn--block btn--lg" onClick={next} disabled={!fromId}>
              Continue →
            </button>
          </>
        )}

        {step === 2 && (
          <>
            <p className="wiz__heading">SELECT DESTINATION ACCOUNT</p>
            <div className="wiz__accts">
              {accounts.filter((a) => a.id !== fromId).map((a) => (
                <AccountCard key={a.id} a={a} selected={toId === a.id} onClick={() => setToId(a.id)} />
              ))}
            </div>
            {error && <div className="alert alert--error">{error}</div>}
            <div className="wiz__nav">
              <button type="button" className="btn btn--ghost btn--lg" onClick={back}>← Back</button>
              <button type="button" className="btn btn--primary btn--lg" onClick={next}>Continue →</button>
            </div>
          </>
        )}

        {step === 3 && (
          <form onSubmit={handleSubmit}>
            <p className="wiz__heading">AMOUNT &amp; PIN</p>
            <div className="dc__grid">
              <div className="dc__field">
                <label>Amount</label>
                <div className="dc__amount">
                  <span>$</span>
                  <input type="number" min="0.01" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" required />
                </div>
              </div>
              <div className="dc__field">
                <label>Transaction PIN</label>
                <input type="password" inputMode="numeric" maxLength={4} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} placeholder="••••" required />
              </div>
              <div className="dc__field">
                <label>Memo (Optional)</label>
                <input type="text" value={memo} onChange={(e) => setMemo(e.target.value)} placeholder="e.g. Move to savings" />
              </div>
            </div>
            {error && <div className="alert alert--error">{error}</div>}
            <div className="wiz__nav">
              <button type="button" className="btn btn--ghost btn--lg" onClick={back}>← Back</button>
              <button type="submit" className="btn btn--primary btn--lg" disabled={busy}>
                {busy ? 'Transferring…' : 'Transfer Funds'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
