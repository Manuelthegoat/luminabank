import { useState } from 'react'
import { Link } from 'react-router-dom'

const s = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }
const I = {
  bank: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><path d="M3 10h18" /><path d="M5 10v9" /><path d="M19 10v9" /><path d="M9 10v9" /><path d="M15 10v9" /><path d="M3 19h18" /><path d="M12 3 3 8h18Z" /></svg>,
  pin: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" /><circle cx="12" cy="10" r="3" /></svg>,
  award: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><circle cx="12" cy="8" r="6" /><path d="M8.21 13.89 7 22l5-3 5 3-1.21-8.12" /></svg>,
  assets: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><path d="M3 10h18" /><path d="M12 3 3 8h18Z" /><path d="M5 10v9" /><path d="M19 10v9" /><path d="M3 19h18" /></svg>,
  trend: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" /></svg>,
  markets: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" /><circle cx="12" cy="10" r="3" /></svg>,
  ranked: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><circle cx="12" cy="8" r="6" /><path d="M8.21 13.89 7 22l5-3 5 3-1.21-8.12" /></svg>,
  trophy: <svg width="20" height="20" viewBox="0 0 24 24" {...s}><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" /><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" /><path d="M4 22h16" /><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" /><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" /><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" /></svg>,
  medal: <svg width="24" height="24" viewBox="0 0 24 24" {...s}><circle cx="12" cy="8" r="6" /><path d="M8.21 13.89 7 22l5-3 5 3-1.21-8.12" /></svg>,
  history: <svg width="24" height="24" viewBox="0 0 24 24" {...s}><path d="M3 3v5h5" /><path d="M3.05 13A9 9 0 1 0 6 5.3L3 8" /><path d="M12 7v5l4 2" /></svg>,
  heart: <svg width="24" height="24" viewBox="0 0 24 24" {...s}><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21l8.84-8.61a5.5 5.5 0 0 0 0-7.78z" /></svg>,
  briefcase: <svg width="24" height="24" viewBox="0 0 24 24" {...s}><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>,
  arrow: <svg width="16" height="16" viewBox="0 0 24 24" {...s}><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>,
  chevron: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><polyline points="6 9 12 15 18 9" /></svg>,
}

const STRIP = [
  { icon: I.assets, title: '$7B+ Assets', sub: 'Leading independent bank' },
  { icon: I.trend, title: 'NASDAQ: LMNA', sub: 'Publicly traded stability' },
  { icon: I.markets, title: '4 Major Markets', sub: 'SoCal, Bay Area, NY, Houston' },
  { icon: I.ranked, title: 'Top Ranked Bank', sub: 'Bank Director & S&P Global*' },
]

const RANKINGS = [
  { title: 'Top 10 U.S. Bank Ranking', body: 'Ranked #10 among top 25 U.S. banks and #5 in asset group by Bank Director Magazine (RankingBanking Study).' },
  { title: 'Best Performing Community Bank', body: 'Recognized by S&P Global Market Intelligence as the top performing community bank in California for outstanding asset quality and return on equity.' },
  { title: 'Super-Capitalized Balance Sheet', body: 'Consistently maintains capital adequacy ratios well above regulatory guidelines, ensuring maximum depositor security.' },
]

const EXPLORE = [
  { icon: I.medal, bg: '#0f3c63', title: "Chairman's Message", body: 'Annual message from Board Leadership on strategic vision and performance.', link: 'Read Message', to: '/about-us/chairmans-message', accent: 'blue' },
  { icon: I.history, bg: '#111827', title: 'Our History', body: 'Explore our 30+ year timeline from 1991 capitalization to present day.', link: 'View Timeline', to: '/about-us/our-history', accent: 'dark' },
  { icon: I.heart, bg: '#1b8a5a', title: 'Our Community', body: 'Discover our CRA grant funding, non-profit sponsorships, and CSR impact.', link: 'See CSR Impact', to: '/about-us/our-community', accent: 'green' },
  { icon: I.briefcase, bg: '#0f3c63', title: 'Careers', body: 'Join our team of banking professionals and explore current job openings.', link: 'View Openings', to: '/contact-us/career-opportunities', accent: 'blue' },
]

