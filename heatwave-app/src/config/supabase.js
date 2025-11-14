import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

function createMockSupabase() {
  const resolved = v => Promise.resolve(v)
  const noop = () => {}
  const auth = {
    getUser: () => resolved({ data: { user: null } }),
    onAuthStateChange: () => ({ data: { unsubscribe: noop } }),
    signInWithPassword: () => resolved({ data: null, error: new Error('Auth unavailable') }),
    signUp: () => resolved({ data: null, error: new Error('Auth unavailable') }),
    signOut: () => resolved({ error: null }),
    signInWithOAuth: () => resolved({ data: null, error: new Error('Auth unavailable') }),
    updateUser: () => resolved({ data: null, error: new Error('Auth unavailable') })
  }
  function table() {
    const api = {
      select: () => api,
      insert: () => api,
      update: () => api,
      delete: () => api,
      eq: () => api,
      maybeSingle: () => resolved({ data: null, error: null }),
      single: () => resolved({ data: null, error: new Error('DB unavailable') })
    }
    return api
  }
  const from = () => table()
  const channel = () => ({ on: () => ({ subscribe: () => ({}) }) })
  const removeChannel = noop
  return { auth, from, channel, removeChannel }
}

export const supabase = (url && key) ? createClient(url, key) : createMockSupabase()