import { supabase, currentUserId } from './supabase'

export async function listGrants() {
  const { data, error } = await supabase
    .from('grant_applications')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function createGrant({
  kind = 'individual', category, applicant, amount, purpose,
  email, fundingTypes, legalName, taxId, orgType,
}) {
  const user_id = await currentUserId()
  const id = Date.now()
  const { data, error } = await supabase
    .from('grant_applications')
    .insert({
      user_id,
      ref: `GR-${String(id).slice(-5)}`,
      kind,
      category,
      applicant: (applicant || '').trim(),
      amount: Number(amount),
      purpose: (purpose || '').trim(),
      email: email || null,
      funding_types: fundingTypes || null,
      legal_name: legalName || null,
      tax_id: taxId || null,
      org_type: orgType || null,
      status: 'Pending',
    })
    .select()
    .single()
  if (error) throw error
  return data
}
