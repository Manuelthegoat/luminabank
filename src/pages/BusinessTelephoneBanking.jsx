import { useState } from 'react'
import { Link } from 'react-router-dom'

const s = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }
const I = {
  phone: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" /></svg>,
  menu: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><line x1="4" y1="6" x2="20" y2="6" /><line x1="4" y1="12" x2="20" y2="12" /><line x1="4" y1="18" x2="20" y2="18" /></svg>,
  phoneBig: <svg width="30" height="30" viewBox="0 0 24 24" {...s}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" /></svg>,
  chevron: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><polyline points="6 9 12 15 18 9" /></svg>,
}

const HOTLINE = '(877) 773-3663'
const HOTLINE_TEL = 'tel:+18777733663'

const KEYS = [
  { key: '1', bg: '#1f6fb8', title: 'Commercial Account Balances', body: 'Listen to real-time available and ledger balances for checking, savings, and commercial money market accounts.' },
  { key: '2', bg: '#111827', title: 'Merchant & ACH Transactions', body: 'Verify recent cleared check numbers, incoming wire deposits, and outgoing vendor ACH disbursements.' },
  { key: '3', bg: '#111827', title: 'Commercial Loan Payoffs', body: 'Review commercial line of credit balances, next payment due dates, and principal interest breakdown.' },
  { key: '0', bg: '#1b8a5a', title: 'Live Treasury Specialist', body: 'Transfer directly to a live Treasury Management client representative during regular banking hours.' },
]

const FAQS = [
  { q: 'How do I obtain my business Telebanking PIN?', a: 'Your Master Administrator can request a Telebanking PIN through Business Online Banking or by contacting your Treasury Management officer. The PIN is paired with your Commercial Tax ID for secure voice authentication.' },
  { q: 'Is there any fee for using Business Telephone Banking?', a: 'Automated self-service calls (balances, transaction verification, loan payoffs) are free. Fees may apply to certain assisted services via a live specialist. Illustrative for this demo bank.' },
]

export default function BusinessTelephoneBanking() {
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
            <span className="breadcrumb__current">Telephone Banking</span>
          </nav>
        </div>
      </div>

      {/* Hero */}
      <section className="bdc__hero btb__hero">
        <div className="container">
          <span className="bdc__badge">{I.phone} 24/7 AUTOMATED VOICE ACCESS</span>
          <h1>Business Telephone Banking</h1>
          <p>Access corporate deposit balances, verify cleared merchant checks, and review loan payments anytime via our 24/7 automated telebanking system.</p>
          <div className="bdc__herobtns">
            <a href={HOTLINE_TEL} className="btn btn--primary btn--lg">{I.phone} Call {HOTLINE}</a>
            <a href="#key-menu" className="btn btn--outline-light btn--lg">{I.menu} View Phone Key Menu</a>
          </div>
        </div>
      </section>

      {/* Hotline band */}
      <section className="btb__hotline">
        <div className="container btb__hotline-inner">
          <div className="btb__hotline-left">
            <span className="btb__hotline-ic">{I.phoneBig}</span>
            <div>
              <small>TOLL-FREE BUSINESS TELEBANKING HOTLINE</small>
              <a href={HOTLINE_TEL} className="btb__hotline-num">{HOTLINE}</a>
            </div>
          </div>
          <div className="btb__hotline-right">
            <p>Available 24 hours a day, 7 days a week, 365 days a year.</p>
            <strong>Requires Commercial Tax ID &amp; Telebanking PIN</strong>
          </div>
        </div>
      </section>

      {/* Key menu */}
      <section id="key-menu" className="bmb__features container">
        <div className="bdc__shead">
          <h2>Telebanking Audio Key Menu Guide</h2>
          <p>Use your telephone keypad to navigate commercial accounts and execute telephone transfers.</p>
        </div>
        <div className="bmb__grid bes__grid">
          {KEYS.map((k) => (
            <div key={k.key} className="bmb__card">
              <span className="btb__key" style={{ background: k.bg }}>{k.key}</span>
              <h3>{k.title}</h3>
              <p>{k.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQs */}
      <section className="bdc__faqs container">
        <h2>Telephone Banking FAQs</h2>
        <p className="bdc__faqsub">Answers to common questions about setup and security PINs.</p>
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
            <h2>Need Live Treasury Support?</h2>
            <p>Call {HOTLINE} or sign into Business Online Banking to manage your corporate accounts.</p>
          </div>
          <a href={HOTLINE_TEL} className="btn btn--light btn--lg">{I.phone} Call Telebanking Hotline</a>
        </div>
      </section>
    </div>
  )
}
