import { supabase } from './supabase'

export async function isAdmin() {
  const { data, error } = await supabase.rpc('is_admin')
  if (error) throw new Error(error.message)
  return Boolean(data)
}

export async function listCardApps() {
  const { data, error } = await supabase.rpc('admin_list_card_apps')
  if (error) throw new Error(error.message)
  return data || []
}

export async function listLoanApps() {
  const { data, error } = await supabase.rpc('admin_list_loans')
  if (error) throw new Error(error.message)
  return data || []
}

export async function listGrantApps() {
  const { data, error } = await supabase.rpc('admin_list_grants')
  if (error) throw new Error(error.message)
  return data || []
}

export async function setCardAppStatus(id, status) {
  const { error } = await supabase.rpc('admin_set_card_app_status', { p_id: id, p_status: status })
  if (error) throw new Error(error.message)
  return true
}

export async function setLoanStatus(id, status) {
  const { error } = await supabase.rpc('admin_set_loan_status', { p_id: id, p_status: status })
  if (error) throw new Error(error.message)
  return true
}

export async function setGrantStatus(id, status) {
  const { error } = await supabase.rpc('admin_set_grant_status', { p_id: id, p_status: status })
  if (error) throw new Error(error.message)
  return true
}
