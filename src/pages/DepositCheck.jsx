import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { ensureSeedAccounts, addFunds } from '../lib/bank'
import { formatCurrency } from '../lib/format'

const camera = (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
    <circle cx="12" cy="13" r="4" />
  </svg>
)
const scan = (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2" />
    <line x1="3" y1="12" x2="21" y2="12" />
  </svg>
)

function UploadBox({ label, hint, file, onPick }) {
  return (
    <label className="dc__upload">
      <input type="file" accept="image/*" onChange={(e) => onPick(e.target.files[0])} />
      {file ? (
        <img src={URL.createObjectURL(file)} alt={label} className="dc__upload-preview" />
      ) : (
        <>
          <span className="dc__upload-icon">{camera}</span>
          <strong>{label}</strong>
          <small>{hint}</small>
        </>
      )}
    </label>
  )
}

export default function DepositCheck() {
  const { user } = useAuth()
  const [accounts, setAccounts] = useState([])
  const [accountId, setAccountId] = useState('')
  const [amount, setAmount] = useState('')
  const [checkNumber, setCheckNumber] = useState('')
  const [payerBank, setPayerBank] = useState('')
  const [front, setFront] = useState(null)
  const [back, setBack] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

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

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    if (!front || !back) {
      setError('Please upload both the front and back images of the check.')
      return
    }
    setBusy(true)
    try {
      await addFunds({
        accountId,
        amount,
        description: `Mobile check deposit${checkNumber ? ` #${checkNumber}` : ''}${payerBank ? ` — ${payerBank}` : ''}`,
      })
      setSuccess(`Check for ${formatCurrency(amount)} submitted and credited.`)
      setAmount('')
      setCheckNumber('')
      setPayerBank('')
      setFront(null)
      setBack(null)
      await reload()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="dc check-deposit-page">
      <div className="appbanner check-deposit-banner">
        <div className="appbanner__title">
          <span className="appbanner__icon">{scan}</span>
          <div>
            <h1>Remote Check Deposit</h1>
            <p>Deposit paper checks directly using check photo capture</p>
          </div>
        </div>
        <div className="appbanner__right">
          <span>{selected ? `${selected.name} Balance` : 'Balance'}</span>
          <strong>{formatCurrency(selected?.balance || 0)}</strong>
        </div>
      </div>

      <div className="panel check-deposit-panel">
        <form onSubmit={handleSubmit} className="dc__form">
          <div className="dc__grid">
            <div className="dc__field">
              <label>Check Amount</label>
              <div className="dc__amount">
                <span>$</span>
                <input type="number" min="0.01" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" required />
              </div>
            </div>
            <div className="dc__field">
              <label>Deposit to Account</label>
              <select value={accountId} onChange={(e) => setAccountId(e.target.value)}>
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>{a.name} ({a.account_number})</option>
                ))}
              </select>
            </div>

            <div className="dc__field">
              <label>Check Number (Optional)</label>
              <input type="text" value={checkNumber} onChange={(e) => setCheckNumber(e.target.value)} placeholder="e.g. 10024" />
            </div>
            <div className="dc__field">
              <label>Payer Bank Name (Optional)</label>
              <input type="text" value={payerBank} onChange={(e) => setPayerBank(e.target.value)} placeholder="e.g. Chase / Wells Fargo" />
            </div>

            <div className="dc__field">
              <label>Front of Check</label>
              <UploadBox label="Upload Front Image" hint="JPG, PNG, HEIC up to 5MB" file={front} onPick={setFront} />
            </div>
            <div className="dc__field">
              <label>Back of Check (Endorsed)</label>
              <UploadBox label="Upload Back Image" hint="Must be signed & endorsed" file={back} onPick={setBack} />
            </div>
          </div>

          {error && <div className="alert alert--error">{error}</div>}
          {success && <div className="alert alert--success">{success}</div>}

          <button type="submit" className="btn btn--primary btn--block btn--lg" disabled={busy}>
            {busy ? 'Submitting…' : 'Submit Remote Check Deposit →'}
          </button>
        </form>
      </div>
    </div>
  )
}
