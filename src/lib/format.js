export function formatCurrency(amount, currency = 'USD') {
  const value = Number(amount || 0)
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(value)
}

export function formatDate(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function formatDateTime(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

// Mask all but the last 4 digits of an account number.
export function maskAccount(number) {
  const s = String(number || '')
  if (s.length <= 4) return s
  return '•••• ' + s.slice(-4)
}
