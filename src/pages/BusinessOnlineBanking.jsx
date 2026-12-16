import { useState } from 'react'
import { Link } from 'react-router-dom'

const s = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }
const I = {
  portal: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><rect x="2" y="3" width="20" height="14" rx="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" /></svg>,
  lock: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>,
  userplus: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><line x1="19" y1="8" x2="19" y2="14" /><line x1="22" y1="11" x2="16" y2="11" /></svg>,
  shield: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>,
  file: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="8" y1="13" x2="16" y2="13" /><line x1="8" y1="17" x2="16" y2="17" /></svg>,
  grid: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /></svg>,
  check: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><polyline points="9 11 12 14 22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></svg>,
  users: <svg width="24" height="24" viewBox="0 0 24 24" {...s}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>,
  docexport: <svg width="24" height="24" viewBox="0 0 24 24" {...s}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="8" y1="13" x2="16" y2="13" /><line x1="8" y1="17" x2="16" y2="17" /></svg>,
  shieldAlert: <svg width="24" height="24" viewBox="0 0 24 24" {...s}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="15" x2="12" y2="15" /></svg>,
  receipt: <svg width="24" height="24" viewBox="0 0 24 24" {...s}><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z" /><line x1="8" y1="8" x2="16" y2="8" /><line x1="8" y1="12" x2="14" y2="12" /></svg>,
  archive: <svg width="24" height="24" viewBox="0 0 24 24" {...s}><polyline points="21 8 21 21 3 21 3 8" /><rect x="1" y="3" width="22" height="5" rx="1" /><line x1="10" y1="12" x2="14" y2="12" /></svg>,
  building: <svg width="24" height="24" viewBox="0 0 24 24" {...s}><rect x="4" y="2" width="16" height="20" rx="1" /><path d="M9 22v-4h6v4" /><line x1="8" y1="6" x2="8" y2="6" /><line x1="12" y1="6" x2="12" y2="6" /><line x1="16" y1="6" x2="16" y2="6" /><line x1="8" y1="10" x2="8" y2="10" /><line x1="12" y1="10" x2="12" y2="10" /><line x1="16" y1="10" x2="16" y2="10" /><line x1="8" y1="14" x2="8" y2="14" /><line x1="12" y1="14" x2="12" y2="14" /><line x1="16" y1="14" x2="16" y2="14" /></svg>,
  login: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /><polyline points="10 17 15 12 10 7" /><line x1="15" y1="12" x2="3" y2="12" /></svg>,
  chevron: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><polyline points="6 9 12 15 18 9" /></svg>,
}

const STRIP = [
  { icon: I.shield, title: 'Role-Based Entitlements', sub: 'Custom employee access permissions' },
  { icon: I.file, title: 'QuickBooks® Export', sub: 'Direct Web Connect integration' },
  { icon: I.grid, title: 'Multi-Entity Banking', sub: 'Manage parent & subsidiary TINs' },
  { icon: I.check, title: 'Dual-Control Approvals', sub: 'Prevent internal payment fraud' },
]

const CARDS = [
  { icon: I.users, bg: '#1f6fb8', accent: 'blue', title: 'Granular Employee Entitlements', body: 'Assign specific view-only, draft, or approval privileges to accountants, bookkeepers, or division heads per checking/loan account.', link: 'Master admin controls' },
  { icon: I.docexport, bg: '#111827', accent: 'dark', title: 'Direct Financial Software Export', body: 'Export cleared transaction histories seamlessly into QuickBooks®, Quicken®, or CSV/Excel formats for fast monthly account reconciliations.', link: 'QBO & QFX file support' },
  { icon: I.shieldAlert, bg: '#111827', accent: 'dark', title: 'Positive Pay & ACH Fraud Prevention', body: 'Protect commercial checking accounts from unauthorized check alterings or illicit ACH debits with automated Positive Pay exception matching.', link: 'Integrated fraud suite' },
  { icon: I.receipt, bg: '#111827', accent: 'dark', title: 'Business Online Bill Pay', body: 'Pay vendors electronically, receive electronic eBills directly in-portal, and schedule recurring multi-pay batch disbursements.', link: 'Multi-vendor payment batching' },
  { icon: I.archive, bg: '#111827', accent: 'green', featured: true, title: '7-Year eStatement Archive', body: 'Access PDF copies of monthly statements, cleared check images, and annual tax documents stored securely for up to 7 years.', link: 'Instant PDF tax downloads' },
  { icon: I.building, bg: '#1b8a5a', accent: 'green', title: 'Multi-Entity & Parent Consolidation', body: 'Link multiple business Tax IDs under a single master administrator login for effortless cash monitoring across subsidiaries.', link: 'Single-sign-on for sub-entities' },
]

const STEPS = [
  { n: 1, title: 'Contact Relationship Manager', body: 'Reach out to your dedicated Lumina Bank business account officer to request Treasury Enrollment paperwork.' },
  { n: 2, title: 'Establish Entitlements', body: 'Define master administrators, wire maker/checkers, and employee transaction limits for corporate governance.' },
  { n: 3, title: 'Secure Sign In', body: 'Log in with your corporate Organization ID, User ID, and security hardware token or mobile MFA authenticator.' },
]

const FAQS = [
  { q: 'Can we restrict certain employees from seeing company account balances?', a: 'Yes. Role-based entitlements let a master administrator grant view-only, draft, or approval rights per account — so you can hide balances or specific accounts from any employee login.' },
  { q: 'What file formats are supported for QuickBooks® exports?', a: 'Business Online Banking supports Web Connect (.QBO), Quicken (.QFX), and CSV/Excel exports of cleared transaction history for monthly reconciliation.' },
]

export default function BusinessOnlineBanking() {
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
            <span className="breadcrumb__current">Online Banking</span>
          </nav>
        </div>
      </div>

      {/* Hero */}
      <section className="bdc__hero bob__hero">
        <div className="container">
          <span className="bdc__badge">{I.portal} COMMERCIAL TREASURY PORTAL</span>
          <h1>Business Online Banking</h1>
          <p>Full-spectrum commercial cash management, granular role-based employee access, maker-checker wire approvals, and automated accounting sync.</p>
          <div className="bdc__herobtns">
            <Link to="/login" className="btn btn--primary btn--lg">{I.lock} Sign In to Dashboard</Link>
            <Link to="/signup" className="btn btn--outline-light btn--lg">{I.userplus} Enroll Business</Link>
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
      <section className="bmb__features container">
        <div className="bdc__shead">
          <h2>Complete Corporate Financial Control</h2>
          <p>Empower your accounting team while maintaining master admin authority and security compliance.</p>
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

      {/* Enroll steps */}
      <section className="bob__enroll container">
        <div className="bdc__shead">
          <p className="bob__eyebrow">GETTING STARTED</p>
          <h2>Enrolling Your Company in Business Online</h2>
        </div>
        <div className="bob__steps">
          {STEPS.map((st) => (
            <div key={st.n} className="bob__step">
              <span className="bob__stepnum">{st.n}</span>
              <h3>{st.title}</h3>
              <p>{st.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQs */}
      <section className="bdc__faqs container">
        <h2>Business Online FAQs</h2>
        <p className="bdc__faqsub">Answers to common questions about corporate logins and software sync.</p>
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
            <h2>Access Business Online Banking</h2>
            <p>Sign into your corporate account or speak with our Commercial Treasury team to get started.</p>
          </div>
          <Link to="/login" className="btn btn--light btn--lg">{I.login} Sign In to Dashboard</Link>
        </div>
      </section>
    </div>
  )
}
