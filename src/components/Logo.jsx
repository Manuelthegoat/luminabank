import { Link } from 'react-router-dom'

// Lumina Bank brand mark — the app icon (green leaf "L" on a dark rounded tile)
// alongside the wordmark. The tile is self-contained, so it reads on light and
// dark headers alike.
export default function Logo({ to = '/', variant = 'dark', className = '' }) {
  const textColor = variant === 'light' ? '#ffffff' : '#0a2a2f'

  return (
    <Link to={to} className={`logo ${className}`.trim()} aria-label="Lumina Bank home">
      <img src="/lumina-icon.png" alt="" className="logo__mark" width="36" height="36" />
      <span className="logo__text" style={{ color: textColor }}>
        Lumina<span className="logo__text-sub"> Bank</span>
      </span>
    </Link>
  )
}
