import { formatCurrency } from '../lib/format'

const trendIcon = (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 17l6-6 4 4 7-7" /><path d="M14 7h6v6" />
  </svg>
)
const statIcons = {
  active: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 17l6-6 4 4 7-7" /><path d="M14 7h6v6" /></svg>,
  invested: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></svg>,
  returns: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1v22M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>,
}

export default function Investments() {
  // No investment-plan backend is configured, so the portfolio starts empty.
  const activeCount = 0
  const totalInvested = 0
  const earnedReturns = 0

  return (
    <div className="dc investments-page">
      <div className="appbanner investments-page__banner">
        <div className="appbanner__title">
          <span className="appbanner__icon">{trendIcon}</span>
          <div>
            <h1>Investment Opportunities</h1>
            <p>Select an investment tier and earn competitive ROI returns</p>
          </div>
        </div>
      </div>

      <div className="cardstats investments-page__stats">
        <div className="panel cardstat">
          <div>
            <span>Active Investments</span>
            <strong>{activeCount}</strong>
          </div>
          <span className="cardstat__icon">{statIcons.active}</span>
        </div>
        <div className="panel cardstat">
          <div>
            <span>Total Invested</span>
            <strong>{formatCurrency(totalInvested)}</strong>
          </div>
          <span className="cardstat__icon">{statIcons.invested}</span>
        </div>
        <div className="panel cardstat">
          <div>
            <span>Earned Returns</span>
            <strong className="amount--up">{formatCurrency(earnedReturns)}</strong>
          </div>
          <span className="cardstat__icon cardstat__icon--green">{statIcons.returns}</span>
        </div>
      </div>

      <div className="panel investments-page__tiers">
        <h2 className="inv__heading">Available Investment Tiers</h2>
        <div className="inv__empty">
          <span className="inv__empty-icon">{trendIcon}</span>
          <p>No active investment plans available</p>
        </div>
      </div>
    </div>
  )
}
