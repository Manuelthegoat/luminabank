import { useEffect, useMemo, useState } from 'react'
import { getAccounts, getTransactions } from '../lib/bank'
import { formatCurrency, formatDate } from '../lib/format'

const fileIcon = (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
    <path d="M14 3v5h5M9 13h6M9 17h6" />
  </svg>
)

function toInput(d) {
  return d.toISOString().slice(0, 10)
}
function daysAgo(n) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d
}

export default function Statements() {
  const [accounts, setAccounts] = useState([])
  const [tx, setTx] = useState([])
  const [accountId, setAccountId] = useState('')
  const [from, setFrom] = useState(toInput(daysAgo(30)))
  const [to, setTo] = useState(toInput(new Date()))
  const [preview, setPreview] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([getAccounts(), getTransactions(500)])
      .then(([a, t]) => {
        setAccounts(a)
        setTx(t)
        setAccountId((prev) => prev || a.find((x) => x.type === 'checking')?.id || a[0]?.id || '')
      })
      .catch((e) => setError(e.message))
  }, [])

  const account = accounts.find((a) => a.id === accountId)

  function quick(days) {
    if (days === 'ytd') setFrom(toInput(new Date(new Date().getFullYear(), 0, 1)))
    else setFrom(toInput(daysAgo(days)))
    setTo(toInput(new Date()))
  }

  const statement = useMemo(() => {
    if (!account) return null
    const start = new Date(from + 'T00:00:00')
    const end = new Date(to + 'T23:59:59')
    const rows = tx
      .filter((t) => t.account_id === account.id)
      .filter((t) => {
        const d = new Date(t.created_at)
        return d >= start && d <= end
      })
      .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
    const credits = rows.filter((r) => r.type === 'credit').reduce((s, r) => s + Number(r.amount), 0)
    const debits = rows.filter((r) => r.type === 'debit').reduce((s, r) => s + Number(r.amount), 0)
    const closing = Number(account.balance)
    const opening = closing - credits + debits
    return { rows, credits, debits, opening, closing, start, end }
  }, [account, tx, from, to])

  function statementHtml() {
    if (!statement || !account) return ''
    const rows = statement.rows
      .map(
        (r) => `<tr>
          <td>${formatDate(r.created_at)}</td>
          <td>${(r.description || 'Transaction').replace(/</g, '&lt;')}</td>
          <td style="text-align:right;color:${r.type === 'credit' ? '#1b8a5a' : '#c0392b'}">
            ${r.type === 'credit' ? '+' : '-'}${formatCurrency(r.amount)}</td>
        </tr>`
      )
      .join('')
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Lumina Bank Statement</title>
      <style>
        body{font-family:'Segoe UI',system-ui,sans-serif;color:#16202a;margin:40px;}
        .head{display:flex;justify-content:space-between;align-items:center;background:#0a3d62;color:#fff;border-radius:10px;padding:20px 24px;margin-bottom:24px;}
        .brand{font-size:22px;font-weight:800;color:#fff;}
        .brand small{display:flex;align-items:center;gap:5px;margin-top:3px;font-size:12px;font-weight:500;color:#d6e5f2;}
        .fdic-logo{width:26px;height:11px;display:inline-block;color:#fff;}
        h1{font-size:18px;margin:0;color:#fff;}
        .meta{color:#d6e5f2;font-size:13px;}
        .sum{display:flex;gap:28px;margin:18px 0 26px;}
        .sum div span{display:block;font-size:12px;color:#5c6b7a;}
        .sum div strong{font-size:17px;}
        table{width:100%;border-collapse:collapse;font-size:13px;}
        th,td{padding:9px 8px;border-bottom:1px solid #e4e9ef;text-align:left;}
        th{color:#5c6b7a;font-size:11px;text-transform:uppercase;letter-spacing:.05em;}
        .note{margin-top:30px;font-size:11px;color:#8a97a5;}
      </style></head><body>
      <div class="head">
        <div class="brand">Lumina Bank<small>Member <svg class="fdic-logo" viewBox="0 0 38 17" role="img" aria-label="FDIC logo"><text x="0" y="14" fill="currentColor" font-family="Arial, sans-serif" font-size="15" font-weight="800" letter-spacing="-.7">FDIC</text></svg></small></div>
        <div style="text-align:right"><h1>Account Statement</h1>
          <div class="meta">${account.name} ····${String(account.account_number).slice(-4)}<br>
          ${formatDate(statement.start.toISOString())} – ${formatDate(statement.end.toISOString())}</div></div>
      </div>
      <div class="sum">
        <div><span>Opening balance</span><strong>${formatCurrency(statement.opening)}</strong></div>
        <div><span>Total credits</span><strong style="color:#1b8a5a">+${formatCurrency(statement.credits)}</strong></div>
        <div><span>Total debits</span><strong style="color:#c0392b">-${formatCurrency(statement.debits)}</strong></div>
        <div><span>Closing balance</span><strong>${formatCurrency(statement.closing)}</strong></div>
      </div>
      <table><thead><tr><th>Date</th><th>Description</th><th style="text-align:right">Amount</th></tr></thead>
        <tbody>${rows || '<tr><td colspan="3" style="color:#8a97a5">No transactions in this period.</td></tr>'}</tbody></table>
      </body></html>`
  }

  function downloadPdf() {
    const w = window.open('', '_blank')
    if (!w) {
      setError('Allow pop-ups to download the statement.')
      return
    }
    w.document.write(statementHtml())
    w.document.close()
    w.focus()
    w.onload = () => w.print()
    setTimeout(() => w.print(), 400)
  }

  if (error) return <div className="alert alert--error">{error}</div>

  return (
    <div className="dc statements-page">
      <div className="appbanner statements-banner">
        <div className="appbanner__title">
          <span className="appbanner__icon">{fileIcon}</span>
          <div>
            <h1>Account Statements</h1>
            <p>View, preview, and download your account statements</p>
          </div>
        </div>
        <div className="appbanner__right">
          <span>{account ? `${account.name} Balance` : 'Balance'}</span>
          <strong>{formatCurrency(account?.balance || 0)}</strong>
        </div>
      </div>

      <div className="panel statements-panel">
        <div className="dc__grid">
          <div className="dc__field">
            <label>Select Account</label>
            <select value={accountId} onChange={(e) => setAccountId(e.target.value)}>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>{a.name} ({a.account_number})</option>
              ))}
            </select>
          </div>
          <div className="dc__field">
            <label>From Date</label>
            <input type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div className="dc__field">
            <label>To Date</label>
            <input type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} />
          </div>
        </div>

        <div className="stmt__actions">
          <div className="stmt__quick">
            <span>Quick Select:</span>
            <button type="button" className="btn btn--chip" onClick={() => quick(7)}>Last 7 Days</button>
            <button type="button" className="btn btn--chip" onClick={() => quick(30)}>Last 30 Days</button>
            <button type="button" className="btn btn--chip" onClick={() => quick(90)}>Last 90 Days</button>
            <button type="button" className="btn btn--chip" onClick={() => quick('ytd')}>Year to Date (YTD)</button>
          </div>
          <div className="stmt__go">
            <button type="button" className="btn btn--outline" onClick={() => setPreview(statement)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7Z" /><circle cx="12" cy="12" r="3" /></svg>
              On-Screen Preview
            </button>
            <button type="button" className="btn btn--primary" onClick={downloadPdf}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12M7 10l5 5 5-5M5 21h14" /></svg>
              Download PDF Statement
            </button>
          </div>
        </div>
      </div>

      {preview && account && (
        <div className="panel stmt__preview">
          <div className="stmt__phead">
            <div>
              <div className="stmt__brand">Lumina Bank</div>
              <div className="muted">{account.name} ····{String(account.account_number).slice(-4)}</div>
            </div>
            <div className="right">
              <strong>Account Statement</strong>
              <div className="muted">{formatDate(preview.start.toISOString())} – {formatDate(preview.end.toISOString())}</div>
            </div>
          </div>
          <div className="stmt__sum">
            <div><span>Opening</span><strong>{formatCurrency(preview.opening)}</strong></div>
            <div><span>Credits</span><strong className="amount--up">+{formatCurrency(preview.credits)}</strong></div>
            <div><span>Debits</span><strong className="amount--down">−{formatCurrency(preview.debits)}</strong></div>
            <div><span>Closing</span><strong>{formatCurrency(preview.closing)}</strong></div>
          </div>
          <div className="txtable-wrap">
            <table className="txtable">
              <thead><tr><th>Date</th><th>Description</th><th className="right">Amount</th></tr></thead>
              <tbody>
                {preview.rows.length === 0 ? (
                  <tr><td colSpan={3} className="muted">No transactions in this period.</td></tr>
                ) : (
                  preview.rows.map((r) => (
                    <tr key={r.id}>
                      <td data-label="Date">{formatDate(r.created_at)}</td>
                      <td data-label="Description">{r.description || 'Transaction'}</td>
                      <td data-label="Amount" className={`right ${r.type === 'credit' ? 'amount--up' : 'amount--down'}`}>
                        {r.type === 'credit' ? '+' : '−'}{formatCurrency(r.amount)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
