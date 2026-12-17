import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { ensureSeedAccounts, getCachedAccounts, transfer } from '../lib/bank'
import { formatCurrency } from '../lib/format'

export default function Transfer() {
  const { user } = useAuth()
  const [accounts, setAccounts] = useState(() => getCachedAccounts(user))
  const [fromId, setFromId] = useState(() => getCachedAccounts(user)[0]?.id || '')
  const [toId, setToId] = useState(() => getCachedAccounts(user)[1]?.id || '')
  const [amount, setAmount] = useState('')
  const [memo, setMemo] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [busy, setBusy] = useState(false)

  async function loadAccounts() {
    const data = await ensureSeedAccounts(user)
    setAccounts(data)
    if (data.length >= 2) {
      setFromId((prev) => prev || data[0].id)
      setToId((prev) => prev || data[1].id)
    }
  }

  useEffect(() => {
    loadAccounts().catch((err) => setError(err.message))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setBusy(true)
    try {
      await transfer({ fromId, toId, amount, memo })
      setSuccess(`Transferred ${formatCurrency(amount)} successfully.`)
      setAmount('')
      setMemo('')
      await loadAccounts()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="stack">
      <h1 className="page-title">Transfer Money</h1>

      <div className="panel panel--narrow">
        <form onSubmit={handleSubmit} className="form">
          <label>
            From
            <select value={fromId} onChange={(e) => setFromId(e.target.value)}>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} — {formatCurrency(a.balance)}
                </option>
              ))}
            </select>
          </label>

          <label>
            To
            <select value={toId} onChange={(e) => setToId(e.target.value)}>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} — {formatCurrency(a.balance)}
                </option>
              ))}
            </select>
          </label>

          <label>
            Amount
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              required
            />
          </label>

          <label>
            Memo (optional)
            <input
              type="text"
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              placeholder="e.g. Savings top-up"
              maxLength={80}
            />
          </label>

          {error && <div className="alert alert--error">{error}</div>}
          {success && <div className="alert alert--success">{success}</div>}

          <button type="submit" className="btn btn--primary btn--block" disabled={busy}>
            {busy ? 'Processing…' : 'Transfer'}
          </button>
        </form>
      </div>
    </div>
  )
}
