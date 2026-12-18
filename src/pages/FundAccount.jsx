import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ensureSeedAccounts } from '../lib/bank'
import { formatCurrency } from '../lib/format'
import { listPaymentMethods } from '../lib/admin'
import { useTranslation } from 'react-i18next'

const gateways = ['Pay with Wire', 'USDT', 'Ethereum', 'Bitcoin']

const Icon = ({ type }) => {
  const common = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
  if (type === 'download') return <svg {...common}><path d="M12 3v12m0 0 5-5m-5 5-5-5M4 17v3h16v-3" /></svg>
  if (type === 'shield') return <svg {...common}><path d="M12 3 20 6v5c0 5-3.4 8.5-8 10-4.6-1.5-8-5-8-10V6l8-3Z"/><path d="m9 12 2 2 4-4"/></svg>
  if (type === 'info') return <svg {...common}><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></svg>
  if (type === 'arrow') return <svg {...common}><path d="M4 12h15m-6-6 6 6-6 6"/></svg>
  if (type === 'dollar') return <svg {...common}><path d="M12 2v20m5-16H9a3 3 0 0 0 0 6h6a3 3 0 0 1 0 6H6"/></svg>
  return <svg {...common}><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18m-10 4h.01"/><circle cx="8" cy="14" r="1.5"/></svg>
}

export default function FundAccount({ title = 'Fund Account', defaultDesc = 'Account funding' }) {
  const { t } = useTranslation()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [accounts, setAccounts] = useState([])
  const [accountId, setAccountId] = useState('')
  const [amount, setAmount] = useState('')
  const [gateway, setGateway] = useState('')
  const [error, setError] = useState('')
  const [paymentMethods, setPaymentMethods] = useState({})

  async function reload() {
    const data = await ensureSeedAccounts(user)
    setAccounts(data)
    setAccountId((prev) => prev || data[0]?.id || '')
  }

  useEffect(() => {
    reload().catch((e) => setError(e.message))
    listPaymentMethods().then((rows) => setPaymentMethods(Object.fromEntries(rows.map((row) => [row.method, row])))).catch((e) => setError(e.message))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!gateway) { setError(t('fund.selectError')); return }
    navigate('/app/payment', { state: { gateway, amount: Number(amount), accountId, description: defaultDesc } })
  }

  const balance = accounts.reduce((total, account) => total + Number(account.balance || 0), 0)

  return (
    <div className="fund-page">
      <section className="fund-hero">
        <div className="fund-hero__title">
          <Icon type="card" />
          <div><h1>{title === 'Fund Account' ? t('fund.title') : title}</h1><p>{t('fund.subtitle')}</p></div>
        </div>
        <div className="fund-hero__balance"><span>{t('fund.available')}</span><strong>{formatCurrency(balance)}</strong></div>
      </section>

      <form className="fund-panel" onSubmit={handleSubmit}>
        <div className="fund-section-label"><Icon type="card"/><span>{t('fund.selectGateway')}</span></div>
        <div className="fund-gateways" role="radiogroup" aria-label="Select payment gateway">
          {gateways.map((name) => (
            <button key={name} type="button" role="radio" aria-checked={gateway === name} className={`fund-gateway ${gateway === name ? 'is-selected' : ''}`} onClick={() => { setGateway(name); setError('') }}>
              <span className="fund-gateway__icon"><Icon type="card" /></span>
              <span className="fund-gateway__copy">
                <strong>{name === 'Pay with Wire' ? 'Bank Transfer' : name}</strong>
                <small>{name === 'Pay with Wire' ? 'bank to bank money transfer.' : t('fund.speed')}</small>
              </span>
              <span className="fund-gateway__radio" />
            </button>
          ))}
        </div>

        {gateway && <div className="fund-wire-details">
          <strong>{gateway === 'Pay with Wire' ? t('fund.wireDetails') : t('fund.paymentDetails', { method: gateway })}</strong>
          {paymentMethods[gateway]?.qr_url && <img className="payment-qr" src={paymentMethods[gateway].qr_url} alt={`${gateway} payment QR code`} />}
          <div className="payment-address"><code>{paymentMethods[gateway]?.address || t('fund.notConfigured')}</code></div>
          <small>{gateway === 'Pay with Wire' ? t('fund.wireHelp') : t('fund.walletHelp')}</small>
        </div>}

        <label className="fund-amount-label" htmlFor="fund-amount"><span className="fund-section-label"><Icon type="dollar"/><span>{t('fund.amount')}</span></span></label>
        <div className="fund-amount-field"><span>$</span><input id="fund-amount" type="number" min="0.01" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" required /></div>
        <p className="fund-hint"><Icon type="info"/> {t('fund.autoCredit')}</p>

        {accounts.length > 1 && <label className="fund-account-select">{t('fund.depositTo')}<select value={accountId} onChange={(e) => setAccountId(e.target.value)}>{accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select></label>}

        <div className="fund-security"><Icon type="shield"/><div><strong>{t('fund.securityTitle')}</strong><p>{t('fund.securityText')}</p></div></div>
        {error && <div className="alert alert--error">{error}</div>}
        <button type="submit" className="fund-submit">{t('fund.proceed')}<Icon type="arrow"/></button>
      </form>
    </div>
  )
}
