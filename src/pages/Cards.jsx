import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getAccounts } from '../lib/bank'
import { getCard, getCardTxns, fundCard, withdrawCard, setCardStatus, getPendingApplications } from '../lib/cards'
import { formatCurrency } from '../lib/format'

const walletIcon = (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20M6 15h4" />
  </svg>
)
const statIcons = {
  balance: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></svg>,
  activity: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>,
  clock: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>,
}

export default function Cards() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [card, setCard] = useState(null)
  const [txns, setTxns] = useState([])
  const [accounts, setAccounts] = useState([])
  const [apps, setApps] = useState(0)
  const [loading, setLoading] = useState(true)
  const [mode, setMode] = useState(null) // 'fund' | 'withdraw' | 'history' | null
  const [amount, setAmount] = useState('')
  const [accountId, setAccountId] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function reload() {
    const [c, a, p] = await Promise.all([getCard(), getAccounts(), getPendingApplications()])
    setCard(c)
    setAccounts(a)
    setApps(p)
    setAccountId((prev) => prev || a.find((x) => x.type === 'checking')?.id || a[0]?.id || '')
    setTxns(await getCardTxns(c.id))
  }

  useEffect(() => {
    reload().catch((e) => setError(e.message)).finally(() => setLoading(false))
  }, [])

  function openMode(m) {
    setError('')
    setNotice('')
    setAmount('')
    setMode((cur) => (cur === m ? null : m))
  }

  async function submitMove(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      if (mode === 'fund') {
        await fundCard({ card, accountId, amount })
        setNotice(`${formatCurrency(amount)} added to your card.`)
      } else {
        await withdrawCard({ card, accountId, amount })
        setNotice(`${formatCurrency(amount)} moved to your account.`)
      }
      setAmount('')
      setMode(null)
      await reload()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function toggleStatus() {
    setNotice('')
    setError('')
    try {
      const nextStatus = card.status === 'ACTIVE' ? 'FROZEN' : 'ACTIVE'
      await setCardStatus(card.id, nextStatus)
      await reload()
      setNotice(nextStatus === 'FROZEN' ? 'Card frozen.' : 'Card is active.')
    } catch (err) {
      setError(err.message)
    }
  }

  const holder = (user?.user_metadata?.full_name || 'Card Holder').toUpperCase()
  const frozen = card && card.status !== 'ACTIVE'

  const accountOptions = useMemo(
    () => accounts.map((a) => (
      <option key={a.id} value={a.id}>{a.name} — {formatCurrency(a.balance)}</option>
    )),
    [accounts]
  )

  if (loading) return <div className="loading">Loading cards…</div>
  if (!card) return <div className="alert alert--error">{error || 'Could not load your card.'}</div>

  return (
    <div className="dc cards-page">
      <div className="appbanner cards-page__banner">
        <div className="appbanner__title">
          <span className="appbanner__icon">{walletIcon}</span>
          <div>
            <h1>Virtual Card Management</h1>
            <p>Manage, fund, and control your virtual banking cards</p>
          </div>
        </div>
        <button type="button" className="btn btn--ghost-light" onClick={() => navigate('/app/cards/apply')}>+ Apply for Card</button>
      </div>

      <div className="cardstats cards-page__stats">
        <div className="panel cardstat">
          <div>
            <span>Total Card Balance</span>
            <strong>{formatCurrency(card.balance)}</strong>
          </div>
          <span className="cardstat__icon">{statIcons.balance}</span>
        </div>
        <div className="panel cardstat">
          <div>
            <span>Total Transactions</span>
            <strong>{txns.length}</strong>
          </div>
          <span className="cardstat__icon">{statIcons.activity}</span>
        </div>
        <div className="panel cardstat">
          <div>
            <span>Pending Applications</span>
            <strong>{apps}</strong>
          </div>
          <span className="cardstat__icon cardstat__icon--amber">{statIcons.clock}</span>
        </div>
      </div>

      <div className="panel vcard-panel cards-page__panel">
        <div className={`vcard${frozen ? ' is-frozen' : ''}`}>
          <div className="vcard__top">
            <span className="vcard__brand">STANDARD VISA</span>
            <span className="vcard__badges">
              <span className={`vcard__status${frozen ? ' is-frozen' : ''}`}>{card.status}</span>
              <span className="vcard__visa">VISA</span>
            </span>
          </div>
          <div className="vcard__balance">
            <small>Balance</small>
            <strong>{formatCurrency(card.balance)}</strong>
          </div>
          <div className="vcard__row">
            <span>•••• {card.last4}</span>
            <span>EXP {card.exp}</span>
          </div>
          <div className="vcard__holder">{holder}</div>
        </div>

        <div className="vcard__actions">
          <button type="button" className={`btn ${mode === 'fund' ? 'btn--primary' : 'btn--outline'}`} onClick={() => openMode('fund')}>Fund Card</button>
          <button type="button" className={`btn ${mode === 'withdraw' ? 'btn--primary' : 'btn--outline'}`} onClick={() => openMode('withdraw')}>Withdraw</button>
          <button type="button" className="btn btn--outline" onClick={toggleStatus}>{frozen ? 'Activate' : 'Manage'}</button>
          <button type="button" className={`btn ${mode === 'history' ? 'btn--primary' : 'btn--outline'}`} onClick={() => openMode('history')}>History</button>
        </div>

        {notice && <div className="alert alert--success" style={{ marginTop: 16 }}>{notice}</div>}
        {error && <div className="alert alert--error" style={{ marginTop: 16 }}>{error}</div>}

        {(mode === 'fund' || mode === 'withdraw') && (
          <form className="vcard__form" onSubmit={submitMove}>
            <div className="dc__grid">
              <div className="dc__field">
                <label>{mode === 'fund' ? 'From Account' : 'To Account'}</label>
                <select value={accountId} onChange={(e) => setAccountId(e.target.value)}>{accountOptions}</select>
              </div>
              <div className="dc__field">
                <label>Amount</label>
                <div className="dc__amount">
                  <span>$</span>
                  <input type="number" min="0.01" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" required />
                </div>
              </div>
            </div>
            <button type="submit" className="btn btn--primary btn--block btn--lg" disabled={busy}>
              {busy ? 'Processing…' : mode === 'fund' ? 'Fund Card' : 'Withdraw to Account'}
            </button>
          </form>
        )}

        {mode === 'history' && (
          <div className="vcard__history">
            {txns.length === 0 ? (
              <p className="muted">No card transactions yet.</p>
            ) : (
              <div className="txtable-wrap">
                <table className="txtable">
                  <thead><tr><th>Date</th><th>Type</th><th className="right">Amount</th></tr></thead>
                  <tbody>
                    {txns.map((t) => (
                      <tr key={t.id}>
                        <td data-label="Date">{new Date(t.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                        <td data-label="Type">{t.type === 'fund' ? 'Funded' : 'Withdrawal'}</td>
                        <td data-label="Amount" className={`right ${t.type === 'fund' ? 'amount--up' : 'amount--down'}`}>
                          {t.type === 'fund' ? '+' : '−'}{formatCurrency(t.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
