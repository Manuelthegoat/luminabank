import { useState, useRef, useEffect } from 'react'
import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Logo from '../components/Logo'
import { listNotifications, unreadCount, markAllRead, markRead } from '../lib/notifications'
import { getProfile } from '../lib/profile'
import { useTranslation } from 'react-i18next'

function timeAgo(iso) {
  const then = new Date(iso).getTime()
  const secs = Math.max(0, Math.floor((Date.now() - then) / 1000))
  if (secs < 60) return 'just now'
  const mins = Math.floor(secs / 60)
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 7) return `${days}d ago`
  return new Date(iso).toLocaleDateString()
}

const s = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }
const I = {
  grid: <svg width="20" height="20" viewBox="0 0 24 24" {...s}><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /></svg>,
  fund: <svg width="20" height="20" viewBox="0 0 24 24" {...s}><path d="M12 3v12" /><polyline points="7 10 12 15 17 10" /><path d="M5 21h14" /></svg>,
  deposit: <svg width="20" height="20" viewBox="0 0 24 24" {...s}><path d="M12 3v12" /><polyline points="7 10 12 15 17 10" /><path d="M5 21h14" /></svg>,
  wireHome: <svg width="20" height="20" viewBox="0 0 24 24" {...s}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>,
  wire: <svg width="20" height="20" viewBox="0 0 24 24" {...s}><polyline points="17 1 21 5 17 9" /><path d="M3 11V9a4 4 0 0 1 4-4h14" /><polyline points="7 23 3 19 7 15" /><path d="M21 13v2a4 4 0 0 1-4 4H3" /></svg>,
  internal: <svg width="20" height="20" viewBox="0 0 24 24" {...s}><polyline points="17 1 21 5 17 9" /><path d="M3 11V9a4 4 0 0 1 4-4h14" /><polyline points="7 23 3 19 7 15" /><path d="M21 13v2a4 4 0 0 1-4 4H3" /></svg>,
  list: <svg width="20" height="20" viewBox="0 0 24 24" {...s}><line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" /></svg>,
  file: <svg width="20" height="20" viewBox="0 0 24 24" {...s}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="8" y1="13" x2="16" y2="13" /><line x1="8" y1="17" x2="16" y2="17" /></svg>,
  card: <svg width="20" height="20" viewBox="0 0 24 24" {...s}><rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" /></svg>,
  invest: <svg width="20" height="20" viewBox="0 0 24 24" {...s}><polyline points="22 7 13.5 15.5 8.5 10.5 2 17" /><polyline points="16 7 22 7 22 13" /></svg>,
  applyCredit: <svg width="20" height="20" viewBox="0 0 24 24" {...s}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="12" y1="18" x2="12" y2="12" /><line x1="9" y1="15" x2="15" y2="15" /></svg>,
  history: <svg width="20" height="20" viewBox="0 0 24 24" {...s}><path d="M3 3v5h5" /><path d="M3.05 13A9 9 0 1 0 6 5.3L3 8" /><polyline points="12 7 12 12 15 15" /></svg>,
  grants: <svg width="20" height="20" viewBox="0 0 24 24" {...s}><polyline points="20 12 20 22 4 22 4 12" /><rect x="2" y="7" width="20" height="5" /><line x1="12" y1="22" x2="12" y2="7" /><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" /><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" /></svg>,
  assets: <svg width="20" height="20" viewBox="0 0 24 24" {...s}><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 0 1 2.5-1.5c1.4 0 2.5.9 2.5 2s-1.1 1.8-2.5 2-2.5.9-2.5 2 1.1 2 2.5 2a2.5 2.5 0 0 0 2.5-1.5M12 6.5v11" /></svg>,
  support: <svg width="20" height="20" viewBox="0 0 24 24" {...s}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>,
  bell: <svg width="20" height="20" viewBox="0 0 24 24" {...s}><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></svg>,
  chevron: <svg width="16" height="16" viewBox="0 0 24 24" {...s}><polyline points="6 9 12 15 18 9" /></svg>,
  settings: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><circle cx="9" cy="8" r="3.5" /><path d="M3.5 20a5.5 5.5 0 0 1 11 0" /><circle cx="18" cy="14" r="2" /><path d="M18 11v1.2M18 15.8V17M20.6 12.5l-1 .6M16.4 14.9l-1 .6M20.6 15.5l-1-.6M16.4 13.1l-1-.6" /></svg>,
  logout: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>,
}

