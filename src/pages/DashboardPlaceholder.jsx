import { Link } from 'react-router-dom'

export default function DashboardPlaceholder({ title, blurb }) {
  return (
    <div className="stack">
      <h1 className="page-title">{title}</h1>
      <div className="panel ph">
        <div className="ph__icon" aria-hidden="true">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 16v-4" />
            <path d="M12 8h.01" />
          </svg>
        </div>
        <h2>{title} is coming soon</h2>
        <p className="muted">
          {blurb || `The ${title} feature isn't wired up in this demo yet.`}
        </p>
        <div className="ph__actions">
          <Link to="/app" className="btn btn--primary">Back to Dashboard</Link>
          <Link to="/app/transfer" className="btn btn--outline">Make a Transfer</Link>
        </div>
      </div>
    </div>
  )
}
