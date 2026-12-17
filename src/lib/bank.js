import { supabase } from './supabase'

// All balance changes go through SECURITY DEFINER database functions (see
// migration 20261216120007_secure_rpc.sql). The browser can read accounts and
// transactions, but can only MOVE money by calling these audited RPCs, which
// enforce ownership, sufficient funds, and the transaction PIN server-side.

// ---- Accounts ----

function accountCacheCookieName(userId) {
  return `lumina_accounts_${String(userId || '').replace(/[^a-zA-Z0-9_-]/g, '')}`
}

export function getCachedAccounts(user) {
  if (!user?.id || typeof document === 'undefined') return []
  const name = accountCacheCookieName(user.id)
  const entry = document.cookie.split('; ').find((part) => part.startsWith(`${name}=`))
  if (!entry) return []
  try {
    const parsed = JSON.parse(decodeURIComponent(entry.slice(name.length + 1)))
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function clearCachedAccounts(userId) {
  if (!userId || typeof document === 'undefined') return
  document.cookie = `${accountCacheCookieName(userId)}=; Path=/; Max-Age=0; SameSite=Lax`
}

async function storeCachedAccounts(accounts) {
  if (typeof document === 'undefined') return
  try {
    const { data } = await supabase.auth.getSession()
    const userId = data.session?.user?.id
    if (!userId) return
    const name = accountCacheCookieName(userId)
    const secure = window.location.protocol === 'https:' ? '; Secure' : ''
    const value = encodeURIComponent(JSON.stringify(accounts.map((a) => ({
      id: a.id,
      type: a.type,
      name: a.name,
      account_number: `•••• ${String(a.account_number || '').slice(-4)}`,
      balance: Number(a.balance || 0),
    }))))
    document.cookie = `${name}=${value}; Path=/; Max-Age=86400; SameSite=Lax${secure}`
  } catch { /* Account data should still load if the optional display cache is unavailable. */ }
}

export async function getAccounts() {
  const { data, error } = await supabase
    .from('accounts')
    .select('*')
    .order('created_at', { ascending: true })
  if (error) throw error
  await storeCachedAccounts(data)
  return data
}

// Ensure the signed-in user has their three zero-balance accounts. New users
// get them automatically on sign-up (handle_new_user trigger); this covers any
// account created before that trigger existed. Idempotent on the server.
export async function ensureSeedAccounts() {
  const { error } = await supabase.rpc('provision_accounts')
  if (error) throw error
  return getAccounts()
}

async function refreshAccountCache() {
  try { await getAccounts() } catch { /* A completed transaction must not appear to fail due to cache refresh. */ }
}

// Wipe the current user's accounts and transactions, then re-provision fresh
// zero-balance accounts. Scoped to the signed-in user on the server.
export async function resetDemoData() {
  const { error } = await supabase.rpc('reset_my_data')
  if (error) throw error
  const { data } = await supabase.auth.getSession()
  clearCachedAccounts(data.session?.user?.id)
  return true
}

// Outgoing payment that REQUIRES the user's transaction PIN (wires, bill pay).
export async function payOut({ accountId, amount, description, pin }) {
  if (!accountId) throw new Error('Choose an account.')
  const { error } = await supabase.rpc('app_pay', {
    p_account: accountId,
    p_amount: Number(amount),
    p_description: description || 'Payment',
    p_pin: String(pin ?? ''),
  })
  if (error) throw new Error(error.message)
  await refreshAccountCache()
  return true
}

// Internal debit WITHOUT a PIN (card funding, loan repayment, crypto swap).
export async function debitAccount({ accountId, amount, description }) {
  if (!accountId) throw new Error('Choose an account.')
  const { error } = await supabase.rpc('app_debit', {
    p_account: accountId,
    p_amount: Number(amount),
    p_description: description || 'Payment',
  })
  if (error) throw new Error(error.message)
  await refreshAccountCache()
  return true
}

// Credit an account (Fund Account, Deposit Check, card withdrawal, test top-up).
export async function addFunds({ accountId, amount, description }) {
  if (!accountId) throw new Error('Choose an account.')
  const { error } = await supabase.rpc('app_add_funds', {
    p_account: accountId,
    p_amount: Number(amount),
    p_description: description || 'Deposit',
  })
  if (error) throw new Error(error.message)
  await refreshAccountCache()
  return true
}

// ---- Transaction PIN ----

export async function hasTransactionPin() {
  const { data, error } = await supabase.rpc('has_transaction_pin')
  if (error) throw new Error(error.message)
  return Boolean(data)
}

export async function setTransactionPin(pin) {
  if (!/^\d{4}$/.test(String(pin))) throw new Error('PIN must be exactly 4 digits.')
  const { error } = await supabase.rpc('set_transaction_pin', { p_pin: String(pin) })
  if (error) throw new Error(error.message)
  return true
}

// ---- Transactions ----

export async function getTransactions(limit = 50) {
  const { data, error } = await supabase
    .from('transactions')
    .select('*, accounts(name)')
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  return data
}

// ---- Transfers ----
// Moves money between two of the user's own accounts (requires PIN).
export async function transfer({ fromId, toId, amount, memo, pin }) {
  if (!fromId || !toId) throw new Error('Choose both accounts.')
  const { error } = await supabase.rpc('app_transfer', {
    p_from: fromId,
    p_to: toId,
    p_amount: Number(amount),
    p_memo: memo || 'Transfer',
    p_pin: String(pin ?? ''),
  })
  if (error) throw new Error(error.message)
  await refreshAccountCache()
  return true
}

// Look up the holder of an account number so the sender can confirm the payee.
// Returns { accountLabel, holderName } or null if the number is unknown.
export async function lookupAccount(number) {
  const clean = String(number || '').replace(/\s/g, '')
  if (!clean) throw new Error('Enter an account number.')
  const { data, error } = await supabase.rpc('lookup_account', { p_number: clean })
  if (error) throw new Error(error.message)
  const row = Array.isArray(data) ? data[0] : data
  return row ? { accountLabel: row.account_label, holderName: row.holder_name } : null
}

// Send money to ANY Lumina Bank account identified by its account number (PIN).
export async function transferToNumber({ fromId, toNumber, amount, memo, pin }) {
  if (!fromId) throw new Error('Choose a source account.')
  const { error } = await supabase.rpc('app_transfer_to_number', {
    p_from: fromId,
    p_to_number: String(toNumber || '').replace(/\s/g, ''),
    p_amount: Number(amount),
    p_memo: memo || 'Transfer',
    p_pin: String(pin ?? ''),
  })
  if (error) throw new Error(error.message)
  await refreshAccountCache()
  return true
}
