import { Link } from 'react-router-dom'

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

const quicklinks = [
  {
    label: 'Open an Account',
    to: '/login',
    icon: (
      <svg viewBox="0 0 24 24" width="30" height="30" {...stroke}>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <line x1="19" y1="8" x2="19" y2="14" />
        <line x1="22" y1="11" x2="16" y2="11" />
      </svg>
    ),
  },
  {
    label: 'Check Orders',
    to: '/popular-links/check-orders',
    icon: (
      <svg viewBox="0 0 24 24" width="30" height="30" {...stroke}>
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
      </svg>
    ),
  },
  {
    label: 'Routing Number',
    to: '/popular-links/routing-number',
    icon: (
      <svg viewBox="0 0 24 24" width="30" height="30" {...stroke}>
        <line x1="4" y1="9" x2="20" y2="9" />
        <line x1="4" y1="15" x2="20" y2="15" />
        <line x1="10" y1="3" x2="8" y2="21" />
        <line x1="16" y1="3" x2="14" y2="21" />
      </svg>
    ),
  },
  {
    label: 'Fraud Center',
    to: '/online-security',
    icon: (
      <svg viewBox="0 0 24 24" width="30" height="30" {...stroke}>
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
  },
]

const mobileFeatures = [
  'Balances and activity accessible on the go',
  'Deposit checks right from your phone',
  'Alerts to keep you connected to your account',
  'Send money with Zelle®',
]

const arrowIcon = (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
)

const splits = [
  {
    title: 'Solutions for Businesses Big and Small',
    text: "It's all part of the Preferred Way to Bank. Whether you're a growing startup or an established enterprise, we have the banking solutions to help your business thrive.",
    mediaLeft: true,
    image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80',
    alt: 'Business team collaborating in a meeting',
    links: [
      { label: 'Commercial Deposits', to: '/business/products-and-services/checking-accounts' },
      { label: 'Commercial Loans', to: '/commercial/loans-and-credit/commercial-loans' },
      { label: 'SBA Lending', to: '/sba-loans' },
    ],
  },
  {
    title: 'Preferred Home Loans',
    text: 'We make buying your dream home simple and easy. Explore our competitive mortgage options designed to fit your needs.',
    mediaLeft: false,
    image: 'https://images.unsplash.com/photo-1582407947304-fd86f028f716?auto=format&fit=crop&w=1200&q=80',
    alt: 'Preferred home loans',
    links: [{ label: 'Explore Home Loans', to: '/personal/loans-and-credit/mortgage-loans' }],
  },
  {
    title: 'Remote Deposit Capture',
    text: 'Too busy to make it in? Make deposits effortlessly and never leave your office with our Remote Deposit Capture software.',
    mediaLeft: true,
    image: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=1200&q=80',
    alt: 'Remote deposit capture',
    links: [{ label: 'Explore Remote Deposit', to: '/commercial/treasury-management/remote-deposit-capture' }],
  },
]

const awards = [
  { label: 'Forbes 2025*', value: "Top 100 America's Best Banks" },
  { label: 'S&P Global*', value: 'Top 50 Best Performing Banks' },
  { label: 'Serving the Community', value: 'Over 30 Years' },
]

export default function Home() {
  return (
    <div className="landing">
      <section className="hero">
        <div
          className="hero__bg"
          style={{
            backgroundImage:
              'url("https://images.unsplash.com/photo-1556740738-b6a63e27c4df?auto=format&fit=crop&w=1800&q=80")',
          }}
        />
        <div className="hero__overlay" />
        <div className="container hero__inner">
          <div className="hero__copy">
            <span className="eyebrow">Serving the community since 1991</span>
            <h1>The Preferred Way to Bank</h1>
            <p>
              Personalized banking options for individuals and businesses. Commercial,
              international, and real estate lending solutions — all in one place.
            </p>
            <div className="hero__cta">
              <Link to="/login" className="btn btn--primary btn--lg">Open an Account</Link>
              <Link to="/personal/products-and-services/checking-accounts" className="btn btn--outline btn--lg">
                Explore Services {arrowIcon}
              </Link>
            </div>
          </div>

          <div className="hero__cards">
            <div className="hero-card">
              <span className="hero-card__label">Certificate of Deposit</span>
              <div className="hero-card__rate">
                <strong>3.80</strong> <span>% APY</span>
              </div>
              <div className="hero-card__sub">3 to 7 month term</div>
              <Link to="/personal/products-and-services/savings-accounts-and-cds" className="arrow-link">
                View rates {arrowIcon}
              </Link>
            </div>
            <div className="hero-card">
              <span className="hero-card__label">FDIC Protection</span>
              <div className="hero-card__title">Expanded Insurance Protection</div>
              <p className="hero-card__text">
                Your deposits are backed by the full faith and credit of the U.S. Government.
              </p>
              <Link to="/personal/products-and-services/expanded-insurance-protection" className="arrow-link">
                Learn more {arrowIcon}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="quicklinks">
        <div className="container quicklinks__inner">
          {quicklinks.map((q) => (
            <Link key={q.label} to={q.to} className="quicklink">
              <span className="quicklink__icon">{q.icon}</span>
              <span className="quicklink__label">{q.label}</span>
            </Link>
          ))}
        </div>
      </section>

      <section id="loans" className="mobile-banking">
        <div className="container mobile-banking__inner">
          <div className="mobile-banking__copy">
            <h2>Bank When and Where You Want</h2>
            <p>
              With our Mobile Banking app, conduct your banking business outside of a
              traditional bank branch. The most up-to-date information regarding your
              finances is at your fingertips.
            </p>
            <ul className="checklist">
              {mobileFeatures.map((f) => (
                <li key={f}>
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#2b7bb9" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <Link to="/personal/electronic-banking/mobile-banking" className="arrow-link">
              Explore Mobile Banking {arrowIcon}
            </Link>
          </div>
          <div className="mobile-banking__media">
            <img
              src="https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&w=1100&q=80"
              alt="Using online and mobile banking on a laptop"
              loading="lazy"
            />
          </div>
        </div>
      </section>

      {splits.map((s) => (
        <section key={s.title} className={`split ${s.mediaLeft ? 'split--media-left' : ''}`}>
          <div className="container split__inner">
            <div className="split__copy">
              <h2>{s.title}</h2>
              <p>{s.text}</p>
              <div className="split__links">
                {s.links.map((l, i) => (
                  <span key={l.label} className="split__link-wrap">
                    {i > 0 && <span className="split__dot" aria-hidden="true">•</span>}
                    <Link to={l.to} className="arrow-link">
                      {l.label} {arrowIcon}
                    </Link>
                  </span>
                ))}
              </div>
            </div>
            <div className="split__media">
              <img src={s.image} alt={s.alt} loading="lazy" />
            </div>
          </div>
        </section>
      ))}

      <section id="about" className="awards">
        <div className="container awards__inner">
          {awards.map((a) => (
            <div key={a.label} className="award">
              <span className="award__label">{a.label}</span>
              <strong>{a.value}</strong>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
