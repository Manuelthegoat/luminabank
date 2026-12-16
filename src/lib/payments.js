import { supabase, currentUserId } from './supabase'

export async function submitPaymentProof({ file, amount, gateway, accountId, reference }) {
  if (!file || file.size > 5 * 1024 * 1024) throw new Error('Choose a file smaller than 5 MB.')
  if (!['image/png', 'image/jpeg', 'image/webp', 'application/pdf'].includes(file.type)) {
    throw new Error('Choose a PNG, JPG, WebP, or PDF file.')
  }
  const userId = await currentUserId()
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
  const path = `${userId}/${crypto.randomUUID()}-${safeName}`
  const { error: uploadError } = await supabase.storage.from('payment-proofs').upload(path, file, {
    contentType: file.type,
    upsert: false,
  })
  if (uploadError) throw new Error(uploadError.message)

  const { error: insertError } = await supabase.from('deposit_requests').insert({
    user_id: userId,
    account_id: accountId,
    amount: Number(amount),
    payment_method: gateway,
    reference,
    proof_path: path,
  })
  if (insertError) {
    await supabase.storage.from('payment-proofs').remove([path])
    throw new Error(insertError.message)
  }
  return true
}
