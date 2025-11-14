import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../config/supabase.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [profileExists, setProfileExists] = useState(false)
  const devAuth = !import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY

  useEffect(() => {
    if (devAuth) {
      const raw = localStorage.getItem('dev_user')
      const u = raw ? JSON.parse(raw) : null
      setUser(u)
      if (u) checkProfileExists(u.id).then(v => setProfileExists(v)).catch(() => setProfileExists(false))
      setLoading(false)
      return
    }
    supabase.auth.getUser().then(({ data }) => {
      setUser(data?.user || null)
      setLoading(false)
    })
    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user || null
      setUser(u)
      if (u) checkProfileExists(u.id).then(v => setProfileExists(v)).catch(() => setProfileExists(false))
    })
    return () => {
      subscription?.unsubscribe()
    }
  }, [])

  const login = async (email, password) => {
    if (devAuth) {
      const u = { id: `dev-${email}`, email }
      setUser(u)
      localStorage.setItem('dev_user', JSON.stringify(u))
      const exists = await checkProfileExists(u.id)
      setProfileExists(exists)
      return { data: { user: u }, error: null }
    }
    return supabase.auth.signInWithPassword({ email, password })
  }

  const signup = async (email, password) => {
    if (devAuth) {
      const u = { id: `dev-${email}`, email }
      // reset any previous dev profile/settings for same email to force onboarding
      try {
        localStorage.removeItem(`dev_profile_${u.id}`)
        localStorage.removeItem(`dev_settings_${u.id}`)
      } catch {}
      setUser(u)
      localStorage.setItem('dev_user', JSON.stringify(u))
      setProfileExists(false)
      return { data: { user: u }, error: null }
    }
    return supabase.auth.signUp({ email, password })
  }

  const logout = async () => {
    try { localStorage.removeItem('last_path') } catch {}
    if (devAuth) {
      const uid = user?.id
      try {
        localStorage.removeItem('dev_user')
        if (uid) {
          localStorage.removeItem(`dev_profile_${uid}`)
          localStorage.removeItem(`dev_settings_${uid}`)
        }
      } catch {}
      setUser(null)
      setProfileExists(false)
      return { error: null }
    }
    return supabase.auth.signOut()
  }

  const loginWithGoogle = async () => {
    if (devAuth) {
      const u = { id: 'dev-google', email: 'google-user@example.com' }
      setUser(u)
      localStorage.setItem('dev_user', JSON.stringify(u))
      const exists = await checkProfileExists(u.id)
      setProfileExists(exists)
      return { data: { user: u }, error: null }
    }
    return supabase.auth.signInWithOAuth({ provider: 'google' })
  }

  const checkProfileExists = async (userId) => {
    if (devAuth) {
      const raw = localStorage.getItem(`dev_profile_${userId}`)
      const exists = !!raw
      setProfileExists(exists)
      return exists
    }
    const { data, error } = await supabase
      .from('users_profile')
      .select('id')
      .eq('id', userId)
      .maybeSingle()
    if (error) {
      setProfileExists(false)
      return false
    }
    const exists = !!data
    setProfileExists(exists)
    return exists
  }

  const value = { user, loading, profileExists, login, signup, logout, loginWithGoogle, checkProfileExists }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}