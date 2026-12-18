import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ensureSeedAccounts, getCachedAccounts, getTransactions } from '../lib/bank'
import { formatCurrency, formatDate } from '../lib/format'
import { getProfile } from '../lib/profile'
import Logo from '../components/Logo'

const s = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }
const I = {
  checking: <svg width="20" height="20" viewBox="0 0 24 24" {...s}><rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" /></svg>,
  savings: <svg width="20" height="20" viewBox="0 0 24 24" {...s}><path d="M19 11a7 7 0 0 0-7-5 7 7 0 0 0-7 7c0 1.9.8 3.6 2 4.8V21h3v-2h4v2h3v-3.2c.7-.7 1.2-1.5 1.5-2.4H21v-4h-2Z" /></svg>,
  loan: <svg width="20" height="20" viewBox="0 0 24 24" {...s}><line x1="3" y1="22" x2="21" y2="22" /><polygon points="12 2 20 7 4 7" /><line x1="6" y1="18" x2="6" y2="11" /><line x1="12" y1="18" x2="12" y2="11" /><line x1="18" y1="18" x2="18" y2="11" /></svg>,
  copy: <svg width="14" height="14" viewBox="0 0 24 24" {...s}><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>,
  eye: <svg width="16" height="16" viewBox="0 0 24 24" {...s}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z" /><circle cx="12" cy="12" r="3" /></svg>,
  transfer: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><polyline points="17 1 21 5 17 9" /><path d="M3 11V9a4 4 0 0 1 4-4h14" /><polyline points="7 23 3 19 7 15" /><path d="M21 13v2a4 4 0 0 1-4 4H3" /></svg>,
  deposit: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><path d="M12 3v12" /><polyline points="7 10 12 15 17 10" /><path d="M5 21h14" /></svg>,
  bill: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><path d="M6 2h12v20l-3-2-3 2-3-2-3 2z" /><line x1="9" y1="7" x2="15" y2="7" /><line x1="9" y1="11" x2="15" y2="11" /></svg>,
  person: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>,
  message: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>,
  card: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" /></svg>,
  info: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" /></svg>,
  search: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><circle cx="11" cy="11" r="7" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>,
  dots: <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="19" cy="12" r="2" /></svg>,
}

const actions = [
  { to: '/app/wire', label: 'Transfer', icon: I.transfer },
  { to: '/app/fund', label: 'Deposit', icon: I.deposit },
  { to: '/app/bill-pay', label: 'Pay a bill', icon: I.bill },
  { to: '/app/domestic-wire', label: 'Pay a person', icon: I.person },
  { to: '/app/support', label: 'Message', icon: I.message },
]

function acctIcon(type) {
  if (type === 'savings') return I.savings
  if (type === 'loan') return I.loan
  return I.checking
}


