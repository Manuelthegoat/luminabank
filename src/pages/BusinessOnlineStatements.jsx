import { useState } from 'react'
import { Link } from 'react-router-dom'

const s = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }
const I = {
  records: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>,
  lock: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>,
  shieldSm: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>,
  archive: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><polyline points="21 8 21 21 3 21 3 8" /><rect x="1" y="3" width="22" height="5" rx="1" /><line x1="10" y1="12" x2="14" y2="12" /></svg>,
  lock22: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>,
  users: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>,
  leaf: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" /><path d="M2 21c0-3 1.85-5.36 5.08-6" /></svg>,
  bolt: <svg width="24" height="24" viewBox="0 0 24 24" {...s}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></svg>,
  shield24: <svg width="24" height="24" viewBox="0 0 24 24" {...s}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>,
  doc24: <svg width="24" height="24" viewBox="0 0 24 24" {...s}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="8" y1="13" x2="16" y2="13" /><line x1="8" y1="17" x2="16" y2="17" /></svg>,
  download: <svg width="24" height="24" viewBox="0 0 24 24" {...s}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>,
  login: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /><polyline points="10 17 15 12 10 7" /><line x1="15" y1="12" x2="3" y2="12" /></svg>,
  chevron: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><polyline points="6 9 12 15 18 9" /></svg>,
}

const STRIP = [
  { icon: I.archive, title: '7-Year History Archive', sub: 'On-demand audit downloads' },
  { icon: I.lock22, title: '256-Bit SSL Encryption', sub: 'Zero physical mail theft risk' },
  { icon: I.users, title: 'Accountant Entitlements', sub: 'Grant CPA view-only access' },
  { icon: I.leaf, title: '100% Eco-Friendly', sub: 'Zero paper waste & postage' },
]

const CARDS = [
  { icon: I.bolt, bg: '#1f6fb8', title: 'Faster Monthly Access', body: 'Receive email alerts the moment your monthly statement cycle closes—up to 5 business days faster than paper postal delivery.' },
  { icon: I.shield24, bg: '#111827', title: 'Maximum Fraud Protection', body: 'Paper statements left in office mailboxes are a leading cause of corporate identity theft and account number compromise.' },
  { icon: I.doc24, bg: '#111827', title: 'Check Image Archives', body: 'Every statement includes high-resolution front/back scans of cleared checks for audit verification and proof of vendor payment.' },
  { icon: I.download, bg: '#1b8a5a', title: 'One-Click PDF Export', body: 'Download PDF statements directly into your company server storage or forward them securely to your external CPAs or tax advisors.' },
]

const STEPS = [
  { n: 1, title: 'Log into Business Online Banking', body: 'Sign in with your corporate Master Administrator credentials.' },
  { n: 2, title: 'Navigate to Accounts > eStatements', body: 'Select the commercial checking, savings, or money market accounts you want to transition to paperless.' },
  { n: 3, title: 'Confirm Email Notification Address', body: 'Accept the Electronic Disclosure Agreement and input your preferred accounting notification inbox.' },
]

const FAQS = [
  { q: 'Can we grant our external CPA view-only access to eStatements?', a: 'Yes. A master administrator can create a view-only accountant entitlement so your external CPA or bookkeeper can download statements and cleared check images without the ability to move funds.' },
  { q: 'How long are business eStatements stored in the archive?', a: 'Business eStatements, cleared check images, and annual tax documents are retained in the secure archive for up to 7 years for on-demand audit and reconciliation downloads.' },
]

export default function BusinessOnlineStatements() {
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
            <span className="breadcrumb__current">Online Statements</span>
          </nav>
        </div>
      </div>

      {/* Hero */}
      <section className="bdc__hero bes__hero">
        <div className="container">
          <span className="bdc__badge">{I.records} PAPERLESS CORPORATE RECORDS</span>
          <h1>Business eStatements &amp; Archives</h1>
          <p>Instant digital delivery on the 1st of every month. View, search, and download 7 years of encrypted PDF statements and cleared check images.</p>
          <div className="bdc__herobtns">
            <Link to="/login" className="btn btn--primary btn--lg">{I.lock} Access Business eStatements</Link>
            <a href="#why" className="btn btn--outline-light btn--lg">{I.shieldSm} Security &amp; Audit Benefits</a>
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
      <section id="why" className="bmb__features container">
        <div className="bdc__shead">
          <h2>Why Corporate Treasurers Prefer eStatements</h2>
          <p>Eliminate mail interception risks, speed up monthly closes, and simplify annual tax preparation.</p>
        </div>
        <div className="bmb__grid bes__grid">
          {CARDS.map((c) => (
            <div key={c.title} className="bmb__card">
              <span className="bmb__card-ic" style={{ background: c.bg }}>{c.icon}</span>
              <h3>{c.title}</h3>
              <p>{c.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Activation steps */}
      <section className="container">
        <div className="bes__howbox">
          <h2 className="bes__howtitle">How to Activate Paperless Business eStatements</h2>
          <div className="bes__steps">
            {STEPS.map((st) => (
              <div key={st.n} className="bes__step">
                <span className="bes__stepnum">{st.n}</span>
                <div>
                  <strong>{st.title}</strong>
                  <p>{st.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="bdc__faqs container">
        <h2>Business eStatement FAQs</h2>
        <p className="bdc__faqsub">Answers to common questions about PDF archiving and CPA access.</p>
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
            <h2>Switch to Paperless Business Banking Today</h2>
            <p>Log into Business Online Banking to enroll your company accounts in eStatements.</p>
          </div>
          <Link to="/login" className="btn btn--light btn--lg">{I.login} Sign In to Dashboard</Link>
        </div>
      </section>
    </div>
  )
}
