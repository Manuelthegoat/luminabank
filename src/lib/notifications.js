import { supabase } from './supabase'
import { currentUserId } from './supabase'

// Read the current user's notifications (newest first).
export async function listNotifications(limit = 50) {
  const uid = await currentUserId()
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', uid)
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  return data || []
}

// Count of unread notifications.
export async function unreadCount() {
  const uid = await currentUserId()
  const { count, error } = await supabase
    .from('notifications')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', uid)
    .eq('read', false)
  if (error) throw error
  return count || 0
}

export async function markRead(id) {
  const { error } = await supabase.from('notifications').update({ read: true }).eq('id', id)
  if (error) throw error
}

export async function markAllRead() {
  const uid = await currentUserId()
  const { error } = await supabase
    .from('notifications')
    .update({ read: true })
    .eq('user_id', uid)
    .eq('read', false)
  if (error) throw error
}

// For non-money events (grant submitted, loan application, etc.).
export async function pushNotification(title, body) {
  const { error } = await supabase.rpc('push_notification', { p_title: title, p_body: body })
  if (error) throw error
}
