import { useState } from 'react'
import { Link } from 'react-router-dom'
import { DEMO_EMAIL } from '../data/site'

const s = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }
const I = {
  pin: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" /><circle cx="12" cy="10" r="3" /></svg>,
  mail: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>,
  clock: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>,
  send: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></svg>,
}

export default function Contact() {
  const [sent, setSent] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' })

  function update(key) {
    return (e) => setForm({ ...form, [key]: e.target.value })
  }

  function handleSubmit(e) {
    e.preventDefault()
    setSent(true)
  }

  return (
    <div className="mkt">
      {/* Hero */}
      <section className="contactx__hero">
        <div className="container">
          <h1>Contact Us</h1>
          <p>Lumina Bank — We're here to help</p>
        </div>
      </section>

      <div className="container contactx__body">
        <div className="contactx__head">
          <span className="contactx__pill">GET IN TOUCH</span>
          <h2>We'd Love to Hear From You</h2>
          <span className="contactx__rule" />
        </div>

        <div className="contactx__grid">
          <div className="contactx__info">
            <div className="contactx__card">
              <span className="contactx__ic contactx__ic--blue">{I.pin}</span>
              <div>
                <strong>Our Address</strong>
                <p>24 Market Plaza, Suite 1200<br />Wilmington, DE 19801</p>
              </div>
            </div>
            <div className="contactx__card">
              <span className="contactx__ic contactx__ic--amber">{I.mail}</span>
              <div>
                <strong>Email Us</strong>
                <p><a href={`mailto:${DEMO_EMAIL}`}>{DEMO_EMAIL}</a></p>
              </div>
            </div>
            <div className="contactx__card">
              <span className="contactx__ic contactx__ic--blue">{I.clock}</span>
              <div>
                <strong>Business Hours</strong>
                <p>Mon – Fri: 9:00 AM – 5:00 PM<br />Saturday: 9:00 AM – 1:00 PM</p>
              </div>
            </div>
          </div>

          <div className="contactx__formcard">
            <h3>Send Us a Message</h3>
            <p className="contactx__formsub">Fill out the form below and we'll get back to you shortly.</p>

            {sent ? (
              <div className="alert alert--success">
                Thanks, {form.name || 'friend'}! Your message has been received. This contact form is part of a demo project — submissions are not sent or stored.
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="contactx__form">
                <div className="contactx__row">
                  <label>
                    Full Name
                    <input type="text" placeholder="John Doe" value={form.name} onChange={update('name')} required />
                  </label>
                  <label>
                    Email Address
                    <input type="email" placeholder="john@example.com" value={form.email} onChange={update('email')} required />
                  </label>
                </div>
                <div className="contactx__row">
                  <label>
                    Phone Number
                    <input type="tel" placeholder="+1 (555) 000-0000" value={form.phone} onChange={update('phone')} />
                  </label>
                  <label>
                    Subject
                    <input type="text" placeholder="How can we help?" value={form.subject} onChange={update('subject')} />
                  </label>
                </div>
                <label>
                  Message
                  <textarea rows="5" placeholder="Tell us more about your inquiry..." value={form.message} onChange={update('message')} required />
                </label>
                <button type="submit" className="btn btn--primary">{I.send} Send Message</button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
