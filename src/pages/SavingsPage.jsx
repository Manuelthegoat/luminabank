import { Link } from 'react-router-dom'

const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }

const ic = {
  leaf: <svg width="16" height="16" viewBox="0 0 24 24" {...stroke}><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" /><path d="M2 21c0-3 1.85-5.36 5.08-6" /></svg>,
  shield: <svg width="22" height="22" viewBox="0 0 24 24" {...stroke}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" /><path d="m9 12 2 2 4-4" /></svg>,
  trend: <svg width="22" height="22" viewBox="0 0 24 24" {...stroke}><polyline points="22 7 13.5 15.5 8.5 10.5 2 17" /><polyline points="16 7 22 7 22 13" /></svg>,
  calendar: <svg width="22" height="22" viewBox="0 0 24 24" {...stroke}><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>,
  refresh: <svg width="22" height="22" viewBox="0 0 24 24" {...stroke}><polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" /><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" /></svg>,
  piggy: <svg width="24" height="24" viewBox="0 0 24 24" {...stroke}><path d="M19 11a7 7 0 0 0-7-5 7 7 0 0 0-7 7c0 1.9.8 3.6 2 4.8V21h3v-2h4v2h3v-3.2c.7-.7 1.2-1.5 1.5-2.4H21v-4h-2Z" /><circle cx="15" cy="12" r="1" /></svg>,
  lock: <svg width="24" height="24" viewBox="0 0 24 24" {...stroke}><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>,
  bank: <svg width="24" height="24" viewBox="0 0 24 24" {...stroke}><line x1="3" y1="22" x2="21" y2="22" /><line x1="6" y1="18" x2="6" y2="11" /><line x1="10" y1="18" x2="10" y2="11" /><line x1="14" y1="18" x2="14" y2="11" /><line x1="18" y1="18" x2="18" y2="11" /><polygon points="12 2 20 7 4 7" /></svg>,
  arrow: <svg width="18" height="18" viewBox="0 0 24 24" {...stroke}><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>,
  login: <svg width="18" height="18" viewBox="0 0 24 24" {...stroke}><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /><polyline points="10 17 15 12 10 7" /><line x1="15" y1="12" x2="3" y2="12" /></svg>,
  layers: <svg width="18" height="18" viewBox="0 0 24 24" {...stroke}><polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" /></svg>,
}

const stats = [
  { icon: ic.shield, title: 'FDIC Insured', sub: 'Up to $250,000 protection' },
  { icon: ic.trend, title: 'Competitive Yields', sub: 'Fixed & variable rate tiers' },
  { icon: ic.calendar, title: 'Flexible CD Terms', sub: 'Terms from 4 weeks to 5 years' },
  { icon: ic.refresh, title: 'Auto-Sweeps', sub: 'Automatic checking-to-savings' },
]

const products = [
  {
    icon: ic.piggy,
    iconTone: 'green',
    badge: 'Liquid Savings',
    badgeTone: 'green',
    title: 'Personal Statement Savings',
    desc: 'An interest-earning liquid savings account available to individuals, trusts, and estates with automatic transfer options.',
    features: ['Competitive Tiered Interest', 'Free Online & Mobile Banking', 'Automated Sweep Transfers'],
    primary: true,
  },
  {
    icon: ic.lock,
    iconTone: 'dark',
    badge: 'Guaranteed Yield',
    badgeTone: 'amber',
    title: 'Certificates of Deposit (CDs)',
    desc: 'Lock in a high guaranteed interest rate for a fixed term ranging from 4 weeks up to 5 years with monthly compounding.',
    features: ['Fixed Guaranteed Annual APY', 'Terms from 4 Weeks to 5 Years', 'Monthly Interest Compounding'],
    primary: false,
  },
  {
    icon: ic.bank,
    iconTone: 'dark',
    badge: 'Retirement',
    badgeTone: 'violet',
    title: 'Individual Retirement Accounts (IRAs)',
    desc: 'Build long-term tax-deferred or tax-free retirement wealth with traditional and Roth IRA certificates.',
    features: ['Traditional & Roth IRA Plans', 'Tax-Advantaged Growth', 'Fixed Multi-Year Maturity Options'],
    primary: false,
  },
]

