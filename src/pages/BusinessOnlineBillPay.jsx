import { useState } from 'react'
import { Link } from 'react-router-dom'

const s = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }
const I = {
  ap: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="12" y1="18" x2="12" y2="12" /><polyline points="9 15 12 12 15 15" /></svg>,
  lock: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>,
  layersSm: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" /></svg>,
  checkbox: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><polyline points="9 11 12 14 22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></svg>,
  doc: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="8" y1="13" x2="16" y2="13" /><line x1="8" y1="17" x2="16" y2="17" /></svg>,
  layers: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" /></svg>,
  shield: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>,
  checkbox24: <svg width="24" height="24" viewBox="0 0 24 24" {...s}><polyline points="9 11 12 14 22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></svg>,
  doc24: <svg width="24" height="24" viewBox="0 0 24 24" {...s}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="8" y1="13" x2="16" y2="13" /><line x1="8" y1="17" x2="16" y2="17" /></svg>,
  clip: <svg width="24" height="24" viewBox="0 0 24 24" {...s}><path d="M21.44 11.05 12.25 20.24a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" /></svg>,
  layers24: <svg width="24" height="24" viewBox="0 0 24 24" {...s}><polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" /></svg>,
  calendar: <svg width="24" height="24" viewBox="0 0 24 24" {...s}><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>,
  docmoney: <svg width="24" height="24" viewBox="0 0 24 24" {...s}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><path d="M12 18v-5" /><path d="M14 14.5a1.5 1.5 0 0 0-1.5-1.5h-1a1 1 0 0 0 0 2h1a1 1 0 0 1 0 2h-1A1.5 1.5 0 0 1 10 15.5" /></svg>,
  login: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /><polyline points="10 17 15 12 10 7" /><line x1="15" y1="12" x2="3" y2="12" /></svg>,
  chevron: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><polyline points="6 9 12 15 18 9" /></svg>,
}

const STRIP = [
  { icon: I.checkbox, title: 'Dual-Control AP', sub: 'Maker / Checker approval roles' },
  { icon: I.doc, title: 'Electronic eBills', sub: 'Receive invoices in dashboard' },
  { icon: I.layers, title: 'Multi-Pay Batching', sub: 'Disburse dozens of bills at once' },
  { icon: I.shield, title: '100% On-Time Guarantee', sub: 'Full late fee protection' },
]

const CARDS = [
  { icon: I.checkbox24, bg: '#1f6fb8', accent: 'blue', title: 'Preparer & Approver Profiles', body: 'Establish dual-control workflow controls. Bookkeepers can prepare bill payments while corporate officers maintain final approval sign-off.', link: 'Internal control compliance' },
  { icon: I.doc24, bg: '#111827', accent: 'dark', featured: true, title: 'Electronic eBills Integration', body: 'Connect directly with thousands of utility, telecom, and corporate vendor portals to receive statement balances automatically inside your account.', link: 'Paperless invoice delivery' },
  { icon: I.clip, bg: '#111827', accent: 'dark', title: 'Invoice Memorandum Attachments', body: 'Include detailed invoice numbers, PO numbers, and account memo lines alongside payments so vendors credit your accounts accurately.', link: 'Remittance data included' },
  { icon: I.layers24, bg: '#111827', accent: 'dark', title: 'Multi-Pay Batch Entry', body: 'Pay dozens of vendors simultaneously on a single screen rather than entering individual transactions one by one.', link: 'Fast multi-bill entry' },
  { icon: I.calendar, bg: '#111827', accent: 'dark', title: 'Automated Recurring Payments', body: 'Schedule fixed monthly disbursements for office lease, equipment rentals, or retainer fees with automated email notifications.', link: 'Set-and-forget schedules' },
  { icon: I.docmoney, bg: '#1b8a5a', accent: 'green', title: 'Multi-Account Funding Sources', body: 'Select different business operating, payroll, or money market accounts as payment sources per vendor bill.', link: 'Multi-account routing' },
]

const FAQS = [
  { q: 'How does preparer/approver dual-control work in Bill Pay?', a: 'A preparer (such as a bookkeeper) drafts and queues vendor payments, and a separate authorized approver with sign-off rights reviews and releases them. No payment leaves the account until the approver confirms it.' },
  { q: 'What happens if a payment is sent via laser check instead of electronic ACH?', a: 'When a vendor cannot accept electronic ACH, Bill Pay issues a printed laser check drawn on your account and mails it on your behalf, with the same remittance details attached. Illustrative for this demo bank.' },
]

export default function BusinessOnlineBillPay() {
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
            <span className="breadcrumb__current">Online Bill Pay</span>
          </nav>
        </div>
      </div>

      {/* Hero */}
      <section className="bdc__hero bopay__hero">
        <div className="container">
          <span className="bdc__badge">{I.ap} AUTOMATED ACCOUNTS PAYABLE</span>
          <h1>Business Online Bill Pay</h1>
          <p>Pay suppliers and utilities electronically, attach invoice remittance details, receive eBills directly, and establish preparer/approver profiles.</p>
          <div className="bdc__herobtns">
            <Link to="/login" className="btn btn--primary btn--lg">{I.lock} Pay Business Bills</Link>
            <a href="#bill-pay-features" className="btn btn--outline-light btn--lg">{I.layersSm} View AP Features</a>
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

      {/* Feature cards */}
      <section id="bill-pay-features" className="bmb__features container">
        <div className="bdc__shead">
          <h2>Enterprise Accounts Payable Management</h2>
          <p>Replace paper checks with automated electronic vendor disbursements and detailed remittance reporting.</p>
        </div>
        <div className="bmb__grid">
          {CARDS.map((c) => (
            <div key={c.title} className={`bmb__card${c.featured ? ' is-featured' : ''}`}>
              <span className="bmb__card-ic" style={{ background: c.bg }}>{c.icon}</span>
              <h3>{c.title}</h3>
              <p>{c.body}</p>
              <span className={`bmb__card-link bmb__card-link--${c.accent}`}>{c.link}</span>
            </div>
          ))}
        </div>
      </section>

      {/* FAQs */}
      <section className="bdc__faqs container">
        <h2>Business Bill Pay FAQs</h2>
        <p className="bdc__faqsub">Answers to common questions about vendor payments and preparer roles.</p>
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
            <h2>Automate Your Accounts Payable Today</h2>
            <p>Log into Business Online Banking to enable Business Bill Pay and set up vendor profiles.</p>
          </div>
          <Link to="/login" className="btn btn--light btn--lg">{I.login} Sign In to Bill Pay</Link>
        </div>
      </section>
    </div>
  )
}
