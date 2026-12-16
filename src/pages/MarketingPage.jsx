import { Link, useLocation } from 'react-router-dom'
import { pathMeta } from '../data/site'
import { getPageContent } from '../data/pages'

function titleFromPath(path) {
  const seg = path.split('/').filter(Boolean).pop() || 'Page'
  return seg
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

const check = (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#2b7bb9" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="20 6 9 17 4 12" />
  </svg>
)

export default function MarketingPage() {
  const { pathname } = useLocation()
  const meta = pathMeta[pathname] || { label: titleFromPath(pathname), crumbs: [] }
  const content = getPageContent(pathname, meta.label)

  return (
    <div className="mkt">
      {/* Breadcrumb bar */}
      <div className="mkt__crumbbar">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            {meta.crumbs.map((c) => (
              <span key={c}>
                <span className="breadcrumb__sep">›</span>
                <span>{c}</span>
              </span>
            ))}
            <span className="breadcrumb__sep">›</span>
            <span className="breadcrumb__current">{meta.label}</span>
          </nav>
        </div>
      </div>

      {/* Banner */}
      <div className="mkt__banner" style={{ backgroundImage: `url("${content.banner}")` }}>
        <div className="mkt__banner-overlay" />
        <div className="container mkt__banner-inner">
          <h1>{meta.label}</h1>
          {content.tagline && <div className="mkt__tagline">{content.tagline}</div>}
        </div>
      </div>

      {/* Body */}
      <div className="container mkt__body">
        {content.blocks ? (
          <div className="mkt__rich">
            {content.intro && <p className="mkt__intro">{content.intro}</p>}
            {content.blocks.map((block) => (
              <section key={block.title} className="mkt__block">
                <h2>{block.title}</h2>
                {block.paragraphs?.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
                {block.note && <p className="mkt__fineprint">{block.note}</p>}
                {block.featuresTitle && <h4>{block.featuresTitle}</h4>}
                {block.features && (
                  <ul className="feature-list">
                    {block.features.map((f) => (
                      <li key={f}>{check}<span>{f}</span></li>
                    ))}
                  </ul>
                )}
                {block.links && (
                  <ul className="mkt__links">
                    {block.links.map((l) => (
                      <li key={l}><a href="#">{l}</a></li>
                    ))}
                  </ul>
                )}
                {block.after && <p className="mkt__after">{block.after}</p>}
              </section>
            ))}
            <div className="mkt__cta mkt__cta--rich">
              <Link to="/login" className="btn btn--primary btn--lg">Open an Account</Link>
              <Link to="/contact-us/contact-us" className="btn btn--outline btn--lg">Contact Us</Link>
            </div>
          </div>
        ) : content.isLegal ? (
          <div className="mkt__legal">
           
            {(content.sections?.length
              ? content.sections
              : [
                  { heading: 'Overview', text: `${meta.label} for Lumina Bank (demo). Replace this with your project's policy text.` },
                  { heading: 'Information we reference', text: 'As a demo, Lumina Bank stores only the account data you create while testing the app. No real personal or financial data is collected.' },
                  { heading: 'Contact', text: 'Questions about this demo can be directed to the support address in the footer.' },
                ]
            ).map((s) => (
              <section key={s.heading}>
                <h2>{s.heading}</h2>
                <p>{s.text}</p>
              </section>
            ))}
          </div>
        ) : (
          <>
            <p className="mkt__intro">{content.lead}</p>
            <div className="mkt__split">
              <div className="mkt__copy">
                {content.bullets?.length > 0 && (
                  <ul className="checklist">
                    {content.bullets.map((b) => (
                      <li key={b}>{check}<span>{b}</span></li>
                    ))}
                  </ul>
                )}
                <div className="mkt__cta">
                  <Link to="/login" className="btn btn--primary btn--lg">Open an Account</Link>
                  <Link to="/contact-us/contact-us" className="btn btn--outline btn--lg">Contact Us</Link>
                </div>
              </div>
              <div className="mkt__media">
                <img src={content.image} alt={meta.label} loading="lazy" />
              </div>
            </div>

            {content.sections?.length > 0 && (
              <div className="mkt__sections">
                {content.sections.map((s) => (
                  <section key={s.heading} className="mkt__section">
                    <h2>{s.heading}</h2>
                    <p>{s.text}</p>
                  </section>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
