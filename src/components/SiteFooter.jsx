import { Link } from 'react-router-dom'
import { footerCols } from '../data/site'

const Mail = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" />
  </svg>
)

export default function SiteFooter() {
  return (
    <footer id="footer" className="site-footer">
      <div className="container site-footer__cols">
        {footerCols.map((col) => (
          <div key={col.heading} className="site-footer__col">
            <h4>{col.heading}</h4>
            {col.links.map(([label, to]) => {
              const isMail = to.startsWith('mailto:')
              const inner = isMail ? (
                <span className="site-footer__mail">{Mail}{label}</span>
              ) : (
                label
              )
              return to.startsWith('/') ? (
                <Link key={label + to} to={to}>{inner}</Link>
              ) : (
                <a key={label + to} href={to}>{inner}</a>
              )
            })}
          </div>
        ))}

        <div className="site-footer__col">
          <h4>Connect</h4>
          <div className="site-footer__social">
            <a href="#" aria-label="Facebook">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M14 9h3V6h-3a4 4 0 0 0-4 4v2H7v3h3v6h3v-6h3l1-3h-4v-2a1 1 0 0 1 1-1Z"/></svg>
            </a>
            <a href="#" aria-label="LinkedIn">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm6 0h3.8v1.7h.05c.53-1 1.82-2.05 3.75-2.05C20.4 8.65 22 10.6 22 14.1V21h-4v-6.1c0-1.45-.03-3.3-2-3.3-2 0-2.3 1.57-2.3 3.2V21H9V9Z"/></svg>
            </a>
          </div>
        </div>
      </div>

      <div className="container site-footer__bottom">
        <span className="site-footer__fdic">FDIC</span>
        <span className="site-footer__copy">
          © {new Date().getFullYear()} Lumina Bank. All Rights Reserved. Member FDIC*. Equal Housing Lender*.
        </span>
      </div>
    </footer>
  )
}
