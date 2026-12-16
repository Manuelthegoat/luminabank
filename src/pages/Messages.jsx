import { useState } from 'react'
import { formatDate } from '../lib/format'

const initial = [
  { id: 1, from: 'Lumina Bank', subject: 'Account Statement Ready', preview: 'Your November statement is now available to download.', date: new Date().toISOString(), unread: true },
  { id: 2, from: 'Security Team', subject: 'New sign-in to your account', preview: 'We noticed a sign-in from a new device. If this was you, no action is needed.', date: new Date(Date.now() - 2 * 86400000).toISOString(), unread: true },
  { id: 3, from: 'Lumina Bank', subject: 'Welcome to Lumina Bank', preview: 'Thanks for opening your account. Here are a few tips to get started.', date: new Date(Date.now() - 6 * 86400000).toISOString(), unread: false },
]

export default function Messages() {
  const [messages, setMessages] = useState(initial)
  const [openId, setOpenId] = useState(null)

  function openMsg(id) {
    setOpenId(id)
    setMessages((ms) => ms.map((m) => (m.id === id ? { ...m, unread: false } : m)))
  }

  const open = messages.find((m) => m.id === openId)

  return (
    <div className="stack">
      <h1 className="page-title">Messages</h1>
      <div className="msg">
        <div className="panel msg__list">
          {messages.map((m) => (
            <button key={m.id} className={`msg__item ${m.id === openId ? 'is-active' : ''}`} onClick={() => openMsg(m.id)}>
              <div className="msg__item-top">
                <strong>{m.subject}</strong>
                {m.unread && <span className="msg__dot" />}
              </div>
              <div className="msg__from">{m.from} · {formatDate(m.date)}</div>
              <div className="msg__preview">{m.preview}</div>
            </button>
          ))}
        </div>
        <div className="panel msg__view">
          {open ? (
            <>
              <h2>{open.subject}</h2>
              <div className="msg__from">{open.from} · {formatDate(open.date)}</div>
              <p>{open.preview}</p>
              <p className="muted">This is a demo secure message. Replies are not sent anywhere.</p>
            </>
          ) : (
            <p className="muted">Select a message to read it.</p>
          )}
        </div>
      </div>
    </div>
  )
}
