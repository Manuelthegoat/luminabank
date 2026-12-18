import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { formatCurrency, formatDate } from '../lib/format'
import { listGrants, createGrant } from '../lib/grants'
import { pushNotification } from '../lib/notifications'

const I = {
  ribbon: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="6" /><path d="M8.2 13.5 7 22l5-3 5 3-1.2-8.5" /></svg>,
  person: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>,
  building: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="2" width="16" height="20" rx="1" /><path d="M9 22v-4h6v4M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01" /></svg>,
  list: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" /></svg>,
  arrow: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>,
  back: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 19" /></svg>,
}

const CATEGORIES = [
  { id: 'individual', name: 'Individual Grant', desc: 'Personal & community project funding', icon: I.person },
  { id: 'corporate', name: 'Corporate & Business Grant', desc: 'Business development & operational expansion', icon: I.building },
]

const FUNDING_TYPES = ['Program Funding', 'Research Funding', 'Capacity Building', 'Other Projects']
const ORG_TYPES = ['Non-Profit', 'For-Profit Company', 'Startup', 'Small Business (SME)', 'Educational Institution', 'Government Agency', 'Other']

export default function Grants() {
  const { user } = useAuth()
  const applicantName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Account Holder'
  const applicantEmail = user?.email || ''

  const [view, setView] = useState('categories') // 'categories' | 'individual' | 'corporate' | 'applications'
  const [apps, setApps] = useState([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  // Individual form
  const [indAmount, setIndAmount] = useState('')
  const [indTypes, setIndTypes] = useState([])
  const [indPurpose, setIndPurpose] = useState('')

  // Corporate form
  const [coLegal, setCoLegal] = useState('')
  const [coTaxId, setCoTaxId] = useState('')
  const [coOrgType, setCoOrgType] = useState('')
  const [coAmount, setCoAmount] = useState('')
  const [coProposal, setCoProposal] = useState('')

  async function reload() {
    setApps(await listGrants())
  }

  useEffect(() => {
    reload().catch((e) => setError(e.message)).finally(() => setLoading(false))
  }, [])

  function openForm(kind) {
    setError('')
    setNotice('')
    setIndAmount(''); setIndTypes([]); setIndPurpose('')
    setCoLegal(''); setCoTaxId(''); setCoOrgType(''); setCoAmount(''); setCoProposal('')
    setView(kind)
  }

  function toggleType(t) {
    setIndTypes((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]))
  }

  async function finish(app, label) {
    try { await pushNotification('Grant Application Submitted', `${label} application (${app.ref}) received and under review.`) } catch { /* non-fatal */ }
    await reload()
    setNotice(`${label} application (${app.ref}) submitted — under review.`)
    setView('applications')
  }

  async function submitIndividual(e) {
    e.preventDefault()
    setError('')
    const value = Number(indAmount)
    if (!Number.isFinite(value) || value <= 0) { setError('Enter a valid funding amount.'); return }
    if (indTypes.length === 0) { setError('Select at least one funding type.'); return }
    if (!indPurpose.trim()) { setError('Describe the purpose of this grant.'); return }
    setBusy(true)
    try {
      const app = await createGrant({
        kind: 'individual', category: 'Individual', applicant: applicantName, email: applicantEmail,
        amount: value, fundingTypes: indTypes.join(', '), purpose: indPurpose,
      })
      await finish(app, 'Individual Grant')
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }

  async function submitCorporate(e) {
    e.preventDefault()
    setError('')
    const value = Number(coAmount)
    if (!coLegal.trim()) { setError('Enter the organization legal name.'); return }
    if (!coOrgType) { setError('Select an organization type.'); return }
    if (!Number.isFinite(value) || value <= 0) { setError('Enter a valid funding amount.'); return }
    if (!coProposal.trim()) { setError('Describe the project proposal.'); return }
    setBusy(true)
    try {
      const app = await createGrant({
        kind: 'corporate', category: coOrgType, applicant: coLegal, legalName: coLegal,
        taxId: coTaxId, orgType: coOrgType, amount: value, purpose: coProposal,
      })
      await finish(app, 'Corporate Grant')
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }

  const isForm = view === 'individual' || view === 'corporate'

  return (
    <div className="dc grants-page">
      <div className="appbanner grants-page__banner">
        <div className="appbanner__title">
          <span className="appbanner__icon">{view === 'corporate' ? I.building : view === 'individual' ? I.person : I.ribbon}</span>
          <div>
            <h1>
              {view === 'individual' ? 'Individual Grant Application'
                : view === 'corporate' ? 'Corporate Grant Application'
                : 'Financial Grant Programs'}
            </h1>
            <p>
              {view === 'individual' ? 'Submit your request for personal or community funding'
                : view === 'corporate' ? 'Submit your organizational funding request'
                : 'Apply for individual or corporate funding support'}
            </p>
          </div>
        </div>
        {isForm ? (
          <button type="button" className="btn btn--ghost-light" onClick={() => setView('categories')}>{I.back} Back</button>
        ) : (
          <button type="button" className="btn btn--ghost-light" onClick={() => { setNotice(''); setView(view === 'applications' ? 'categories' : 'applications') }}>
            {I.list} {view === 'applications' ? 'New Application' : 'My Applications'}
          </button>
        )}
      </div>

      {notice && <div className="alert alert--success">{notice}</div>}

      {view === 'categories' && (
        <div className="panel grant__category-panel">
          <h2 className="inv__heading">Select Application Category</h2>
          <div className="grant__cats">
            {CATEGORIES.map((c) => (
              <div key={c.id} className="grant__cat">
                <span className="grant__cat-icon">{c.icon}</span>
                <div className="grant__cat-body">
                  <strong>{c.name}</strong>
                  <small>{c.desc}</small>
                  <button type="button" className="grant__start" onClick={() => openForm(c.id)}>
                    Start Application {I.arrow}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {view === 'individual' && (
        <div className="panel">
          <form className="loan__form" onSubmit={submitIndividual}>
            <div className="grant__readonly">
              <div>
                <small>Applicant Name</small>
                <strong>{applicantName}</strong>
              </div>
              <div>
                <small>Email Address</small>
                <strong>{applicantEmail || '—'}</strong>
              </div>
            </div>

            <div className="dc__field">
              <label>Requested Funding Amount</label>
              <div className="dc__amount">
                <span>$</span>
                <input type="number" min="1" step="1" value={indAmount} onChange={(e) => setIndAmount(e.target.value)} placeholder="0.00" required />
              </div>
            </div>

            <div className="dc__field">
              <label>Select Funding Types</label>
              <div className="grant__checks">
                {FUNDING_TYPES.map((t) => (
                  <label key={t} className={`grant__check${indTypes.includes(t) ? ' is-on' : ''}`}>
                    <input type="checkbox" checked={indTypes.includes(t)} onChange={() => toggleType(t)} />
                    <span>{t}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="dc__field">
              <label>Funding Details &amp; Purpose</label>
              <textarea rows={4} value={indPurpose} onChange={(e) => setIndPurpose(e.target.value)} placeholder="Describe the purpose of this grant application..." required />
            </div>

            {error && <div className="alert alert--error">{error}</div>}
            <button type="submit" className="btn btn--primary btn--block btn--lg" disabled={busy}>
              {busy ? 'Submitting…' : 'Submit Grant Application →'}
            </button>
          </form>
        </div>
      )}

      {view === 'corporate' && (
        <div className="panel">
          <form className="loan__form" onSubmit={submitCorporate}>
            <div className="dc__grid">
              <div className="dc__field">
                <label>Legal Name</label>
                <input type="text" value={coLegal} onChange={(e) => setCoLegal(e.target.value)} placeholder="Organization Legal Name" required />
              </div>
              <div className="dc__field">
                <label>Tax ID / EIN</label>
                <input type="text" value={coTaxId} onChange={(e) => setCoTaxId(e.target.value)} placeholder="XX-XXXXXXX" />
              </div>
            </div>
            <div className="dc__grid">
              <div className="dc__field">
                <label>Organization Type</label>
                <select value={coOrgType} onChange={(e) => setCoOrgType(e.target.value)} required>
                  <option value="">Select Organization Type</option>
                  {ORG_TYPES.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
              <div className="dc__field">
                <label>Requested Funding Amount</label>
                <div className="dc__amount">
                  <span>$</span>
                  <input type="number" min="1" step="1" value={coAmount} onChange={(e) => setCoAmount(e.target.value)} placeholder="0.00" required />
                </div>
              </div>
            </div>
            <div className="dc__field">
              <label>Project Proposal &amp; Details</label>
              <textarea rows={4} value={coProposal} onChange={(e) => setCoProposal(e.target.value)} placeholder="Describe project objectives and resource allocation..." required />
            </div>

            {error && <div className="alert alert--error">{error}</div>}
            <button type="submit" className="btn btn--primary btn--block btn--lg" disabled={busy}>
              {busy ? 'Submitting…' : 'Submit Corporate Application →'}
            </button>
          </form>
        </div>
      )}

      {view === 'applications' && (
        <div className="panel">
          <div className="txlist__head">
            <h2>My Grant Applications</h2>
            <span className="muted">{apps.length} Total Records</span>
          </div>
          {loading ? (
            <p className="muted" style={{ padding: '14px 0' }}>Loading…</p>
          ) : apps.length === 0 ? (
            <div className="inv__empty">
              <span className="inv__empty-icon">{I.ribbon}</span>
              <p>No grant applications yet.</p>
            </div>
          ) : (
            <div className="txtable-wrap">
              <table className="txtable">
                <thead><tr><th>Date</th><th>Ref</th><th>Category</th><th>Applicant</th><th className="right">Amount</th><th>Status</th></tr></thead>
                <tbody>
                  {apps.map((a) => (
                    <tr key={a.id}>
                      <td data-label="Date">{formatDate(a.created_at)}</td>
                      <td data-label="Ref">{a.ref}</td>
                      <td data-label="Category">{a.category}</td>
                      <td data-label="Applicant">{a.applicant}</td>
                      <td data-label="Amount" className="right">{formatCurrency(a.amount)}</td>
                      <td data-label="Status">
                        <span className={`admin__badge ${a.status === 'Approved' ? 'is-ok' : a.status === 'Declined' ? 'is-no' : 'is-pending'}`}>
                          {a.status === 'Pending' ? 'Pending Review' : a.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
