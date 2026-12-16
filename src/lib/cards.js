import { supabase, currentUserId } from './supabase'
import { debitAccount, addFunds } from './bank'

// Return the user's card, creating a default one on first visit.
export async function getCard() {
  const { data, error } = await supabase.from('cards').select('*').limit(1)
  if (error) throw error
  if (data.length > 0) return data[0]

  const user_id = await currentUserId()
  const last4 = String(Math.floor(1000 + Math.random() * 9000))
  const { data: created, error: e2 } = await supabase
    .from('cards')
    .insert({ user_id, last4, exp: '07/29', balance: 0, status: 'ACTIVE' })
    .select()
    .single()
  if (e2) throw e2
  return created
}

export async function getCardTxns(cardId) {
  const { data, error } = await supabase
    .from('card_transactions')
    .select('*')
    .eq('card_id', cardId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function fundCard({ card, accountId, amount }) {
  const value = Number(amount)
  if (!Number.isFinite(value) || value <= 0) throw new Error('Enter a valid amount.')
  const user_id = await currentUserId()
  await debitAccount({ accountId, amount: value, description: `Card funding ····${card.last4}` })
  const { error: e1 } = await supabase
    .from('cards')
    .update({ balance: Number((Number(card.balance) + value).toFixed(2)) })
    .eq('id', card.id)
  if (e1) throw e1
  const { error: e2 } = await supabase
    .from('card_transactions')
    .insert({ card_id: card.id, user_id, type: 'fund', amount: value })
  if (e2) throw e2
  return true
}

export async function withdrawCard({ card, accountId, amount }) {
  const value = Number(amount)
  if (!Number.isFinite(value) || value <= 0) throw new Error('Enter a valid amount.')
  if (value > Number(card.balance)) throw new Error('Amount exceeds card balance.')
  const user_id = await currentUserId()
  const { error: e1 } = await supabase
    .from('cards')
    .update({ balance: Number((Number(card.balance) - value).toFixed(2)) })
    .eq('id', card.id)
  if (e1) throw e1
  await addFunds({ accountId, amount: value, description: `Card withdrawal ····${card.last4}` })
  const { error: e2 } = await supabase
    .from('card_transactions')
    .insert({ card_id: card.id, user_id, type: 'withdraw', amount: value })
  if (e2) throw e2
  return true
}

export async function setCardStatus(cardId, status) {
  const { error } = await supabase.from('cards').update({ status }).eq('id', cardId)
  if (error) throw error
  return true
}

export async function getPendingApplications() {
  const { count, error } = await supabase
    .from('card_applications')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'Pending')
  if (error) throw error
  return count || 0
}

export async function applyForCard(details = {}) {
  const user_id = await currentUserId()
  const { error } = await supabase.from('card_applications').insert({
    user_id,
    tier: details.tier || 'Standard',
    brand: details.brand || 'Visa',
    cardholder: details.cardholder || null,
    fee: Number(details.fee) || 0,
    billing_street: details.billingStreet || null,
    city: details.city || null,
    country: details.country || null,
    postal: details.postal || null,
  })
  if (error) throw error
  return true
}