const navItems = [
  { to: '/app', label: 'Dashboard', icon: I.grid, end: true },
  { to: '/app/fund', label: 'Fund Account', icon: I.fund },
  { to: '/app/deposit', label: 'Deposit Check', icon: I.deposit },
  { to: '/app/domestic-wire', label: 'Domestic Wire', icon: I.wireHome },
  { to: '/app/wire', label: 'Wire Transfer', icon: I.wire },
  { to: '/app/transfer', label: 'Internal Transfer', icon: I.internal },
  { to: '/app/transactions', label: 'Transactions', icon: I.list },
  { to: '/app/statements', label: 'Statements', icon: I.file },
  { to: '/app/cards', label: 'Cards', icon: I.card },
  { to: '/app/investments', label: 'Investments', icon: I.invest },
  { to: '/app/apply-credit', label: 'Apply Credit', icon: I.applyCredit },
  { to: '/app/credit-history', label: 'Credit History', icon: I.history },
  { to: '/app/grants', label: 'Grants', icon: I.grants },
  { to: '/app/digital-assets', label: 'Digital Assets', icon: I.assets },
  { to: '/app/support', label: 'Support', icon: I.support },
]

function initials(name) {
  return (name || 'U')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

export default function DashboardLayout() {
  const { t } = useTranslation()
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)
  const bellRef = useRef(null)
  const [notifOpen, setNotifOpen] = useState(false)
  const [notifs, setNotifs] = useState([])
  const [unread, setUnread] = useState(0)
  const [avatarUrl, setAvatarUrl] = useState('')

  const name = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User'

  // Load the avatar, and update live when it's changed on the settings page.
  useEffect(() => {
    getProfile().then((p) => setAvatarUrl(p?.avatar_url || '')).catch(() => {})
    function onAvatar(e) { setAvatarUrl(e.detail || '') }
    window.addEventListener('avatar-updated', onAvatar)
    return () => window.removeEventListener('avatar-updated', onAvatar)
  }, [])

  const avatar = (cls) => (
    <span className={cls}>
      {avatarUrl ? <img src={avatarUrl} alt={name} className="db__avatarimg" /> : initials(name)}
    </span>
  )

  async function refreshCount() {
    try { setUnread(await unreadCount()) } catch { /* not signed in yet */ }
  }
  async function loadNotifs() {
    try { setNotifs(await listNotifications(30)) } catch { setNotifs([]) }
  }

  // Poll the unread badge so it reflects actions taken on other pages.
  useEffect(() => {
    refreshCount()
    const t = setInterval(refreshCount, 30000)
    return () => clearInterval(t)
  }, [])

  async function toggleNotifs() {
    const next = !notifOpen
    setNotifOpen(next)
    if (next) await loadNotifs()
  }

  async function handleMarkAll() {
    try {
      await markAllRead()
      setNotifs((list) => list.map((n) => ({ ...n, read: true })))
      setUnread(0)
    } catch { /* ignore */ }
  }

  async function openNotif(n) {
    if (!n.read) {
      try {
        await markRead(n.id)
        setNotifs((list) => list.map((x) => (x.id === n.id ? { ...x, read: true } : x)))
        setUnread((u) => Math.max(0, u - 1))
      } catch { /* ignore */ }
    }
  }

  useEffect(() => {
    function onClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false)
      if (bellRef.current && !bellRef.current.contains(e.target)) setNotifOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  async function handleSignOut() {
    await signOut()
    navigate('/', { replace: true })
  }

  return (
    <div className="db">
      {open && <div className="db__scrim" onClick={() => setOpen(false)} />}
      <aside className={`db__side ${open ? 'is-open' : ''}`}>
        <div className="db__logo">
          <Logo to="/app" />
        </div>
        <nav className="db__nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => (isActive ? 'is-active' : '')}
              onClick={() => setOpen(false)}
            >
              <span className="db__nav-icon">{item.icon}</span>
              {t(({ Dashboard: 'nav.dashboard', 'Fund Account': 'nav.fund', 'Deposit Check': 'nav.deposit', 'Domestic Wire': 'nav.domestic', 'Wire Transfer': 'nav.wire', 'Internal Transfer': 'nav.internal', Transactions: 'nav.transactions', Statements: 'nav.statements', Cards: 'nav.cards', Investments: 'nav.investments', 'Apply Credit': 'nav.applyCredit', 'Credit History': 'nav.creditHistory', Grants: 'nav.grants', 'Digital Assets': 'nav.digitalAssets', Support: 'nav.support' })[item.label] || item.label)}
            </NavLink>
          ))}
        </nav>
        <button className="db__side-user" onClick={handleSignOut}>
          {avatar('db__avatar')}
          <span className="db__side-user-name">{name}</span>
          {I.logout}
        </button>
      </aside>

      <div className="db__main">
        <header className="db__top">
          <button className="db__burger" aria-label="Toggle menu" onClick={() => setOpen((o) => !o)}>☰</button>
          <Logo to="/app" className="db__top-logo" />
          <div className="db__top-right">
            <div className="db__notif" ref={bellRef}>
              <button className="db__iconbtn" aria-label="Notifications" onClick={toggleNotifs}>
                {I.bell}
                {unread > 0 && <span className="db__badge">{unread > 99 ? '99+' : unread}</span>}
              </button>
              {notifOpen && (
                <div className="db__notifpanel">
                  <div className="db__notifhead">
                    <div>
                      <strong>Notifications</strong>
                      <span className="db__notifcount">{unread} unread</span>
                    </div>
                    {unread > 0 && (
                      <button className="db__notifmark" onClick={handleMarkAll}>Mark all read</button>
                    )}
                  </div>
                  <div className="db__notiflist">
                    {notifs.length === 0 ? (
                      <div className="db__notifempty">No notifications yet.</div>
                    ) : (
                      notifs.map((n) => (
                        <button
                          key={n.id}
                          className={`db__notifitem ${n.read ? '' : 'is-unread'}`}
                          onClick={() => openNotif(n)}
                        >
                          {!n.read && <span className="db__notifdot" />}
                          <span className="db__notiftext">
                            <span className="db__notiftitle">{n.title}</span>
                            {n.body && <span className="db__notifbody">{n.body}</span>}
                            <span className="db__notiftime">{timeAgo(n.created_at)}</span>
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                  <Link className="db__notifall" to="/app/notifications" onClick={() => setNotifOpen(false)}>
                    View All Notifications
                  </Link>
                </div>
              )}
            </div>
            <div className="db__usermenu" ref={menuRef}>
              <button className="db__usertrigger" onClick={() => setMenuOpen((o) => !o)}>
                {avatar('db__avatar db__avatar--sm')}
                <span className="db__username">{name}</span>
                {I.chevron}
              </button>
              {menuOpen && (
                <div className="db__dropdown">
                  <div className="db__dropuser">
                    <strong>{name}</strong>
                    {user?.email && <small>{user.email}</small>}
                  </div>
                  <Link to="/app/profile" onClick={() => setMenuOpen(false)}>{I.settings} Account Settings</Link>
                  <Link to="/app/transactions" onClick={() => setMenuOpen(false)}>{I.file} Transaction History</Link>
                  <Link to="/app/support" onClick={() => setMenuOpen(false)}>{I.support} Support Center</Link>
                  <div className="db__dropdivider" />
                  <button className="db__dropsignout" onClick={handleSignOut}>{I.logout} Sign Out</button>
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="db__content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
