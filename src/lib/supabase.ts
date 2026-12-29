import { createClient } from '@supabase/supabase-js'

const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? ''
const rawKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? ''

function getConfigError(url: string, key: string): string | null {
  if (!url || !key) {
    return 'Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in your .env file.'
  }
  if (url.includes('YOUR_PROJECT_ID') || key.includes('YOUR_SUPABASE_ANON_PUBLIC_KEY')) {
    return 'Replace the placeholder values in .env with your real Supabase Project URL and Publishable/Anon key.'
  }
  if (url.startsWith('sb_secret_') || url.startsWith('sb_publishable_')) {
    return 'VITE_SUPABASE_URL must be your Supabase Project URL (https://<project-ref>.supabase.co), not an API key.'
  }
  if (key.startsWith('sb_secret_')) {
    return 'Security block: never put a Supabase secret key (sb_secret_...) in VITE_SUPABASE_ANON_KEY. Use the publishable/anon key instead.'
  }
  try {
    const parsed = new URL(url)
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return 'VITE_SUPABASE_URL must start with https:// (for example https://xyzcompany.supabase.co).'
    }
  } catch {
    return 'VITE_SUPABASE_URL is not a valid URL. Use https://<project-ref>.supabase.co.'
  }
  return null
}

export const supabaseConfigError = getConfigError(rawUrl, rawKey)
export const isSupabaseConfigured = supabaseConfigError === null

if (supabaseConfigError && (rawUrl || rawKey)) {
  console.warn(`[Supabase config] ${supabaseConfigError}`)
}

export const supabase = isSupabaseConfigured
  ? createClient(rawUrl, rawKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null
