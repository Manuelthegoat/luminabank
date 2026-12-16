import { useState } from 'react'
import { Link } from 'react-router-dom'

const s = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }
const I = {
  mobile: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><rect x="5" y="2" width="14" height="20" rx="2" /><line x1="12" y1="18" x2="12" y2="18" /></svg>,
  lock: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>,
  download: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>,
  checkbox: <svg width="24" height="24" viewBox="0 0 24 24" {...s}><polyline points="9 11 12 14 22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></svg>,
  camera: <svg width="24" height="24" viewBox="0 0 24 24" {...s}><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" /><circle cx="12" cy="13" r="4" /></svg>,
  shieldAlert: <svg width="24" height="24" viewBox="0 0 24 24" {...s}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="15" x2="12" y2="15" /></svg>,
  sliders: <svg width="24" height="24" viewBox="0 0 24 24" {...s}><line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" /><line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" /><line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" /><line x1="1" y1="14" x2="7" y2="14" /><line x1="9" y1="8" x2="15" y2="8" /><line x1="17" y1="16" x2="23" y2="16" /></svg>,
  bell: <svg width="24" height="24" viewBox="0 0 24 24" {...s}><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></svg>,
  fingerprint: <svg width="24" height="24" viewBox="0 0 24 24" {...s}><path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4" /><path d="M14 13.12c0 2.38 0 6.38-1 8.88" /><path d="M17.29 21.02c.12-.6.43-2.3.5-3.02" /><path d="M2 12a10 10 0 0 1 18-6" /><path d="M2 16h.01" /><path d="M21.8 16c.2-2 .131-5.354 0-6" /><path d="M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2" /><path d="M8.65 22c.21-.66.45-1.32.57-2" /><path d="M9 6.8a6 6 0 0 1 9 5.2v2" /></svg>,
  apple: <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M17.05 12.04c-.03-2.5 2.04-3.7 2.13-3.76-1.16-1.7-2.97-1.93-3.62-1.96-1.54-.16-3 .9-3.78.9-.78 0-1.98-.88-3.25-.86-1.67.03-3.21.97-4.07 2.46-1.74 3.02-.45 7.5 1.25 9.95.83 1.2 1.82 2.55 3.12 2.5 1.25-.05 1.72-.81 3.23-.81 1.51 0 1.93.81 3.25.78 1.34-.02 2.19-1.23 3.01-2.44.95-1.4 1.34-2.76 1.36-2.83-.03-.01-2.61-1-2.63-3.97zM14.6 4.84c.69-.84 1.16-2 1.03-3.16-1 .04-2.2.67-2.92 1.5-.64.74-1.2 1.92-1.05 3.05 1.11.09 2.25-.56 2.94-1.39z"/></svg>,
  play: <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M3 2.5v19a1 1 0 0 0 1.5.87l16-9.5a1 1 0 0 0 0-1.74l-16-9.5A1 1 0 0 0 3 2.5z"/></svg>,
  appstore: <svg width="30" height="30" viewBox="0 0 24 24" {...s}><rect x="3" y="3" width="18" height="18" rx="4" /><path d="M8 16l4-7 4 7" /><line x1="9.5" y1="14" x2="14.5" y2="14" /></svg>,
  login: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /><polyline points="10 17 15 12 10 7" /><line x1="15" y1="12" x2="3" y2="12" /></svg>,
  chevron: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><polyline points="6 9 12 15 18 9" /></svg>,
}

const STRIP = [
  { icon: I.checkbox, title: 'Wire & ACH Approvals', sub: 'On-the-go dual authorization' },
  { icon: I.camera, title: 'Business mRDC Deposit', sub: 'Multi-check batch deposit' },
  { icon: I.shieldAlert, title: 'Positive Pay Decisioning', sub: 'Review check exception images' },
  { icon: I.fingerprint, title: 'Biometric Security', sub: 'Face ID & Touch ID auth' },
]