const FAQS = [
  { q: "What is Lumina Bank's stock ticker symbol?", a: 'In this demo, Lumina Bank is depicted as a publicly traded company under the illustrative ticker NASDAQ: LMNA. Lumina Bank is a fictional bank created for an academic project and is not a real listed company.' },
  { q: "Where is Lumina Bank's corporate headquarters?", a: 'Lumina Bank is depicted as headquartered in Downtown Los Angeles, with banking centers and regional offices across Southern California, the San Francisco Bay Area, New York City, and Greater Houston. These locations are illustrative for this demo.' },
]

export default function AboutCompany() {
  const [open, setOpen] = useState(null)

  return (
    <div className="mkt bdc">
      <div className="mkt__crumbbar">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span><span className="breadcrumb__sep">›</span><span>About Us</span></span>
            <span className="breadcrumb__sep">›</span>
            <span className="breadcrumb__current">Our Company</span>
          </nav>
        </div>
      </div>

      {/* Hero */}
      <section className="bdc__hero abt__hero">
        <div className="container">
          <span className="bdc__badge">{I.bank} THE PREFERRED WAY TO BANK</span>
          <h1>About Lumina Bank</h1>
          <p>Headquartered in Downtown Los Angeles with over $7 Billion in assets, delivering relationship-driven commercial and consumer banking solutions since 1991.</p>
          <div className="bdc__herobtns">
            <Link to="/contact-us/locations-and-hours" className="btn btn--primary btn--lg">{I.pin} View Branch Locations</Link>
            <Link to="/about-us/chairmans-message" className="btn btn--outline-light btn--lg">{I.award} Chairman's Message</Link>
          </div>
        </div>
      </section>

      {/* Stat strip */}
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

      {/* Overview */}
      <section className="abt__overview container">
        <div className="abt__overview-text">
          <p className="abt__eyebrow">COMPANY OVERVIEW</p>
          <h2>Personalized Banking Excellence Meets Financial Strength</h2>
          <p><strong>Lumina Bank (NASDAQ: LMNA)</strong> is depicted as one of the premier independent commercial banks headquartered in California, managing over <strong>$7 Billion in total assets</strong>. Founded in 1991, Lumina Bank was built to provide tailored relationship banking solutions that traditional megabanks often fail to deliver.</p>
          <p>Our corporate headquarters is located in Downtown Los Angeles. We operate state-of-the-art banking centers and regional offices across <strong>Southern California</strong>, the <strong>San Francisco Bay Area</strong>, <strong>New York City</strong>, and <strong>Greater Houston, Texas</strong>.</p>
          <p>We specialize in commercial real estate financing, middle-market business lending, treasury management, international trade finance, and premier consumer banking accounts.</p>
          <p className="abt__disclaimer">Lumina Bank is a fictional bank created for an academic project. Figures, rankings, and the ticker above are illustrative only.</p>
        </div>
        <aside className="abt__rankings">
          <h3>{I.trophy} Industry Recognition &amp; Rankings</h3>
          <div className="abt__rankings-list">
            {RANKINGS.map((r) => (
              <div key={r.title} className="abt__rankcard">
                <strong>{r.title}</strong>
                <p>{r.body}</p>
              </div>
            ))}
          </div>
        </aside>
      </section>

      {/* Explore */}
      <section className="bmb__features container">
        <div className="bdc__shead">
          <h2>Explore Lumina Bank</h2>
          <p>Learn more about our executive message, company heritage, community initiatives, and employment opportunities.</p>
        </div>
        <div className="bmb__grid bes__grid">
          {EXPLORE.map((c) => (
            <Link key={c.title} to={c.to} className="bmb__card abt__explore">
              <span className="bmb__card-ic" style={{ background: c.bg }}>{c.icon}</span>
              <h3>{c.title}</h3>
              <p>{c.body}</p>
              <span className={`bmb__card-link bmb__card-link--${c.accent} abt__explore-link`}>{c.link} {I.arrow}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* FAQs */}
      <section className="bdc__faqs container">
        <h2>Frequently Asked Questions</h2>
        <p className="bdc__faqsub">Learn more about Lumina Bank's stock ticker, headquarters, and services.</p>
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
            <h2>Experience The Preferred Way to Bank</h2>
            <p>Contact one of our local branch offices to discuss commercial lending, deposit accounts, or treasury management solutions.</p>
          </div>
          <Link to="/contact-us/contact-us" className="btn btn--light btn--lg">{I.pin} Get in Touch</Link>
        </div>
      </section>
    </div>
  )
}
