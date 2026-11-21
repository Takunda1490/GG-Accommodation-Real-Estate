import { createClient } from '@supabase/supabase-js'

// Read Supabase URL and anon key from Vite environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Create and export a single Supabase client instance used throughout the app
export const supabase = createClient(supabaseUrl, supabaseAnonKey)
