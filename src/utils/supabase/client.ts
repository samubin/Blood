import { createBrowserClient } from '@supabase/ssr'
import { supabaseKey, supabaseURL } from './config'

export function createClient() {
  if (!supabaseURL || !supabaseKey) throw new Error('Supabase is not configured')
  return createBrowserClient(supabaseURL, supabaseKey)
}
