import { useEffect, useState } from 'react'
import { formatDate } from '../lib/format'
import { listTickets, createTicket, addReply, setTicketStatus } from '../lib/tickets'

const I = {
  headset: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 14v-2a8 8 0 0 1 16 0v2" /><path d="M4 14a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2ZM20 14a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2 2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2Z" /><path d="M18 19a4 4 0 0 1-4 3h-2" /></svg>,
  headsetSm: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 14v-2a8 8 0 0 1 16 0v2" /><path d="M4 14a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2ZM20 14a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2 2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2Z" /></svg>,
  back: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 19" /></svg>,
  send: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>,
}

const CATEGORIES = ['General Inquiry', 'Account Issue', 'Transaction Dispute', 'Card Issue', 'Loan / Credit', 'Technical Support', 'Other']
const PRIORITIES = ['Low Priority', 'Medium Priority', 'High Priority', 'Urgent']

export default function Support() {
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState('list') // 'list' | 'new' | 'detail'
  const [activeId, setActiveId] = useState(null)
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [category, setCategory] = useState('General Inquiry')
  const [priority, setPriority] = useState('Medium Priority')
  const [reply, setReply] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function reload() {
    const data = await listTickets()
    setTickets(data)
    return data
  }

  useEffect(() => {
    reload().catch((e) => setError(e.message)).finally(() => setLoading(false))
  }, [])

  const active = tickets.find((t) => t.id === activeId)

  async function submitNew(e) {
    e.preventDefault()
    setError('')
    if (!subject.trim() || !message.trim()) {
      setError('Please enter a subject and a message.')
      return
    }
    setBusy(true)
    try {
      await createTicket({ subject, message, category, priority: priority.replace(' Priority', '') })
      setSubject('')
      setMessage('')
      setCategory('General Inquiry')
      setPriority('Medium Priority')
      await reload()
      setView('list')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  function openTicket(t) {
    setActiveId(t.id)
    setReply('')
    setError('')
    setView('detail')
  }

  async function submitReply(e) {
    e.preventDefault()
    if (!reply.trim()) return
    setBusy(true)
    try {
      await addReply(active.id, reply)
      setReply('')
      await reload()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function toggleStatus() {
    setBusy(true)
    try {
      await setTicketStatus(active.id, active.status === 'Open' ? 'Closed' : 'Open')
      await reload()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="dc support-page">
      <div className="appbanner support-page__banner">
        <div className="appbanner__title">
          <span className="appbanner__icon">{I.headset}</span>
          <div>
            <h1>{view === 'new' ? 'Create Support Ticket' : 'Support Tickets'}</h1>
            <p>{view === 'new' ? 'Submit an inquiry and our team will get back to you' : 'Manage and track your customer support inquiries'}</p>
          </div>
        </div>
        {view === 'new' ? (
          <button type="button" className="btn btn--ghost-light" onClick={() => setView('list')}>{I.back} Back</button>
        ) : (
          <button type="button" className="btn btn--ghost-light support-page__new" onClick={() => { setView('new'); setError('') }}><span aria-hidden="true">+</span><span>New Ticket</span></button>
        )}
      </div>

      {view === 'new' && (
        <div className="panel support-page__panel">
          <form className="loan__form" onSubmit={submitNew}>
            <div className="dc__grid">
              <div className="dc__field">
                <label>Ticket Category</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)}>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="dc__field">
                <label>Priority Level</label>
                <select value={priority} onChange={(e) => setPriority(e.target.value)}>
                  {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
            </div>
            <div className="dc__field">
              <label>Subject</label>
              <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject of your ticket" required />
            </div>
            <div className="dc__field">
              <label>Message Details</label>
              <textarea rows={5} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Describe your issue in detail..." required />
            </div>
            {error && <div className="alert alert--error">{error}</div>}
            <button type="submit" className="btn btn--primary btn--block btn--lg" disabled={busy}>
              {busy ? 'Submitting…' : <>Submit Ticket {I.send}</>}
            </button>
          </form>
        </div>
      )}

      {view === 'detail' && active && (
        <div className="panel support-page__panel">
          <div className="loan__form-head">
            <h2 className="inv__heading" style={{ margin: 0 }}>{active.subject}</h2>
            <button type="button" className="btn btn--ghost" onClick={() => setView('list')}>← Back</button>
          </div>
          <p className="muted" style={{ marginTop: 4 }}>
            Ref: {active.ref} • {formatDate(active.created_at)}
            {active.category ? ` • ${active.category}` : ''}{active.priority ? ` • ${active.priority} priority` : ''} • <span className={`tkt__status tkt__status--${active.status.toLowerCase()}`}>{active.status.toUpperCase()}</span>
          </p>
          <div className="tkt__thread">
            <div className="tkt__msg tkt__msg--you">
              <small>You</small>
              <p>{active.message}</p>
            </div>
            {active.replies.map((r) => (
              <div key={r.id} className="tkt__msg tkt__msg--you">
                <small>You • {formatDate(r.created_at)}</small>
                <p>{r.body}</p>
              </div>
            ))}
          </div>
          {error && <div className="alert alert--error">{error}</div>}
          {active.status === 'Open' ? (
            <form className="tkt__reply" onSubmit={submitReply}>
              <input type="text" value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Add a reply…" />
              <button type="submit" className="btn btn--primary" disabled={busy}>Send</button>
              <button type="button" className="btn btn--outline" onClick={toggleStatus} disabled={busy}>Close Ticket</button>
            </form>
          ) : (
            <button type="button" className="btn btn--outline" onClick={toggleStatus} disabled={busy} style={{ marginTop: 16 }}>Reopen Ticket</button>
          )}
        </div>
      )}

      {view === 'list' && (
        <div className="panel support-page__panel">
          <h2 className="inv__heading">My Inquiries</h2>
          {loading ? (
            <p className="muted" style={{ padding: '14px 0' }}>Loading tickets…</p>
          ) : error ? (
            <div className="alert alert--error">{error}</div>
          ) : tickets.length === 0 ? (
            <div className="inv__empty">
              <span className="inv__empty-icon">{I.headsetSm}</span>
              <p>No support tickets yet. Open a new ticket to get help.</p>
            </div>
          ) : (
            <div className="tkt__list">
              {tickets.map((t) => (
                <button key={t.id} type="button" className="tkt__row" onClick={() => openTicket(t)}>
                  <span className="tkt__icon">{I.headsetSm}</span>
                  <span className="tkt__info">
                    <strong>{t.subject}</strong>
                    <small>Ref: {t.ref} • {formatDate(t.created_at)}</small>
                  </span>
                  <span className={`tkt__status tkt__status--${t.status.toLowerCase()}`}>{t.status.toUpperCase()}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
