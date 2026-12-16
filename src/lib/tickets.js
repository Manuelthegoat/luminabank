import { supabase, currentUserId } from './supabase'

function makeRef() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let s = ''
  for (let i = 0; i < 8; i += 1) s += chars[Math.floor(Math.random() * chars.length)]
  return `TKT-${s}`
}

export async function listTickets() {
  const { data, error } = await supabase
    .from('support_tickets')
    .select('*, ticket_replies(*)')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data.map((t) => ({
    ...t,
    replies: (t.ticket_replies || []).sort((a, b) => new Date(a.created_at) - new Date(b.created_at)),
  }))
}

export async function createTicket({ subject, message, category = 'General Inquiry', priority = 'Medium' }) {
  const user_id = await currentUserId()
  const { data, error } = await supabase
    .from('support_tickets')
    .insert({ user_id, ref: makeRef(), subject: subject.trim(), message: message.trim(), category, priority })
    .select('*, ticket_replies(*)')
    .single()
  if (error) throw error
  return { ...data, replies: [] }
}

export async function addReply(ticketId, body) {
  const user_id = await currentUserId()
  const { data, error } = await supabase
    .from('ticket_replies')
    .insert({ ticket_id: ticketId, user_id, body: body.trim() })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function setTicketStatus(ticketId, status) {
  const { error } = await supabase.from('support_tickets').update({ status }).eq('id', ticketId)
  if (error) throw error
  return true
}
