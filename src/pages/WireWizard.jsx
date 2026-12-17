import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { ensureSeedAccounts, getCachedAccounts, payOut, lookupAccount, transferToNumber } from '../lib/bank'
import { formatCurrency, maskAccount } from '../lib/format'

const wireIcon = (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="M3 9h18M7 14h4M7 17h2" />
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

const STEPS = ['From Account', 'Recipient Details', 'Amount & PIN']

export default function WireWizard({
  title,
  subtitle,
  recipientFields,
  descBuilder,
  submitLabel = 'Send Wire',
  internal = false,
  numberField = 'account',
}) {
  const { user } = useAuth()
  const [accounts, setAccounts] = useState(() => getCachedAccounts(user))
  const [accountId, setAccountId] = useState(() => {
    const cached = getCachedAccounts(user)
    return cached.find((a) => a.type === 'checking')?.id || cached[0]?.id || ''
  })
  const [step, setStep] = useState(1)
  const [fields, setFields] = useState({})
  const [amount, setAmount] = useState('')
  const [pin, setPin] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [recipient, setRecipient] = useState(null) // internal mode: { holderName, accountLabel }
  const [verifying, setVerifying] = useState(false)

  async function reload() {
    const data = await ensureSeedAccounts(user)
    setAccounts(data)
    setAccountId((prev) => prev || data.find((a) => a.type === 'checking')?.id || data[0]?.id || '')
  }

  useEffect(() => {
    reload().catch((e) => setError(e.message))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  const selected = accounts.find((a) => a.id === accountId)
  const acctNumber = (fields[numberField] || '').replace(/\s/g, '')

  async function verifyRecipient() {
    setError('')
    setRecipient(null)
    if (!/^\d{6,}$/.test(acctNumber)) {
      setError('Enter a valid Lumina Bank account number.')
      return
    }
    if (accounts.some((a) => a.account_number === acctNumber)) {
      setError('That is one of your own accounts — use Internal Transfer instead.')
      return
    }
    setVerifying(true)
    try {
      const found = await lookupAccount(acctNumber)
      if (!found) setError('No Lumina Bank account found with that number.')
      else setRecipient(found)
    } catch (err) {
      setError(err.message)
    } finally {
      setVerifying(false)
    }
  }

  function next() {
    setError('')
    if (step === 2) {
      if (internal) {
        if (!recipient) {
          setError('Verify the recipient account number first.')
          return
        }
      } else {
        const missing = recipientFields.filter((f) => !f.optional && !fields[f.name]?.trim())
        if (missing.length) {
          setError(`Please fill in: ${missing.map((f) => f.label).join(', ')}.`)
          return
        }
      }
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
      if (internal) {
        await transferToNumber({ fromId: accountId, toNumber: acctNumber, amount, memo: descBuilder(fields), pin })
        setSuccess(`${formatCurrency(amount)} sent to ${recipient?.holderName} (acct ••${acctNumber.slice(-4)}).`)
      } else {
        await payOut({ accountId, amount, description: descBuilder(fields), pin })
        setSuccess(`${formatCurrency(amount)} sent to ${fields.beneficiary || 'recipient'} (demo).`)
      }
      setStep(1)
      setFields({})
      setRecipient(null)
      setAmount('')
      setPin('')
      await reload()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="dc">
      <div className="appbanner">
        <div className="appbanner__title">
          <span className="appbanner__icon">{wireIcon}</span>
          <div>
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>
        </div>
        <div className="appbanner__right">
          <span>Selected Balance</span>
          <strong>{formatCurrency(selected?.balance || 0)}</strong>
        </div>
      </div>

      <div className="panel">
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
                <button
                  type="button"
                  key={a.id}
                  className={`wiz__acct${accountId === a.id ? ' is-selected' : ''}`}
                  onClick={() => setAccountId(a.id)}
                >
                  <span className="wiz__acct-icon">{acctIcons[a.type] || acctIcons.checking}</span>
                  <span className="wiz__acct-info">
                    <strong>{a.name}</strong>
                    <small>{maskAccount(a.account_number)}</small>
                  </span>
                  <span className="wiz__acct-bal">{formatCurrency(a.balance)}</span>
                </button>
              ))}
            </div>
            {error && <div className="alert alert--error">{error}</div>}
            <button type="button" className="btn btn--primary btn--block btn--lg" onClick={next} disabled={!accountId}>
              Continue →
            </button>
          </>
        )}

        {step === 2 && (
          <>
            <p className="wiz__heading">RECIPIENT DETAILS</p>
            {internal ? (
              <div className="wiz__lookup">
                <div className="dc__field">
                  <label>Recipient Account Number</label>
                  <div className="wiz__lookup-row">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={fields[numberField] || ''}
                      placeholder="e.g. 0123456789"
                      onChange={(e) => {
                        setFields((prev) => ({ ...prev, [numberField]: e.target.value }))
                        setRecipient(null)
                      }}
                    />
                    <button type="button" className="btn btn--outline" onClick={verifyRecipient} disabled={verifying}>
                      {verifying ? 'Checking…' : 'Verify'}
                    </button>
                  </div>
                </div>
                {recipient && (
                  <div className="wiz__payee">
                    <span className="wiz__payee-check">✓</span>
                    <div>
                      <strong>{recipient.holderName}</strong>
                      <small>{recipient.accountLabel} · acct ••{acctNumber.slice(-4)}</small>
                    </div>
                  </div>
                )}
                <div className="dc__field">
                  <label>Note (Optional)</label>
                  <input
                    type="text"
                    value={fields.note || ''}
                    placeholder="e.g. Rent for June"
                    onChange={(e) => setFields((prev) => ({ ...prev, note: e.target.value }))}
                  />
                </div>
              </div>
            ) : (
              <div className="dc__grid">
                {recipientFields.map((f) => (
                  <div className="dc__field" key={f.name}>
                    <label>{f.label}{f.optional ? ' (Optional)' : ''}</label>
                    <input
                      type="text"
                      value={fields[f.name] || ''}
                      placeholder={f.placeholder}
                      onChange={(e) => setFields((prev) => ({ ...prev, [f.name]: e.target.value }))}
                    />
                  </div>
                ))}
              </div>
            )}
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
            </div>
            {error && <div className="alert alert--error">{error}</div>}
            <div className="wiz__nav">
              <button type="button" className="btn btn--ghost btn--lg" onClick={back}>← Back</button>
              <button type="submit" className="btn btn--primary btn--lg" disabled={busy}>
                {busy ? 'Sending…' : submitLabel}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
