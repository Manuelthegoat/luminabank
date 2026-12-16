import { useState } from 'react'
import { Link } from 'react-router-dom'

const s = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }
const I = {
  card: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" /></svg>,
  lock: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>,
  shield: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>,
  users: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>,
  sliders: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" /><line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" /><line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" /><line x1="1" y1="14" x2="7" y2="14" /><line x1="9" y1="8" x2="15" y2="8" /><line x1="17" y1="16" x2="23" y2="16" /></svg>,
  file: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>,
  building: <svg width="24" height="24" viewBox="0 0 24 24" {...s}><rect x="4" y="2" width="16" height="20" rx="1" /><path d="M9 22v-4h6v4" /><line x1="8" y1="6" x2="8" y2="6" /><line x1="12" y1="6" x2="12" y2="6" /><line x1="16" y1="6" x2="16" y2="6" /><line x1="8" y1="10" x2="8" y2="10" /><line x1="12" y1="10" x2="12" y2="10" /><line x1="16" y1="10" x2="16" y2="10" /><line x1="8" y1="14" x2="8" y2="14" /><line x1="12" y1="14" x2="12" y2="14" /><line x1="16" y1="14" x2="16" y2="14" /></svg>,
  team: <svg width="24" height="24" viewBox="0 0 24 24" {...s}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>,
  mobile: <svg width="24" height="24" viewBox="0 0 24 24" {...s}><rect x="5" y="2" width="14" height="20" rx="2" /><line x1="12" y1="18" x2="12" y2="18" /></svg>,
  check: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>,
  arrow: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>,
  alert: <svg width="26" height="26" viewBox="0 0 24 24" {...s}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><line x1="12" y1="8" x2="12" y2="13" /><line x1="12" y1="16" x2="12" y2="16" /></svg>,
  phone: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" /></svg>,
  login: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /><polyline points="10 17 15 12 10 7" /><line x1="15" y1="12" x2="3" y2="12" /></svg>,
  chevron: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><polyline points="6 9 12 15 18 9" /></svg>,
}

const STRIP = [
  { icon: I.team, title: 'Employee Sub-Cards', sub: 'Custom spending caps per user' },
  { icon: I.sliders, title: 'Real-Time Controls', sub: 'Lock, cap, or restrict categories' },
  { icon: I.file, title: 'Accounting Integration', sub: 'Direct QuickBooks® / Xero® export' },
  { icon: I.shield, title: 'Visa® Zero Liability', sub: '100% commercial fraud protection' },
]

const SOLUTIONS = [
  {
    icon: I.building, iconBg: '#111827', tag: 'Executive Level', tagClass: 'is-dark',
    title: 'Executive Business Visa®',
    body: 'Designed for business owners, partners, and C-suite executives with maximum daily ATM and POS purchasing limits.',
    points: ['Higher Daily POS Limits', 'Global Emergency Card Replacement', 'Travel Assistance Services'],
    cta: 'Request Executive Card', ctaClass: 'btn--dark',
  },
  {
    icon: I.team, iconBg: '#1f6fb8', tag: 'Team Expenses', tagClass: 'is-blue', featured: true,
    title: 'Employee Purchasing Cards',
    body: 'Distribute individual debit cards to key employees for field supplies, client entertainment, or travel with owner-set spending caps.',
    points: ['Custom Daily Spending Caps', 'Merchant Category Restrictions', 'Individual Expense Breakdown'],
    cta: 'Issue Employee Cards', ctaClass: 'btn--outline',
  },
  {
    icon: I.mobile, iconBg: '#7c3aed', tag: 'Digital Tokenized', tagClass: 'is-violet',
    title: 'Virtual Business Digital Cards',
    body: 'Generate single-use or recurring virtual card numbers in-app for recurring online software subscriptions and vendor invoices.',
    points: ['Apple Pay® & Google Pay™ Compatible', 'Instant Tokenized Generation', 'Zero Exposure of Physical Card Number'],
    cta: 'Generate Virtual Card', ctaClass: 'btn--outline',
  },
]

const FAQS = [
  { q: 'Can I set individual spending caps for each employee card?', a: 'Yes. In Business Online Banking, owners and authorized admins can set a custom daily or monthly spending cap per employee card, restrict merchant categories, and lock or unlock any card instantly.' },
  { q: 'Are business debit card transactions covered by fraud protection?', a: 'All business debit cards carry Visa® Zero Liability* protection, so you are not held responsible for unauthorized transactions that are reported promptly. Illustrative for this demo bank.' },
]

export default function BusinessDebitCards() {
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
            <span className="breadcrumb__current">Debit Cards</span>
          </nav>
        </div>
      </div>

      {/* Hero */}
      <section className="bdc__hero">
        <div className="container">
          <span className="bdc__badge">{I.card} COMMERCIAL PURCHASING POWER</span>
          <h1>Visa® Business Debit Cards</h1>
          <p>Streamline corporate purchasing, issue employee sub-cards with custom spending limits, and track expenses automatically in Online Banking.</p>
          <div className="bdc__herobtns">
            <Link to="/login" className="btn btn--primary btn--lg">{I.lock} Manage Business Cards</Link>
            <a href="#features" className="btn btn--outline-light btn--lg">{I.shield} Card Features</a>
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
      <section id="features" className="bdc__solutions container">
        <div className="bdc__shead">
          <h2>Customized Business Payment Solutions</h2>
          <p>Equip your executive team and employees with versatile purchasing solutions linked directly to your business checking account.</p>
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

      {/* Lost / stolen banner */}
      <section className="container">
        <div className="bdc__lost">
          <span className="bdc__lost-ic">{I.alert}</span>
          <div className="bdc__lost-text">
            <strong>Lost or Stolen Business Debit Card?</strong>
            <p>Lock your card immediately in Business Online Banking or call 24/7 client emergency support.</p>
          </div>
          <a href="tel:18005552265" className="btn btn--danger">{I.phone} Call 1-800-555-BANK</a>
        </div>
      </section>

      {/* FAQs */}
      <section className="bdc__faqs container">
        <h2>Business Debit Card FAQs</h2>
        <p className="bdc__faqsub">Answers to common questions about employee card limits and security.</p>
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
            <h2>Ready to Issue Business Cards?</h2>
            <p>Log into Business Online Banking to request cards for your team or adjust current spending thresholds.</p>
          </div>
          <Link to="/login" className="btn btn--light btn--lg">{I.login} Sign In to Dashboard</Link>
        </div>
      </section>
    </div>
  )
}
