import { supabase } from '../config/supabase.js'
const devMode = !import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY

export async function getUserProfile(userId) {
  if (devMode) {
    const raw = localStorage.getItem(`dev_profile_${userId}`)
    const data = raw ? JSON.parse(raw) : null
    return { data, error: null }
  }
  try {
    const { data, error } = await supabase
      .from('users_profile')
      .select('*')
      .eq('id', userId)
      .maybeSingle()
    if (error) return { data: null, error }
    return { data: data || null, error: null }
  } catch (error) {
    return { data: null, error }
  }
}

export async function createUserProfile(userId, profileData) {
  const payload = {
    id: userId,
    name: profileData?.name ?? null,
    age: profileData?.age ?? null,
    gender: profileData?.gender ?? null,
    city: profileData?.city ?? null,
    occupation: profileData?.occupation ?? null,
    health_conditions: profileData?.health_conditions ?? []
  }
  if (devMode) {
    localStorage.setItem(`dev_profile_${userId}`, JSON.stringify(payload))
    return { data: payload, error: null }
  }
  try {
    const { data, error } = await supabase
      .from('users_profile')
      .insert([payload])
      .select('*')
      .single()
    if (error) return { data: null, error }
    return { data, error: null }
  } catch (error) {
    return { data: null, error }
  }
}

export async function updateUserProfile(userId, updates) {
  const payload = { ...updates, updated_at: new Date().toISOString() }
  if (devMode) {
    const raw = localStorage.getItem(`dev_profile_${userId}`)
    const current = raw ? JSON.parse(raw) : { id: userId }
    const next = { ...current, ...payload }
    localStorage.setItem(`dev_profile_${userId}`, JSON.stringify(next))
    return { data: next, error: null }
  }
  try {
    const { data, error } = await supabase
      .from('users_profile')
      .update(payload)
      .eq('id', userId)
      .select('*')
      .single()
    if (error) return { data: null, error }
    return { data, error: null }
  } catch (error) {
    return { data: null, error }
  }
}

export async function getUserSettings(userId) {
  if (devMode) {
    const raw = localStorage.getItem(`dev_settings_${userId}`)
    const data = raw ? JSON.parse(raw) : { id: userId }
    if (!raw) localStorage.setItem(`dev_settings_${userId}`, JSON.stringify(data))
    return { data, error: null }
  }
  try {
    const { data, error } = await supabase
      .from('user_settings')
      .select('*')
      .eq('id', userId)
      .maybeSingle()
    if (error) return { data: null, error }
    if (data) return { data, error: null }
    const { data: created, error: insertError } = await supabase
      .from('user_settings')
      .insert([{ id: userId }])
      .select('*')
      .single()
    if (insertError) return { data: null, error: insertError }
    return { data: created, error: null }
  } catch (error) {
    return { data: null, error }
  }
}

export async function updateUserSettings(userId, settings) {
  const payload = { ...settings, updated_at: new Date().toISOString() }
  if (devMode) {
    const raw = localStorage.getItem(`dev_settings_${userId}`)
    const current = raw ? JSON.parse(raw) : { id: userId }
    const next = { ...current, ...payload }
    localStorage.setItem(`dev_settings_${userId}`, JSON.stringify(next))
    return { data: next, error: null }
  }
  try {
    const { data, error } = await supabase
      .from('user_settings')
      .update(payload)
      .eq('id', userId)
      .select('*')
      .single()
    if (error) return { data: null, error }
    return { data, error: null }
  } catch (error) {
    return { data: null, error }
  }
}

export async function deleteUserAccount(userId) {
  if (devMode) {
    localStorage.removeItem(`dev_settings_${userId}`)
    localStorage.removeItem(`dev_profile_${userId}`)
    return { data: { settingsDeleted: true, profileDeleted: true }, error: null }
  }
  try {
    const { error: settingsError } = await supabase
      .from('user_settings')
      .delete()
      .eq('id', userId)
    const { error: profileError } = await supabase
      .from('users_profile')
      .delete()
      .eq('id', userId)
    if (settingsError || profileError) {
      return { data: null, error: settingsError || profileError }
    }
    return { data: { settingsDeleted: true, profileDeleted: true }, error: null }
  } catch (error) {
    return { data: null, error }
  }
}