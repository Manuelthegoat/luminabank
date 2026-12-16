import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Helpful during setup: tells you clearly if the .env file is missing.
export const isSupabaseConfigured = Boolean(url && anonKey)

if (!isSupabaseConfigured) {
  // eslint-disable-next-line no-console
  console.warn(
    '[Lumina Bank] Supabase is not configured. Copy .env.example to .env and add your project URL and anon key.'
  )
}

// Create the client even if not configured so imports don't crash;
// calls will simply fail until real values are provided.
export const supabase = createClient(
  url || 'https://placeholder.supabase.co',
  anonKey || 'placeholder-anon-key'
)

// The signed-in user's id, read from the local session (no network call).
// Required to stamp user_id on inserts so Row Level Security accepts them.
export async function currentUserId() {
  const { data } = await supabase.auth.getSession()
  const id = data.session?.user?.id
  if (!id) throw new Error('You must be signed in.')
  return id
}
