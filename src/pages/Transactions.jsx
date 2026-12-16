import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getTransactions, getAccounts } from '../lib/bank'
import { formatCurrency, formatDate } from '../lib/format'

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'income', label: 'Income' },
  { key: 'expenses', label: 'Expenses' },
]

const inIcon = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 7 7 17M17 17H7V7" />
  </svg>
)
const outIcon = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M7 17 17 7M7 7h10v10" />
  </svg>
)

export default function Transactions() {
  const [tx, setTx] = useState([])
  const [accounts, setAccounts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    let active = true
    Promise.all([getTransactions(200), getAccounts()])
      .then(([t, a]) => {
        if (!active) return
        setTx(t)
        setAccounts(a)
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [])

  const balanceOf = (type) => accounts.find((a) => a.type === type)?.balance || 0

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return tx.filter((t) => {
      if (filter === 'income' && t.type !== 'credit') return false
      if (filter === 'expenses' && t.type !== 'debit') return false
      if (!q) return true
      return (
        (t.description || '').toLowerCase().includes(q) ||
        (t.accounts?.name || '').toLowerCase().includes(q)
      )
    })
  }, [tx, query, filter])

  function exportCsv() {
    const rows = [
      ['Description', 'Date', 'Account', 'Category', 'Status', 'Amount'],
      ...filtered.map((t) => [
        t.description || '',
        formatDate(t.created_at),
        t.accounts?.name || '',
        t.type === 'credit' ? 'Credit' : 'Debit',
        'Completed',
        `${t.type === 'credit' ? '' : '-'}${Number(t.amount).toFixed(2)}`,
      ]),
    ]
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'transactions.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  if (loading) return <div className="loading">Loading transactions…</div>
  if (error) return <div className="alert alert--error">{error}</div>

  return (
    <div className="dc">
      <div className="txb">
        <Link to="/app" className="txb__back">← Dashboard</Link>
        <h1>Transactions</h1>
        <div className="txb__stats">
          <div className="txb__stat">
            <span>Checking Balance</span>
            <strong>{formatCurrency(balanceOf('checking'))}</strong>
          </div>
          <div className="txb__stat">
            <span>Savings Balance</span>
            <strong>{formatCurrency(balanceOf('savings'))}</strong>
          </div>
          <div className="txb__stat">
            <span>Total History Records</span>
            <strong>{tx.length}</strong>
          </div>
        </div>
      </div>

      <div className="panel txf">
        <div className="txf__search">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="text"
            placeholder="Search transactions..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="txf__pills">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              className={`txf__pill${filter === f.key ? ' is-active' : ''}`}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="panel">
        <div className="txlist__head">
          <h2>{filter === 'all' ? 'All Transactions' : filter === 'income' ? 'Income' : 'Expenses'}</h2>
          <button type="button" className="txlist__export" onClick={exportCsv}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3v12M7 10l5 5 5-5M5 21h14" />
            </svg>
            Export
          </button>
        </div>

        {filtered.length === 0 ? (
          <p className="muted" style={{ padding: '18px 0' }}>No transactions match your search.</p>
        ) : (
          <div className="txtable-wrap">
            <table className="txtable">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Date</th>
                  <th>Account</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th className="right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((t) => {
                  const credit = t.type === 'credit'
                  return (
                    <tr key={t.id}>
                      <td data-label="Description">
                        <div className="txrow">
                          <span className={`txrow__icon ${credit ? 'is-in' : 'is-out'}`}>{credit ? inIcon : outIcon}</span>
                          <span className="txrow__text">{t.description || 'Transaction'}</span>
                        </div>
                      </td>
                      <td data-label="Date">{formatDate(t.created_at)}</td>
                      <td data-label="Account">{t.accounts?.name || '—'}</td>
                      <td data-label="Category">
                        <span className={`txbadge ${credit ? 'txbadge--credit' : 'txbadge--debit'}`}>{credit ? 'Credit' : 'Debit'}</span>
                      </td>
                      <td data-label="Status">
                        <span className="txstatus">
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
                          Completed
                        </span>
                      </td>
                      <td data-label="Amount" className={`right ${credit ? 'amount--up' : 'amount--down'}`}>
                        {credit ? '+' : '−'}{formatCurrency(t.amount)}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
