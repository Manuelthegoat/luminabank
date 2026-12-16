import { supabase, currentUserId } from './supabase'

export async function getProfile() {
  const uid = await currentUserId()
  const { data, error } = await supabase.from('profiles').select('*').eq('id', uid).single()
  if (error) throw new Error(error.message)
  return data
}

export async function updateProfile(fields) {
  const uid = await currentUserId()
  const { error } = await supabase.from('profiles').update(fields).eq('id', uid)
  if (error) throw new Error(error.message)
  return true
}

// Upload (or replace) the user's avatar and store its public URL on the profile.
export async function uploadAvatar(file) {
  if (!file.type.startsWith('image/')) throw new Error('Please choose an image file.')
  if (file.size > 3 * 1024 * 1024) throw new Error('Image must be under 3 MB.')
  const uid = await currentUserId()
  const path = `${uid}/avatar`
  const { error: upErr } = await supabase.storage
    .from('avatars')
    .upload(path, file, { upsert: true, contentType: file.type, cacheControl: '3600' })
  if (upErr) throw new Error(upErr.message)
  const { data } = supabase.storage.from('avatars').getPublicUrl(path)
  const url = `${data.publicUrl}?t=${Date.now()}` // cache-bust after replace
  await updateProfile({ avatar_url: url })
  return url
}