const faqs = [
  {
    q: 'What happens when my CD matures?',
    a: 'When your CD reaches its maturity date, you enter a short grace period (typically 7–10 days) during which you can withdraw your funds, add to the balance, or change the term. If you take no action, many CDs renew automatically at the then-current rate for the same term.',
  },
  {
    q: 'Are savings and CD deposits FDIC insured?',
    a: 'Yes. Lumina Bank deposit accounts — including savings and CDs — are insured by the FDIC up to the maximum amount allowed by law, currently $250,000 per depositor, per ownership category.',
  },
]

const check = (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="20 6 9 17 4 12" />
  </svg>
)

export default function SavingsPage() {
  return (
    <div className="sv">
      {/* Breadcrumb */}
      <div className="mkt__crumbbar">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span className="breadcrumb__sep">›</span><span>Personal</span>
            <span className="breadcrumb__sep">›</span><span>Products &amp; Services</span>
            <span className="breadcrumb__sep">›</span>
            <span className="breadcrumb__current">Savings Accounts &amp; CDs</span>
          </nav>
        </div>
      </div>

      {/* Hero */}
      <section className="sv__hero">
        <div
          className="sv__hero-bg"
          style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1416339306562-f3d12fefd36f?auto=format&fit=crop&w=1800&q=80")' }}
        />
        <div className="sv__hero-overlay" />
        <div className="container sv__hero-inner">
          <span className="sv__pill">{ic.leaf} GUARANTEED INTEREST GROWTH</span>
          <h1>Personal Savings &amp; CDs</h1>
          <p>
            Build a secure financial future with flexible statement savings, guaranteed
            fixed-rate CDs, and tax-advantaged IRAs backed by FDIC insurance.
          </p>
          <div className="sv__hero-cta">
            <Link to="/login" className="btn btn--green btn--lg">{ic.login} Open Savings / CD Online</Link>
            <a href="#products" className="btn btn--ghost-light btn--lg">{ic.layers} Explore Accounts</a>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="sv__stats">
        <div className="container sv__stats-inner">
          {stats.map((s) => (
            <div key={s.title} className="sv__stat">
              <span className="sv__stat-icon">{s.icon}</span>
              <div>
                <strong>{s.title}</strong>
                <span>{s.sub}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Products */}
      <section id="products" className="sv__products">
        <div className="container">
          <h2 className="sv__center-title">Savings &amp; Fixed-Yield Solutions</h2>
          <p className="sv__center-sub">
            Select the deposit product that best aligns with your liquidity needs and financial goals.
          </p>
          <div className="sv__cards">
            {products.map((p) => (
              <article key={p.title} className="sv__card">
                <span className={`sv__card-icon sv__card-icon--${p.iconTone}`}>{p.icon}</span>
                <span className={`sv__badge sv__badge--${p.badgeTone}`}>{p.badge}</span>
                <h3>{p.title}</h3>
                <p className="sv__card-desc">{p.desc}</p>
                <ul className="sv__card-features">
                  {p.features.map((f) => (
                    <li key={f}>{check}<span>{f}</span></li>
                  ))}
                </ul>
                <Link to="/login" className={`btn btn--block ${p.primary ? 'btn--green' : 'btn--outline'}`}>
                  Apply / Sign In {ic.arrow}
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="sv__faqs">
        <div className="container">
          <h2 className="sv__center-title">Savings &amp; CD FAQs</h2>
          <p className="sv__center-sub">Answers to common questions about interest compounding and CD maturity.</p>
          <div className="sv__faq-list">
            {faqs.map((f) => (
              <details key={f.q} className="sv__faq">
                <summary>{f.q}<span className="sv__faq-chev" aria-hidden="true">⌄</span></summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA band */}
      <section className="sv__ctaband">
        <div className="container sv__ctaband-inner">
          <div>
            <h2>Start Growing Your Savings Today</h2>
            <p>Sign into your portal to open a new savings, CD, or IRA account with high-yield interest rates.</p>
          </div>
          <Link to="/login" className="btn btn--ghost-light btn--lg">{ic.login} Sign In / Open Account</Link>
        </div>
      </section>
    </div>
  )
}
