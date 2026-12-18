import { useEffect, useMemo, useRef, useState } from 'react'
import { getAccounts } from '../lib/bank'
import { formatCurrency } from '../lib/format'
import { PRICE, LABEL, getWallet, listSwaps, executeSwap } from '../lib/crypto'

const I = {
  swap: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 10l-4 4 4 4M3 14h14M17 14l4-4-4-4M21 10H7" /></svg>,
  usd: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></svg>,
  btc: <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M15.3 10.6c.2-1.5-1-2.3-2.6-2.8l.5-2.1-1.3-.3-.5 2c-.3-.1-.7-.2-1-.2l.5-2L9.6 5l-.5 2.1-2.1-.5-.3 1.4s.9.2.9.2c.5.1.6.4.6.7l-1.4 5.9c-.1.2-.2.4-.6.3 0 0-.9-.2-.9-.2l-.7 1.5 2 .5-.5 2.1 1.3.3.5-2.1c.3.1.7.2 1 .3l-.5 2 1.3.3.5-2.1c2.2.4 3.8.2 4.5-1.8.5-1.6 0-2.5-1.2-3.1.9-.2 1.5-.7 1.7-1.9zm-2.9 4.1c-.4 1.6-3 .7-3.9.5l.7-2.8c.8.2 3.5.6 3.2 2.3zm.4-4.1c-.4 1.4-2.6.7-3.3.5l.6-2.5c.7.2 3.1.5 2.7 2z"/></svg>,
  eth: <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3 6.3 12.2 12 15.6l5.7-3.4L12 3Z" opacity=".55"/><path d="M12 16.7 6.3 13.3 12 21l5.7-7.7-5.7 3.4Z"/></svg>,
  usdt: <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M13 7.6V6.1h4.6V4H6.4v2.1H11v1.5c-3.1.2-5.4.9-5.4 1.8s2.3 1.6 5.4 1.8V18h2v-6.8c3.1-.2 5.4-.9 5.4-1.8S16.1 7.8 13 7.6Zm-1 2.9c-3.1 0-5.6-.5-5.6-1.2 0-.5 1.9-1 4.6-1.1v1.9c.3 0 .7.1 1 .1s.7 0 1-.1V8.2c2.7.1 4.6.6 4.6 1.1 0 .7-2.5 1.2-5.6 1.2Z"/></svg>,
  history: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v5h5" /><path d="M3.05 13A9 9 0 1 0 6 5.3L3 8" /><path d="M12 7v5l4 2" /></svg>,
  vert: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 4v16M7 20l-3-3M7 4l3 3M17 20V4M17 4l3 3M17 20l-3-3" /></svg>,
  exchange: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m17 1 4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3" /></svg>,
  refresh: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M23 4v6h-6M1 20v-6h6" /><path d="M3.5 9a9 9 0 0 1 14.9-3.4L23 10M1 14l4.6 4.4A9 9 0 0 0 20.5 15" /></svg>,
  check: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="m8 12 2.5 2.5L16 9" /></svg>,
}

function fmt8(n) {
  return Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 8, maximumFractionDigits: 8 })
}
function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime()
  const d = Math.floor(diff / 864e5)
  if (d >= 30) return `${Math.floor(d / 30)} month${d >= 60 ? 's' : ''} ago`
  if (d >= 14) return `${Math.floor(d / 7)} weeks ago`
  if (d >= 1) return `${d} day${d > 1 ? 's' : ''} ago`
  const h = Math.floor(diff / 36e5)
  if (h >= 1) return `${h} hour${h > 1 ? 's' : ''} ago`
  return 'just now'
}

