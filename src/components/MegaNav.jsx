import { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import Logo from './Logo'
import { menus, DEMO_EMAIL } from '../data/site'

const icons = {
  mail: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
  ),
  phone: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.6a2 2 0 0 1-.5 2.1L8 9.6a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.8.3 1.7.5 2.6.6a2 2 0 0 1 1.7 2Z" /></svg>
  ),
  lock: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
  ),
  search: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
  ),
  shield: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" /><path d="m9 12 2 2 4-4" /></svg>
  ),
}

export default function MegaNav() {
  const [openIndex, setOpenIndex] = useState(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const closeTimer = useRef(null)

  function open(i) {
    clearTimeout(closeTimer.current)
    setOpenIndex(i)
  }
  function scheduleClose() {
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => setOpenIndex(null), 120)
  }

  return (
    <header className="nav">
      {/* FDIC utility bar */}
      <div className="nav__fdic">
        <div className="container nav__fdic-inner">
          <div className="nav__fdic-left">
            <img className="fdic-badge" src="https://upload.wikimedia.org/wikipedia/commons/e/e6/US-FDIC-Logo.svg" alt="FDIC — Federal Deposit Insurance Corporation" />
            <strong>FDIC-Insured</strong>
            <span className="nav__fdic-dot">•</span>
            <span className="nav__fdic-msg">Backed by the full faith and credit of the U.S. Government</span>
          </div>
          <div className="nav__fdic-right">
            <a href={`mailto:${DEMO_EMAIL}`} className="nav__fdic-email">{icons.mail} {DEMO_EMAIL}</a>
            <Link to="/contact-us/contact-us">{icons.phone} Contact Us</Link>
          </div>
        </div>
      </div>

      {/* Brand bar */}
      <div className="nav__brandbar">
        <div className="container nav__brandbar-inner">
          <button
            className="nav__burger"
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((o) => !o)}
          >
            ☰
          </button>
          <Logo />
          <div className="nav__brand-actions">
            <Link to="/login" className="btn btn--primary nav__online">
              {icons.lock} Online Banking
            </Link>
            <Link to="/login" className="nav__online-icon" aria-label="Online Banking">
              {icons.lock}
            </Link>
            <span className="nav__divider" />
            <button className="nav__search" aria-label="Search">{icons.search}</button>
          </div>
        </div>
      </div>

      {/* Nav row */}
      <div className="nav__main">
        <div className="container nav__main-inner">
          <nav className="nav__menu" onMouseLeave={scheduleClose} aria-label="Primary">
            {menus.map((menu, i) => (
              <div key={menu.label} className="nav__item" onMouseEnter={() => open(i)}>
                <button
                  className={`nav__trigger ${openIndex === i ? 'is-open' : ''}`}
                  aria-expanded={openIndex === i}
                  onClick={() => setOpenIndex(openIndex === i ? null : i)}
                >
                  {menu.label}
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>

                {openIndex === i && (
                  <div className="mega" onMouseEnter={() => open(i)}>
                    <div className="mega__inner">
                      {menu.groups.map((group) => (
                        <div key={group.heading} className="mega__col">
                          <h4>{group.heading}</h4>
                          {group.links.map(([label, to]) => (
                            <Link key={label + to} to={to} onClick={() => setOpenIndex(null)}>
                              {label}
                            </Link>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </nav>

          <div className="nav__memberbadge">
            {icons.shield}
            <span>Member FDIC • Equal Housing Lender</span>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="nav__mobile">
          <div className="container">
            {menus.map((menu) => (
              <details key={menu.label} className="nav__mobile-group">
                <summary>{menu.label}</summary>
                {menu.groups.map((group) => (
                  <div key={group.heading} className="nav__mobile-col">
                    <h5>{group.heading}</h5>
                    {group.links.map(([label, to]) => (
                      <Link key={label + to} to={to} onClick={() => setMobileOpen(false)}>
                        {label}
                      </Link>
                    ))}
                  </div>
                ))}
              </details>
            ))}
            <div className="nav__mobile-actions">
              <Link to="/login" className="btn btn--primary btn--block" onClick={() => setMobileOpen(false)}>
                Online Banking
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
