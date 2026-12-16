import { createClient } from '@supabase/supabase-js'
import { localClient } from './local'

// Never true in a production build.
export const localMode = import.meta.env.DEV && import.meta.env.MODE === 'offline'

const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const key = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()
export const configured = localMode || Boolean(url && key)
export const supabase = localMode ? localClient : configured ? createClient(url, key) : null