export default function DigitalAssets() {
  const [wallet, setWallet] = useState({ BTC: 0, ETH: 0, USDT: 0 })
  const [swaps, setSwaps] = useState([])
  const [checking, setChecking] = useState(null)
  const [source, setSource] = useState('USD')
  const [dest, setDest] = useState('BTC')
  const [amount, setAmount] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [showAll, setShowAll] = useState(false)
  const historyRef = useRef(null)

  async function reload() {
    const [accts, w, s] = await Promise.all([getAccounts(), getWallet(), listSwaps()])
    setChecking(accts.find((a) => a.type === 'checking') || accts[0] || null)
    setWallet(w)
    setSwaps(s)
  }
  useEffect(() => {
    reload().catch((e) => setError(e.message))
  }, [])

  const balances = useMemo(
    () => ({ USD: Number(checking?.balance || 0), BTC: wallet.BTC, ETH: wallet.ETH, USDT: wallet.USDT }),
    [checking, wallet]
  )

  const received = useMemo(() => {
    const a = Number(amount)
    if (!Number.isFinite(a) || a <= 0 || source === dest) return 0
    return (a * PRICE[source]) / PRICE[dest]
  }, [amount, source, dest])

  function flip() {
    setError('')
    setNotice('')
    setSource(dest)
    setDest(source)
    setAmount('')
  }

  function setMax() {
    setAmount(String(balances[source] || 0))
  }

  async function execute() {
    setError('')
    setNotice('')
    const a = Number(amount)
    if (!Number.isFinite(a) || a <= 0) {
      setError('Enter an amount to swap.')
      return
    }
    setBusy(true)
    try {
      const { received: got } = await executeSwap({ source, dest, amount: a, wallet })
      setNotice(`Swapped ${source === 'USD' ? formatCurrency(a) : `${fmt8(a)} ${source}`} → ${dest === 'USD' ? formatCurrency(got) : `${fmt8(got)} ${dest}`}.`)
      setAmount('')
      await reload()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const cards = [
    { cur: 'USD', name: 'USD BALANCE', icon: I.usd, sub: 'Main Account', main: formatCurrency(balances.USD), tone: 'usd' },
    { cur: 'BTC', name: 'BITCOIN', icon: I.btc, main: `${fmt8(balances.BTC)} BTC`, approx: balances.BTC * PRICE.BTC, tone: 'btc' },
    { cur: 'ETH', name: 'ETHEREUM', icon: I.eth, main: `${fmt8(balances.ETH)} ETH`, approx: balances.ETH * PRICE.ETH, tone: 'eth' },
    { cur: 'USDT', name: 'TETHER', icon: I.usdt, main: `${fmt8(balances.USDT)} USDT`, approx: balances.USDT * PRICE.USDT, tone: 'usdt' },
  ]

  const shownSwaps = showAll ? swaps : swaps.slice(0, 5)

  return (
    <div className="dc digital-assets-page">
      <div className="appbanner digital-assets-page__banner">
        <div className="appbanner__title">
          <span className="appbanner__icon">{I.swap}</span>
          <div>
            <h1>Crypto &amp; Currency Swap</h1>
            <p>Instant conversion between fiat balances and cryptocurrency wallets</p>
          </div>
        </div>
        <button type="button" className="btn btn--ghost-light" onClick={() => { setShowAll(true); historyRef.current?.scrollIntoView({ behavior: 'smooth' }) }}>
          {I.history} Swap History
        </button>
      </div>

      <div className="swapcards">
        {cards.map((c) => (
          <div key={c.cur} className="panel swapcard">
            <div className="swapcard__head">
              <span className={`swapcard__icon swapcard__icon--${c.tone}`}>{c.icon}</span>
              <span className="swapcard__name">{c.name}</span>
            </div>
            <div className="swapcard__main">{c.main}</div>
            <div className="swapcard__sub">{c.cur === 'USD' ? c.sub : `≈ ${formatCurrency(c.approx)}`}</div>
          </div>
        ))}
      </div>

      <div className="panel swapbox digital-assets-page__swapbox">
        <div className="swapbox__head">
          <h2>{I.refresh} Swap Instant Exchange</h2>
          <span className="swapbox__badge">Zero Fee Conversion</span>
        </div>

        {notice && <div className="alert alert--success">{notice}</div>}

        <div className="swapbox__row-label">
          <span>Pay From (Source)</span>
          <span className="muted">Available: <strong>{source === 'USD' ? formatCurrency(balances.USD) : `${fmt8(balances[source])} ${source}`}</strong></span>
        </div>
        <div className="swapbox__row">
          <select value={source} onChange={(e) => { setSource(e.target.value); setError('') }}>
            {Object.keys(PRICE).map((c) => <option key={c} value={c}>{LABEL[c]}</option>)}
          </select>
          <div className="swapbox__amount">
            <input type="number" min="0" step="any" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" />
            <button type="button" className="swapbox__max" onClick={setMax}>MAX</button>
          </div>
        </div>

        <div className="swapbox__flip">
          <button type="button" onClick={flip} aria-label="Swap direction">{I.vert}</button>
        </div>

        <div className="swapbox__row-label"><span>Receive To (Destination)</span></div>
        <div className="swapbox__row">
          <select value={dest} onChange={(e) => { setDest(e.target.value); setError('') }}>
            {Object.keys(PRICE).map((c) => <option key={c} value={c}>{LABEL[c]}</option>)}
          </select>
          <div className="swapbox__amount">
            <input type="text" readOnly value={received ? (dest === 'USD' ? received.toFixed(2) : fmt8(received)) : ''} placeholder="0.00" />
          </div>
        </div>

        {error && <div className="alert alert--error">{error}</div>}

        <button type="button" className="btn btn--primary btn--block btn--lg swapbox__go" onClick={execute} disabled={busy || !Number(amount)}>
          {I.check} {busy ? 'Processing…' : 'Execute Swap Now'}
        </button>
      </div>

      <div className="panel digital-assets-page__history" ref={historyRef}>
        <div className="txlist__head">
          <h2>{I.history} Recent Swaps</h2>
          {swaps.length > 5 && (
            <button type="button" className="txlist__export" onClick={() => setShowAll((s) => !s)}>
              {showAll ? 'Show Less' : 'View All History'} ›
            </button>
          )}
        </div>
        {swaps.length === 0 ? (
          <p className="muted" style={{ padding: '14px 0' }}>No swaps yet. Execute a swap to see it here.</p>
        ) : (
          <div className="swaplist">
            {shownSwaps.map((s) => (
              <div key={s.id} className="swaprow">
                <span className="swaprow__icon">{I.exchange}</span>
                <div className="swaprow__info">
                  <strong>{s.from_cur} → {s.to_cur}</strong>
                  <small>{timeAgo(s.created_at)}</small>
                </div>
                <div className="swaprow__amt">
                  <strong>{s.to_cur === 'USD' ? Number(s.amount_to).toFixed(2) : fmt8(s.amount_to)} {s.to_cur}</strong>
                  <small>From {s.from_cur === 'USD' ? Number(s.amount_from).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : fmt8(s.amount_from)} {s.from_cur}</small>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
