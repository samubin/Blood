export const supabaseURL = process.env.NEXT_PUBLIC_SUPABASE_URL
export const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
export const configured = Boolean(supabaseURL && supabaseKey)
