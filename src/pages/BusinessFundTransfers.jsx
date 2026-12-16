import { useState } from 'react'
import { Link } from 'react-router-dom'

const s = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }
const I = {
  transfer: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><polyline points="17 1 21 5 17 9" /><path d="M3 11V9a4 4 0 0 1 4-4h14" /><polyline points="7 23 3 19 7 15" /><path d="M21 13v2a4 4 0 0 1-4 4H3" /></svg>,
  lock: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>,
  info: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><circle cx="12" cy="12" r="9" /><line x1="12" y1="11" x2="12" y2="16" /><line x1="12" y1="8" x2="12" y2="8" /></svg>,
  shield: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>,
  layers: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" /></svg>,
  globe: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><circle cx="12" cy="12" r="9" /><line x1="3" y1="12" x2="21" y2="12" /><path d="M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18z" /></svg>,
  sweep: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" /><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" /></svg>,
  building: <svg width="24" height="24" viewBox="0 0 24 24" {...s}><rect x="4" y="2" width="16" height="20" rx="1" /><path d="M9 22v-4h6v4" /><line x1="8" y1="6" x2="8" y2="6" /><line x1="12" y1="6" x2="12" y2="6" /><line x1="16" y1="6" x2="16" y2="6" /><line x1="8" y1="10" x2="8" y2="10" /><line x1="12" y1="10" x2="12" y2="10" /><line x1="16" y1="10" x2="16" y2="10" /><line x1="8" y1="14" x2="8" y2="14" /><line x1="12" y1="14" x2="12" y2="14" /><line x1="16" y1="14" x2="16" y2="14" /></svg>,
  send: <svg width="24" height="24" viewBox="0 0 24 24" {...s}><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></svg>,
  refresh: <svg width="24" height="24" viewBox="0 0 24 24" {...s}><polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" /><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" /></svg>,
  doc: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>,
  check: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>,
  arrow: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>,
  login: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /><polyline points="10 17 15 12 10 7" /><line x1="15" y1="12" x2="3" y2="12" /></svg>,
  chevron: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><polyline points="6 9 12 15 18 9" /></svg>,
}

const STRIP = [
  { icon: I.shield, title: 'Dual Control Approvals', sub: 'Maker-Checker security workflow' },
  { icon: I.layers, title: 'Batch ACH Origination', sub: 'Payroll & vendor direct deposit' },
  { icon: I.globe, title: 'SWIFT Foreign Wires', sub: '130+ currencies supported' },
  { icon: I.sweep, title: 'Automated Account Sweeps', sub: 'Zero-balance account management' },
]

const SOLUTIONS = [
  {
    icon: I.building, iconBg: '#1f6fb8', tag: 'Payroll & Collections', tagClass: 'is-blue',
    title: 'Batch Corporate ACH',
    body: 'Upload NACHA files or create custom batch templates for direct payroll deposit, vendor payments, and pre-authorized customer fee debits.',
    points: ['Next-Day & Same-Day ACH Processing', 'NACHA File Format Validation', 'Custom Employee Group Templates'],
    cta: 'Access Commercial ACH', ctaClass: 'btn--dark',
  },
  {
    icon: I.send, iconBg: '#111827', tag: 'Same-Day Guaranteed', tagClass: 'is-green', featured: true,
    title: 'High-Value Wire Services',
    body: 'Execute time-sensitive domestic Fedwire and international SWIFT transfers for real estate closings, supplier invoices, or foreign acquisitions.',
    points: ['Cutoff 3:00 PM EST for Same-Day Wires', '130+ Foreign Currencies Supported', 'Dual-Control Approval Authorization'],
    cta: 'Initiate Wire Transfer', ctaClass: 'btn--outline',
  },
  {
    icon: I.refresh, iconBg: '#111827', tag: 'Automated Liquidity', tagClass: 'is-violet',
    title: 'Zero-Balance & Sweep Accounts',
    body: 'Maximize interest yields and minimize borrowing costs with automated end-of-day funds sweeps between operating and investment accounts.',
    points: ['Automatic Excess Fund Investment', 'Automated Line of Credit Paydowns', 'Multi-Subsidiary Centralization'],
    cta: 'Configure Sweep Rules', ctaClass: 'btn--outline',
  },
]

const FAQS = [
  { q: 'What is dual-control wire approval?', a: 'Dual-control (Maker-Checker) requires two authorized users to release a wire: one user initiates the transfer and a second user with approval rights reviews and confirms it before it is sent. This reduces fraud and errors on high-value transactions.' },
  { q: 'Can we process employee direct deposit payroll via ACH?', a: 'Yes. Upload a NACHA-formatted file or build a reusable employee group template in Business Online Banking to originate batch direct-deposit payroll, with next-day and same-day processing windows.' },
]

