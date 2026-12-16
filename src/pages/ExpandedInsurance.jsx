import { useState } from 'react'
import { Link } from 'react-router-dom'

const s = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }
const I = {
  shield: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" /></svg>,
  file: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="8" y1="13" x2="16" y2="13" /><line x1="8" y1="17" x2="16" y2="17" /></svg>,
  dollar: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>,
  clock: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>,
  badge: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" /></svg>,
  arrow: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>,
  login: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /><polyline points="10 17 15 12 10 7" /><line x1="15" y1="12" x2="3" y2="12" /></svg>,
  table: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><rect x="3" y="4" width="18" height="16" rx="2" /><line x1="3" y1="10" x2="21" y2="10" /><line x1="12" y1="4" x2="12" y2="20" /></svg>,
  chevron: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><polyline points="6 9 12 15 18 9" /></svg>,
}

const FEATURES = [
  { icon: I.shield, title: 'Up to $150 Million', sub: 'Total combined FDIC coverage' },
  { icon: I.file, title: 'Single Statement', sub: 'One bank point of contact' },
  { icon: I.dollar, title: 'Competitive Yields', sub: 'Market-rate returns' },
  { icon: I.clock, title: 'Full Liquidity Options', sub: 'Demand deposit accessibility' },
]

const ROWS = [
  { label: 'Access to Funds', cd: 'Fixed maturities (4 weeks to 2 years). Early withdrawal subject to penalty.', dda: 'Anytime without penalty (full liquid access).', accent: 'dda' },
  { label: 'Maximum Deposit Limit', cd: '$50 Million', dda: '$100 Million' },
  { label: 'Combined Protection Cap*', cd: '$150 Million', dda: '$150 Million', accent: 'both' },
  { label: 'Ideal Customer Profile', cd: 'Depositors seeking maximum CD interest returns with fixed investment horizons.', dda: 'Depositors needing expanded FDIC protection with daily liquidity for operating capital.' },
]

const FAQS = [
  { q: 'Will I receive multiple tax forms or bank statements?', a: 'No. You keep a single relationship with Lumina Bank and receive one consolidated statement and tax form, even though your deposits are placed across multiple network banks.' },
  { q: 'How do I place funds into IntraFi® Network Deposits?', a: 'Sign in to your account portal and enroll in IntraFi® Network Deposits. Balances above the standard $250,000 limit are automatically allocated across the network for you.' },
]

export default function ExpandedInsurance() {
  const [open, setOpen] = useState(null)

  return (
    <div className="mkt">
      <div className="mkt__crumbbar">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span><span className="breadcrumb__sep">›</span><span>Personal</span></span>
            <span><span className="breadcrumb__sep">›</span><span>Products &amp; Services</span></span>
            <span className="breadcrumb__sep">›</span>
            <span className="breadcrumb__current">Expanded FDIC Insurance</span>
          </nav>
        </div>
      </div>

      {/* Hero */}
      <section className="fdic__hero">
        <div className="container">
          <span className="fdic__badge">{I.badge} MULTI-MILLION DOLLAR PROTECTION</span>
          <h1>Expanded FDIC Insurance Protection</h1>
          <p>Protect large deposits up to $150 Million with full FDIC backing while maintaining a single relationship with Lumina Bank.</p>
          <div className="fdic__herobtns">
            <Link to="/login" className="btn btn--success btn--lg">{I.login} Enroll in IntraFi® Deposits</Link>
            <a href="#compare" className="btn btn--outline-light btn--lg">{I.table} Compare CD vs. DDA/MMDA</a>
          </div>
        </div>
      </section>

      {/* Feature strip */}
      <section className="fdic__strip">
        <div className="container fdic__strip-grid">
          {FEATURES.map((f) => (
            <div key={f.title} className="fdic__feature">
              <span className="fdic__feature-ic">{f.icon}</span>
              <div>
                <strong>{f.title}</strong>
                <small>{f.sub}</small>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="fdic__how container">
        <p className="fdic__eyebrow">INTRAFI® NETWORK DEPOSITS</p>
        <h2>How IntraFi® Expanded Insurance Works</h2>
        <p className="fdic__lead">
          Standard FDIC insurance covers up to $250,000 per depositor. Through our partnership with
          IntraFi® Network Deposits, balances over $250,000 are automatically divided into increments
          under $250,000 and placed across a nationwide network of FDIC-insured banks. You receive full
          multi-million dollar FDIC insurance while enjoying the convenience of working directly with Lumina Bank.
        </p>
      </section>

      {/* Comparison */}
      <section id="compare" className="fdic__compare container">
        <div className="fdic__compare-head">
          <h3>{I.table} IntraFi® Deposit Solution Comparison</h3>
          <span className="fdic__compare-tag">{I.shield} FDIC Insured Protection</span>
        </div>
        <div className="fdic__table">
          <div className="fdic__trow fdic__trow--head">
            <span>Feature</span>
            <span className="fdic__accent">IntraFi® CD Option</span>
            <span className="fdic__accent">IntraFi® DDA / MMDA Option</span>
          </div>
          {ROWS.map((r) => (
            <div key={r.label} className="fdic__trow">
              <span className="fdic__tlabel">{r.label}</span>
              <span className={r.accent === 'both' ? 'fdic__accent' : ''}>{r.cd}</span>
              <span className={r.accent === 'dda' || r.accent === 'both' ? 'fdic__accent' : ''}>{r.dda}</span>
            </div>
          ))}
        </div>
        <p className="fdic__fineprint">* Combined protection cap reflects the maximum aggregate FDIC coverage available through network placement. Illustrative figures for a demo bank.</p>
      </section>

      {/* FAQs */}
      <section className="fdic__faqs container">
        <h2>Expanded FDIC Insurance FAQs</h2>
        <p className="fdic__faqsub">Answers to common questions about IntraFi® Network placement.</p>
        <div className="fdic__faqlist">
          {FAQS.map((item, i) => (
            <div key={item.q} className={`fdic__faq${open === i ? ' is-open' : ''}`}>
              <button type="button" className="fdic__faqq" onClick={() => setOpen(open === i ? null : i)}>
                <span>{item.q}</span>
                <span className="fdic__faqchev">{I.chevron}</span>
              </button>
              {open === i && <div className="fdic__faqa">{item.a}</div>}
            </div>
          ))}
        </div>
      </section>

      {/* CTA band */}
      <section className="container">
        <div className="fdic__cta">
          <div>
            <h2>Secure Your Multi-Million Deposits Today</h2>
            <p>Log into your account portal to sign up for IntraFi® Network Deposit placement.</p>
          </div>
          <Link to="/login" className="btn btn--light btn--lg">{I.login} Sign In / Apply</Link>
        </div>
      </section>
    </div>
  )
}