export default function Overview() {
  const { user } = useAuth()
  const [accounts, setAccounts] = useState(() => getCachedAccounts(user))
  const [tx, setTx] = useState([])
  const [error, setError] = useState('')
  const [hidden, setHidden] = useState(true)
  const [copied, setCopied] = useState(null)
  const [avatarUrl, setAvatarUrl] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [moreOpen, setMoreOpen] = useState(false)
  const accountsRef = useRef(null)
  const [activeAccount, setActiveAccount] = useState(0)

  function moveAccount(direction) {
    const next = Math.max(0, Math.min(accounts.length - 1, activeAccount + direction))
    accountsRef.current?.children[next]?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' })
    setActiveAccount(next)
  }

  useEffect(() => {
    let active = true
    ensureSeedAccounts(user)
      .then((accts) => { if (active) setAccounts(accts) })
      .catch((err) => { if (active) setError(err.message) })
    getTransactions(8)
      .then((transactions) => { if (active) setTx(transactions) })
      .catch((err) => { if (active) setError(err.message) })
    return () => { active = false }
  }, [user])

  useEffect(() => {
    let active = true
    getProfile().then((profile) => { if (active) setAvatarUrl(profile?.avatar_url || '') }).catch(() => {})
    return () => { active = false }
  }, [])

  function copyNum(num) {
    navigator.clipboard?.writeText(num)
    setCopied(num)
    setTimeout(() => setCopied(null), 1500)
  }

  const firstName = (user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'there').split(' ')[0]
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
  const recentTransactions = tx.filter((transaction) => {
    const query = searchTerm.trim().toLowerCase()
    return !query || `${transaction.description || ''} ${transaction.accounts?.name || ''}`.toLowerCase().includes(query)
  })
  const paymentActivity = tx.filter((transaction) => /(bill|payment|wire)/i.test(transaction.description || '')).slice(0, 6)
  const transferActivity = tx.filter((transaction) => /transfer/i.test(transaction.description || '')).slice(0, 4)

  function exportRecentTransactions() {
    const rows = [
      ['Description', 'Date', 'Account', 'Type', 'Amount'],
      ...recentTransactions.map((transaction) => [
        transaction.description || '',
        formatDate(transaction.created_at),
        transaction.accounts?.name || '',
        transaction.type === 'credit' ? 'Credit' : 'Debit',
        `${transaction.type === 'credit' ? '' : '-'}${Number(transaction.amount).toFixed(2)}`,
      ]),
    ]
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'recent-transactions.csv'
    link.click()
    URL.revokeObjectURL(url)
    setMoreOpen(false)
  }

  return (
    <div className="ov">
      {error && <div className="alert alert--error">{error}</div>}
      <section className="ov__banner">
        <div className="ov__banner-head">
          <div>
            <div className="ov__date">{today}</div>
            <h1>Hi, {firstName}</h1>
          </div>
          <div className="ov__banner-tools">
            <button className="ov__hide" onClick={() => setHidden((h) => !h)}>
              {I.eye} {hidden ? 'Show' : 'Hide'}
            </button>
            <span className="ov__profile-mark" aria-label={firstName}>
              {avatarUrl ? <img src={avatarUrl} alt="" /> : firstName.slice(0, 1).toUpperCase()}
              <span className="ov__status" role="status" aria-label="Active" title="Active" />
            </span>
          </div>
        </div>

        <div className="ov__account-carousel">
          <div className="ov__accounts" ref={accountsRef} onScroll={(e) => {
            const first = e.currentTarget.firstElementChild
            if (first) setActiveAccount(Math.round(e.currentTarget.scrollLeft / (first.getBoundingClientRect().width + 12)))
          }}>
            {accounts.map((a) => (
              <div key={a.id} className="ov__acct">
                <div className="ov__acct-row">
                  <span className="ov__acct-name">{acctIcon(a.type)} {a.name}</span>
                  <span className="ov__acct-bal">{hidden ? '••••••' : formatCurrency(a.balance)}</span>
                </div>
                <div className="ov__acct-sub">
                  <button className="ov__copy" onClick={() => copyNum(a.account_number)}>
                    Acct: {a.account_number} {I.copy}
                  </button>
                  <span>{copied === a.account_number ? 'Copied!' : <span className="ov__available">Available</span>}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="ov__account-nav">
          <button className="ov__account-arrow" aria-label="Previous account" disabled={activeAccount === 0} onClick={() => moveAccount(-1)}>‹</button>
          <div className="ov__account-dots" aria-label="Account position">
            {accounts.map((account, index) => <button key={account.id} aria-label={`Show ${account.name}`} aria-current={activeAccount === index} onClick={() => {
              accountsRef.current?.children[index]?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' })
              setActiveAccount(index)
            }} />)}
          </div>
          <button className="ov__account-arrow" aria-label="Next account" disabled={activeAccount >= accounts.length - 1} onClick={() => moveAccount(1)}>›</button>
        </div>

        <div className="ov__actions">
          {actions.map((a) => (
            <Link key={a.label} to={a.to} className="ov__action">
              <span className="ov__action-icon">{a.icon}</span>
              <span>{a.label}</span>
            </Link>
          ))}
        </div>
      </section>

      <div className="ov__grid">
        <div className="panel ov__txpanel">
          <div className="panel__head">
            <h2>Transactions</h2>
            <div className="ov__txtools">
              <button aria-label={searchOpen ? 'Close transaction search' : 'Search transactions'} aria-expanded={searchOpen} onClick={() => {
                setSearchOpen((open) => !open)
                setSearchTerm('')
              }}>{I.search}</button>
              <button aria-label="More transaction options" aria-expanded={moreOpen} aria-haspopup="menu" onClick={() => setMoreOpen((open) => !open)}>{I.dots}</button>
              {moreOpen && (
                <div className="ov__txmenu" role="menu">
                  <Link to="/app/transactions" role="menuitem" onClick={() => setMoreOpen(false)}>View all transactions</Link>
                  <button type="button" role="menuitem" onClick={exportRecentTransactions}>Export recent transactions</button>
                </div>
              )}
            </div>
          </div>
          {searchOpen && (
            <label className="ov__txsearch">
              {I.search}
              <input autoFocus type="search" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search recent transactions" aria-label="Search recent transactions" />
            </label>
          )}
          {recentTransactions.length === 0 ? (
            <p className="muted">{tx.length === 0 ? 'No transactions yet.' : 'No recent transactions match your search.'}</p>
          ) : (
            <ul className="txlist">
              {recentTransactions.map((t) => (
                <li key={t.id} className="txlist__item">
                  <div>
                    <div className="txlist__desc">{t.description}</div>
                    <div className="txlist__meta">{formatDate(t.created_at)} • {t.accounts?.name || 'Account'}</div>
                  </div>
                  <div className={t.type === 'credit' ? 'amount amount--up' : 'amount amount--down'}>
                    {t.type === 'credit' ? '+' : '-'}{formatCurrency(t.amount)}
                  </div>
                </li>
              ))}
            </ul>
          )}
          <Link to="/app/transactions" className="ov__seeall">View all transactions →</Link>
        </div>

        <div className="ov__side">
          <div className="panel ov__payments">
            <div className="panel__head">
              <h2>Payments &amp; Bills</h2>
              <Link to="/app/transactions" className="ov__side-more">See more</Link>
            </div>
            <div className="ov__payment-actions">
              <Link to="/app/bill-pay">{I.bill}<span>Pay a bill</span></Link>
              <Link to="/app/domestic-wire">{I.person}<span>Pay a person</span></Link>
            </div>
            {paymentActivity.length ? (
              <div className="ov__activity-list">
                {paymentActivity.map((item) => (
                  <div className="ov__activity-row" key={item.id}>
                    <span className="ov__activity-icon">{I.history}</span>
                    <span className="ov__activity-copy">
                      <strong>{item.description || 'Payment'}</strong>
                      <small>{item.type === 'credit' ? 'Received' : 'Recorded'} · {formatDate(item.created_at)}</small>
                    </span>
                    <strong className={item.type === 'credit' ? 'amount amount--up' : 'amount amount--down'}>{item.type === 'credit' ? '+' : '-'}{formatCurrency(item.amount)}</strong>
                  </div>
                ))}
              </div>
            ) : <p className="ov__empty-note">No recent bill or payment activity.</p>}
          </div>

          <div className="panel ov__quick">
            <div className="ov__quick-brand"><Logo to="/app" className="ov__quick-logo" /></div>
            <div className="ov__quick-actions">
              <Link to="/app/cards">{I.card}<span>Cards</span></Link>
              <Link to="/app/support">{I.message}<span>Message</span></Link>
              <Link to="/app/statements">{I.info}<span>Info</span></Link>
            </div>
          </div>

          <div className="panel">
            <div className="panel__head"><h2>Remote deposits</h2></div>
            <div className="ov__chips">
              <span className="ov__chip ov__chip--navy">● 3 Processing</span>
              <span className="ov__chip ov__chip--green">✓ 1 Accepted</span>
            </div>
          </div>

          <div className="panel">
            <div className="panel__head"><h2>Messages &amp; Alerts</h2><Link to="/app/support" className="ov__alert-more">{I.message}</Link></div>
            <div className="ov__alert-list">
              <div className="ov__alert">
                <span className="ov__alert-icon">{I.message}</span>
                <div>
                  <div className="ov__alert-title">Account Statement Ready</div>
                  <div className="txlist__meta">Your latest monthly statement is now available.</div>
                </div>
                <small>Today</small>
              </div>
              <div className="ov__alert ov__alert--security">
                <span className="ov__alert-icon">{I.info}</span>
                <div>
                  <div className="ov__alert-title">Security Reminder</div>
                  <div className="txlist__meta">Never share your 2FA code or account PIN with anyone.</div>
                </div>
                <small>Nov 20</small>
              </div>
            </div>
          </div>

          <div className="panel ov__transfers">
            <div className="panel__head"><h2>Transfers Overview</h2><Link to="/app/transactions" className="ov__side-more">See more</Link></div>
            {transferActivity.length ? (
              <div className="ov__activity-list">
                {transferActivity.map((item) => (
                  <div className="ov__activity-row" key={item.id}>
                    <span className="ov__activity-copy">
                      <strong>{item.description}</strong>
                      <small>{item.accounts?.name || 'Account'} · {formatDate(item.created_at)}</small>
                    </span>
                    <strong className={item.type === 'credit' ? 'amount amount--up' : 'amount amount--down'}>{item.type === 'credit' ? '+' : '-'}{formatCurrency(item.amount)}</strong>
                  </div>
                ))}
              </div>
            ) : <p className="ov__empty-note">Your recent transfers will appear here.</p>}
          </div>
        </div>
      </div>
    </div>
  )
}
