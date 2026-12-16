import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { ensureSeedAccounts } from '../lib/bank'
import { formatCurrency, formatDate, maskAccount } from '../lib/format'

export default function Accounts() {
  const { user } = useAuth()
  const [accounts, setAccounts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    ensureSeedAccounts(user)
      .then((data) => active && setAccounts(data))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [user])

  if (loading) return <div className="loading">Loading accounts…</div>
  if (error) return <div className="alert alert--error">{error}</div>

  return (
    <div className="stack">
      <h1 className="page-title">Your Accounts</h1>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Account</th>
              <th>Type</th>
              <th>Number</th>
              <th>Opened</th>
              <th className="right">Balance</th>
            </tr>
          </thead>
          <tbody>
            {accounts.map((a) => (
              <tr key={a.id}>
                <td data-label="Account">{a.name}</td>
                <td data-label="Type" className="capitalize">{a.type}</td>
                <td data-label="Number">{maskAccount(a.account_number)}</td>
                <td data-label="Opened">{formatDate(a.created_at)}</td>
                <td data-label="Balance" className="right strong">{formatCurrency(a.balance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