const CARDS = [
  { icon: I.checkbox, bg: '#1f6fb8', accent: 'blue', title: 'Wire & ACH Dual-Control Approvals', body: 'Review details and approve pending domestic/international wire transfers or batch ACH payroll payments while away from your desk.', link: 'Real-time push notifications' },
  { icon: I.camera, bg: '#111827', accent: 'dark', title: 'Mobile Remote Deposit Capture (mRDC)', body: 'Deposit commercial checks instantly using your smartphone camera. Higher daily batch deposit limits built specifically for commercial accounts.', link: 'Higher commercial deposit caps' },
  { icon: I.shieldAlert, bg: '#111827', accent: 'dark', title: 'Positive Pay Exception Review', body: 'View high-resolution front/back images of suspect checks flagged by Positive Pay and make immediate Pay/No-Pay decisions on your phone.', link: 'Instant fraud prevention' },
  { icon: I.sliders, bg: '#111827', accent: 'dark', title: 'Employee Card Management', body: 'Manage issued employee Visa® business debit cards. Instantly lock misplaced cards, change daily spending limits, or restrict categories.', link: 'Real-time card controls' },
  { icon: I.bell, bg: '#111827', accent: 'dark', title: 'Custom Commercial Alerts', body: 'Receive mobile push notifications for incoming wire receipts, target balance thresholds, or unauthorized login attempts.', link: 'Configurable push notifications' },
  { icon: I.fingerprint, bg: '#1b8a5a', accent: 'green', title: 'Biometric & Tokenized Security', body: 'Bank-grade 256-bit SSL encryption combined with Apple Face ID, Touch ID, and multi-factor authentication (MFA) tokenization.', link: 'Encrypted security architecture' },
]

const FAQS = [
  { q: 'Can multiple corporate users log into the app with different permission levels?', a: 'Yes. Each corporate user is provisioned with role-based permissions in Business Online Banking — for example initiators, approvers, and view-only roles — and those same entitlements carry over to the mobile app.' },
  { q: 'What are the commercial Mobile Remote Deposit (mRDC) limits?', a: 'Commercial accounts receive higher daily and monthly mRDC limits than personal accounts, with multi-check batch deposit support. Specific limits are set per relationship and are illustrative in this demo.' },
]

export default function BusinessMobileBanking() {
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
            <span className="breadcrumb__current">Mobile Banking</span>
          </nav>
        </div>
      </div>

      {/* Hero */}
      <section className="bdc__hero bmb__hero">
        <div className="container">
          <span className="bdc__badge">{I.mobile} MOBILE CASH MANAGEMENT SUITE</span>
          <h1>Business Mobile Banking &amp; mRDC</h1>
          <p>Approve corporate wires, review Positive Pay exceptions, and deposit commercial checks remotely using Mobile Remote Deposit Capture (mRDC).</p>
          <div className="bdc__herobtns">
            <Link to="/login" className="btn btn--primary btn--lg">{I.lock} Sign In to Mobile Web</Link>
            <a href="#apps" className="btn btn--outline-light btn--lg">{I.download} Get the Mobile Apps</a>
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
          <h2>Enterprise Cash Control from Anywhere</h2>
          <p>Designed specifically for business owners, treasurers, and CFOs who require secure mobile decisioning.</p>
        </div>
        <div className="bmb__grid">
          {CARDS.map((c) => (
            <div key={c.title} className="bmb__card">
              <span className="bmb__card-ic" style={{ background: c.bg }}>{c.icon}</span>
              <h3>{c.title}</h3>
              <p>{c.body}</p>
              <span className={`bmb__card-link bmb__card-link--${c.accent}`}>{c.link}</span>
            </div>
          ))}
        </div>
      </section>

      {/* App download band */}
      <section id="apps" className="container">
        <div className="bmb__apps">
          <div className="bmb__apps-main">
            <span className="bmb__apps-badge">{I.download} Commercial Mobile Applications</span>
            <h2>Download Lumina Bank Business Apps</h2>
            <p>Download our dedicated Business Mobile Banking and Business Mobile Remote Deposit Capture (mRDC) applications for iOS and Android.</p>
            <div className="bmb__stores">
              <a href="#" className="bmb__store">
                {I.apple}
                <span><small>DOWNLOAD ON THE</small><strong>App Store</strong></span>
              </a>
              <a href="#" className="bmb__store">
                {I.play}
                <span><small>GET IT ON</small><strong>Google Play</strong></span>
              </a>
            </div>
          </div>
          <div className="bmb__apps-card">
            <span className="bmb__apps-cardic">{I.appstore}</span>
            <strong>Lumina Bank Business Mobile</strong>
            <p>Free to download for registered Lumina Bank Business Online users.</p>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="bdc__faqs container">
        <h2>Business Mobile FAQs</h2>
        <p className="bdc__faqsub">Answers to common questions about commercial mobile deposits and wire approvals.</p>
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
            <h2>Ready for Powerful Business Mobile Banking?</h2>
            <p>Log into Business Online Banking to enable mobile cash management and mRDC access for your corporate users.</p>
          </div>
          <Link to="/login" className="btn btn--light btn--lg">{I.login} Sign In Online</Link>
        </div>
      </section>
    </div>
  )
}
