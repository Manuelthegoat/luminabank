import { useEffect, useState } from 'react'
import { listNotifications, markAllRead, markRead } from '../lib/notifications'

function fmt(iso) {
  return new Date(iso).toLocaleString(undefined, {
    month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit',
  })
}

export default function Notifications() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  async function load() {
    setLoading(true)
    try { setItems(await listNotifications(200)) } catch { setItems([]) }
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const unread = items.filter((n) => !n.read).length
  const shown = filter === 'unread' ? items.filter((n) => !n.read) : items

  async function handleMarkAll() {
    try {
      await markAllRead()
      setItems((list) => list.map((n) => ({ ...n, read: true })))
    } catch { /* ignore */ }
  }

  async function handleRead(n) {
    if (n.read) return
    try {
      await markRead(n.id)
      setItems((list) => list.map((x) => (x.id === n.id ? { ...x, read: true } : x)))
    } catch { /* ignore */ }
  }

  return (
    <div>
      <div className="appbanner">
        <div className="appbanner__inner">
          <h1 className="appbanner__title">Notifications</h1>
          <p className="appbanner__sub">Account activity, payments and alerts</p>
        </div>
      </div>

      <div className="dc">
        <div className="notif__bar">
          <div className="notif__pills">
            <button className={`btn--chip ${filter === 'all' ? 'is-active' : ''}`} onClick={() => setFilter('all')}>
              All ({items.length})
            </button>
            <button className={`btn--chip ${filter === 'unread' ? 'is-active' : ''}`} onClick={() => setFilter('unread')}>
              Unread ({unread})
            </button>
          </div>
          {unread > 0 && (
            <button className="btn btn--outline" onClick={handleMarkAll}>Mark all read</button>
          )}
        </div>

        <div className="card notif__card">
          {loading ? (
            <div className="notif__empty">Loading…</div>
          ) : shown.length === 0 ? (
            <div className="notif__empty">
              {filter === 'unread' ? 'You have no unread notifications.' : 'No notifications yet.'}
            </div>
          ) : (
            shown.map((n) => (
              <button
                key={n.id}
                className={`notif__row ${n.read ? '' : 'is-unread'}`}
                onClick={() => handleRead(n)}
              >
                <span className="notif__rowdot">{!n.read && <span className="db__notifdot" />}</span>
                <span className="notif__rowmain">
                  <span className="notif__rowtitle">{n.title}</span>
                  {n.body && <span className="notif__rowbody">{n.body}</span>}
                </span>
                <span className="notif__rowtime">{fmt(n.created_at)}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
