import { useState } from 'react'
import { Link } from 'react-router-dom'
import { formatCurrency } from '../lib/format'

export default function Calculators() {
  const [amount, setAmount] = useState(250000)
  const [rate, setRate] = useState(6.5)
  const [years, setYears] = useState(30)

  const principal = Number(amount) || 0
  const monthlyRate = Number(rate) / 100 / 12
  const n = Number(years) * 12

  let monthly = 0
  if (principal > 0 && n > 0) {
    monthly =
      monthlyRate === 0
        ? principal / n
        : (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -n))
  }
  const totalPaid = monthly * n
  const totalInterest = totalPaid - principal

  return (
    <div className="mkt">
      <div className="mkt__hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span className="breadcrumb__sep">/</span>
            <span>Popular Links</span>
          </nav>
          <h1>Calculators</h1>
          <p className="mkt__lead">
            Estimate your monthly loan payment. For illustration only — not a loan offer.
          </p>
        </div>
      </div>

      <div className="container mkt__body">
        <div className="calc">
          <div className="calc__form panel">
            <h2>Loan Payment Calculator</h2>
            <label className="calc__field">
              Loan amount
              <input type="number" min="0" step="1000" value={amount} onChange={(e) => setAmount(e.target.value)} />
            </label>
            <label className="calc__field">
              Interest rate (APR %)
              <input type="number" min="0" step="0.1" value={rate} onChange={(e) => setRate(e.target.value)} />
            </label>
            <label className="calc__field">
              Term (years)
              <input type="number" min="1" step="1" value={years} onChange={(e) => setYears(e.target.value)} />
            </label>
          </div>

          <div className="calc__result">
            <div className="calc__headline">
              <span>Estimated monthly payment</span>
              <strong>{formatCurrency(monthly)}</strong>
            </div>
            <div className="calc__rows">
              <div><span>Total of {n || 0} payments</span><b>{formatCurrency(totalPaid)}</b></div>
              <div><span>Total interest</span><b>{formatCurrency(totalInterest)}</b></div>
              <div><span>Principal</span><b>{formatCurrency(principal)}</b></div>
            </div>
          
          </div>
        </div>
      </div>
    </div>
  )
}
