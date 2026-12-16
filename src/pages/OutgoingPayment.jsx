import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { ensureSeedAccounts, debitAccount } from '../lib/bank'
import { formatCurrency } from '../lib/format'

export default function OutgoingPayment({ title, intro, fields = [], descBuilder, submitLabel = 'Send' }) {
  const { user } = useAuth()
  const [accounts, setAccounts] = useState([])
  const [accountId, setAccountId] = useState('')
  const [amount, setAmount] = useState('')
  const [values, setValues] = useState({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function reload() {
    const data = await ensureSeedAccounts(user)
    setAccounts(data)
    setAccountId((prev) => prev || data.find((a) => a.type !== 'loan')?.id || data[0]?.id || '')
  }

  useEffect(() => {
    reload().catch((e) => setError(e.message))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  function update(name) {
    return (e) => setValues((v) => ({ ...v, [name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setBusy(true)
    try {
      await debitAccount({ accountId, amount, description: descBuilder(values) })
      setSuccess(`${formatCurrency(amount)} sent successfully (demo).`)
      setAmount('')
      setValues({})
      await reload()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="stack">
      <h1 className="page-title">{title}</h1>
      <div className="panel panel--narrow">
        {intro && <p className="muted">{intro}</p>}
        <form onSubmit={handleSubmit} className="form">
          <label>
            From account
            <select value={accountId} onChange={(e) => setAccountId(e.target.value)}>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>{a.name} — {formatCurrency(a.balance)}</option>
              ))}
            </select>
          </label>

          {fields.map((f) => (
            <label key={f.name}>
              {f.label}
              <input
                type={f.type || 'text'}
                value={values[f.name] || ''}
                onChange={update(f.name)}
                placeholder={f.placeholder || ''}
                required={f.required !== false}
              />
            </label>
          ))}

          <label>
            Amount
            <input type="number" min="0.01" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" required />
          </label>

          {error && <div className="alert alert--error">{error}</div>}
          {success && <div className="alert alert--success">{success}</div>}

          <button type="submit" className="btn btn--primary btn--block" disabled={busy}>
            {busy ? 'Processing…' : submitLabel}
          </button>
        </form>
      </div>
    </div>
  )
}