export default function BusinessFundTransfers() {
  const [open, setOpen] = useState(null)

  return (
    <div className="mkt bdc">
      <div className="mkt__crumbbar">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span><span className="breadcrumb__sep">›</span><span>Business</span></span>
            <span><span className="breadcrumb__sep">›</span><span>Electronic Banking</span></span>
            <span className="breadcrumb__sep">›</span>
            <span className="breadcrumb__current">Fund Transfers</span>
          </nav>
        </div>
      </div>

      {/* Hero */}
      <section className="bdc__hero bft__hero">
        <div className="container">
          <span className="bdc__badge">{I.transfer} COMMERCIAL LIQUIDITY &amp; TREASURY</span>
          <h1>Corporate Fund &amp; Wire Transfers</h1>
          <p>Streamline corporate cash flow with dual-authorization wire controls, batch ACH payroll originations, real-time internal sweeps, and global SWIFT transfers.</p>
          <div className="bdc__herobtns">
            <Link to="/login" className="btn btn--primary btn--lg">{I.lock} Initiate Business Transfer</Link>
            <a href="#wire-instructions" className="btn btn--outline-light btn--lg">{I.info} Wire Routing Details</a>
          </div>
        </div>
      </section>

      {/* Feature strip */}
      <section className="bdc__strip">
        <div className="container bdc__strip-grid">
          {STRIP.map((f) => (
            <div key={f.title} className="bdc__feature">
              <span className="bdc__feature-ic">{f.icon}</span>
              <div>
                <strong>{f.title}</strong>
                <small>{f.sub}</small>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Solutions */}
      <section className="bdc__solutions container">
        <div className="bdc__shead">
          <h2>Commercial Money Movement Solutions</h2>
          <p>Flexible options engineered to meet corporate governance, speed, and security compliance standards.</p>
        </div>
        <div className="bdc__cards">
          {SOLUTIONS.map((c) => (
            <div key={c.title} className={`bdc__card${c.featured ? ' is-featured' : ''}`}>
              <span className="bdc__card-ic" style={{ background: c.iconBg }}>{c.icon}</span>
              <span className={`bdc__tag ${c.tagClass}`}>{c.tag}</span>
              <h3>{c.title}</h3>
              <p>{c.body}</p>
              <hr className="bdc__card-rule" />
              <ul className="bdc__points">
                {c.points.map((p) => (
                  <li key={p}><span className="bdc__check">{I.check}</span>{p}</li>
                ))}
              </ul>
              <Link to="/login" className={`btn ${c.ctaClass} btn--block`}>{c.cta} {I.arrow}</Link>
            </div>
          ))}
        </div>
      </section>

      {/* Wire instructions */}
      <section id="wire-instructions" className="container">
        <div className="bft__wire">
          <div className="bft__wire-main">
            <span className="bft__wire-badge">{I.doc} Corporate Wire Instructions</span>
            <h2>Instructions for Incoming Corporate Wires</h2>
            <p>Provide these wire details to domestic or overseas vendors when expecting incoming payments into your Lumina Bank business checking account.</p>
            <div className="bft__wire-codes">
              <div className="bft__code">
                <small>ABA WIRE ROUTING NUMBER</small>
                <strong>122042205</strong>
              </div>
              <div className="bft__code">
                <small>SWIFT / BIC CODE</small>
                <strong>LMNAUS33XXX</strong>
              </div>
            </div>
          </div>
          <div className="bft__wire-side">
            <h4>Required Corporate Beneficiary Fields:</h4>
            <div className="bft__field"><span>Receiving Bank:</span><b>Lumina Bank</b></div>
            <div className="bft__field"><span>Company Name:</span><b>Your Legal Corporate Entity</b></div>
            <div className="bft__field"><span>Account Number:</span><b>Your Commercial Acc. No.</b></div>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="bdc__faqs container">
        <h2>Corporate Transfer FAQs</h2>
        <p className="bdc__faqsub">Answers to common questions about dual-control approvals and ACH limits.</p>
        <div className="bdc__faqlist">
          {FAQS.map((item, i) => (
            <div key={item.q} className={`bdc__faq${open === i ? ' is-open' : ''}`}>
              <button type="button" className="bdc__faqq" onClick={() => setOpen(open === i ? null : i)}>
                <span>{item.q}</span>
                <span className="bdc__faqchev">{I.chevron}</span>
              </button>
              {open === i && <div className="bdc__faqa">{item.a}</div>}
            </div>
          ))}
        </div>
      </section>

      {/* CTA band */}
      <section className="container">
        <div className="bdc__cta">
          <div>
            <h2>Optimize Your Corporate Cash Flow Today</h2>
            <p>Log into Business Online Banking to execute wires, manage ACH payroll, or set up automated sweep rules.</p>
          </div>
          <Link to="/login" className="btn btn--light btn--lg">{I.login} Sign In to Dashboard</Link>
        </div>
      </section>
    </div>
  )
}
