// Lumina Bank branded loader — the two lime leaves of the brand mark "sprout"
// and breathe inside the black tile, ringed by a rotating lime halo, with a
// shimmering wordmark. Used for the app's auth/boot loading state.
export default function Loader({ label = 'Securing your session' }) {
  return (
    <div className="loader" role="status" aria-live="polite" aria-label="Loading">
      <div className="loader__badge">
        <span className="loader__ring" aria-hidden="true" />
        <span className="loader__glow" aria-hidden="true" />
        <svg className="loader__mark" viewBox="0 0 120 120" aria-hidden="true">
          <defs>
            <linearGradient id="luminaLeaf" x1="20%" y1="10%" x2="80%" y2="95%">
              <stop offset="0" stopColor="#d7fb4e" />
              <stop offset="1" stopColor="#4fb62a" />
            </linearGradient>
          </defs>
          <rect x="8" y="8" width="104" height="104" rx="30" fill="#0a0a0a" />
          {/* Upright leaf */}
          <g className="loader__leaf loader__leaf--a">
            <path d="M52 86 C 38 64 40 38 59 27 C 69 47 66 71 52 86 Z" fill="url(#luminaLeaf)" />
            <path d="M53 81 C 47 61 49 43 58 32" fill="none" stroke="#0a0a0a" strokeWidth="2.2" strokeLinecap="round" opacity="0.35" />
          </g>
          {/* Right-reaching leaf */}
          <g className="loader__leaf loader__leaf--b">
            <path d="M55 86 C 66 66 86 59 95 66 C 82 82 71 89 55 86 Z" fill="url(#luminaLeaf)" />
            <path d="M60 83 C 71 73 84 69 91 68" fill="none" stroke="#0a0a0a" strokeWidth="2.2" strokeLinecap="round" opacity="0.35" />
          </g>
        </svg>
      </div>

      <div className="loader__word">Lumina<span>&nbsp;Bank</span></div>

      <div className="loader__dots" aria-hidden="true">
        <i /><i /><i />
      </div>
      <span className="loader__caption">{label}…</span>
    </div>
  )
}
