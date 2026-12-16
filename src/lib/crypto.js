import { supabase, currentUserId } from './supabase'
import { getAccounts, debitAccount, addFunds } from './bank'

// Internal reference prices (USD per unit). Demo values only.
export const PRICE = { USD: 1, BTC: 43687.6, ETH: 3285.12, USDT: 0.999 }
export const CRYPTO = ['BTC', 'ETH', 'USDT']
export const LABEL = { USD: 'USD ($)', BTC: 'BTC (Bitcoin)', ETH: 'ETH (Ethereum)', USDT: 'USDT (Tether)' }

// Return the user's wallet balances, creating the row on first visit.
export async function getWallet() {
  const { data, error } = await supabase.from('crypto_wallets').select('*').limit(1)
  if (error) throw error
  let row = data[0]
  if (!row) {
    const user_id = await currentUserId()
    const { data: created, error: e2 } = await supabase
      .from('crypto_wallets')
      .insert({ user_id })
      .select()
      .single()
    if (e2) throw e2
    row = created
  }
  return { BTC: Number(row.btc), ETH: Number(row.eth), USDT: Number(row.usdt) }
}

export async function listSwaps(limit = 50) {
  const { data, error } = await supabase
    .from('crypto_swaps')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  return data
}

// Convert between the user's own balances at fixed reference rates.
// Closed-loop only — no external wallet address is involved.
export async function executeSwap({ source, dest, amount, wallet }) {
  const a = Number(amount)
  if (!Number.isFinite(a) || a <= 0) throw new Error('Enter an amount to swap.')
  if (source === dest) throw new Error('Choose two different currencies.')

  const accounts = await getAccounts()
  const checking = accounts.find((acc) => acc.type === 'checking') || accounts[0]
  const balances = { USD: Number(checking?.balance || 0), ...wallet }
  if (a > balances[source] + 1e-9) throw new Error(`Insufficient ${source} balance.`)

  const received = (a * PRICE[source]) / PRICE[dest]
  const user_id = await currentUserId()
  const next = { ...wallet }

  if (source === 'USD') {
    await debitAccount({ accountId: checking.id, amount: a, description: `Swap USD → ${dest}` })
    next[dest] = Number((next[dest] + received).toFixed(8))
  } else if (dest === 'USD') {
    next[source] = Number((next[source] - a).toFixed(8))
    await addFunds({ accountId: checking.id, amount: received, description: `Swap ${source} → USD` })
  } else {
    next[source] = Number((next[source] - a).toFixed(8))
    next[dest] = Number((next[dest] + received).toFixed(8))
  }

  const { error: e1 } = await supabase
    .from('crypto_wallets')
    .update({ btc: next.BTC, eth: next.ETH, usdt: next.USDT, updated_at: new Date().toISOString() })
    .eq('user_id', user_id)
  if (e1) throw e1

  const { error: e2 } = await supabase.from('crypto_swaps').insert({
    user_id,
    from_cur: source,
    to_cur: dest,
    amount_from: a,
    amount_to: received,
  })
  if (e2) throw e2

  return { wallet: next, received }
}
