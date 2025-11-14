import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../../context/AuthContext.jsx'
import { getUserProfile, getUserSettings, updateUserSettings, deleteUserAccount } from '../../services/databaseService.js'
import { Mail, User, Lock, ChevronRight, Moon, Globe, MapPin, Bell, ShieldAlert, CalendarDays, HeartPulse, HelpCircle, Phone, BookOpen, FileText, Scroll, LogOut } from 'lucide-react'
import { supabase } from '../../config/supabase.js'

export default function Settings() {
  const { user, logout } = useAuth()
  const [profile, setProfile] = useState(null)
  const [settings, setSettings] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [changingPassword, setChangingPassword] = useState(false)
  const [newPassword, setNewPassword] = useState('')
  const [saving, setSaving] = useState(false)
  const [active, setActive] = useState('account')

  const darkMode = useMemo(() => !!settings?.dark_mode, [settings])
  const push = useMemo(() => !!settings?.push_notifications, [settings])
  const highRisk = useMemo(() => !!settings?.high_risk_alerts, [settings])
  const daily = useMemo(() => !!settings?.daily_forecast, [settings])
  const tips = useMemo(() => !!settings?.health_tips, [settings])

  useEffect(() => {
    if (!user) {
      window.location.assign('/login')
      return
    }
    let mounted = true
    Promise.all([getUserProfile(user.id), getUserSettings(user.id)])
      .then(([p, s]) => {
        if (!mounted) return
        setProfile(p.data || null)
        setSettings(s.data || {})
        setLoading(false)
        const theme = (s.data && s.data.dark_mode) ? 'dark' : (localStorage.getItem('theme') || 'light')
        const root = document.documentElement
        if (theme === 'dark') root.classList.add('dark')
        else root.classList.remove('dark')
      })
      .catch(() => {
        if (!mounted) return
        setError('Failed to load settings')
        setLoading(false)
      })
    return () => { mounted = false }
  }, [user])

  useEffect(() => {
    if (!user) return
    const channel = supabase.channel('user_settings_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'user_settings', filter: `id=eq.${user.id}` }, payload => {
        if (payload?.new) setSettings(payload.new)
      })
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [user])

  const setTheme = async enabled => {
    setSaving(true)
    const theme = enabled ? 'dark' : 'light'
    localStorage.setItem('theme', theme)
    const root = document.documentElement
    if (enabled) root.classList.add('dark')
    else root.classList.remove('dark')
    const { data } = await updateUserSettings(user.id, { dark_mode: enabled })
    setSettings(data)
    setSaving(false)
  }

  const saveSetting = async (key, value) => {
    setSaving(true)
    const { data } = await updateUserSettings(user.id, { [key]: value })
    setSettings(data)
    setSaving(false)
  }

  const onLogout = async () => {
    await logout()
    window.location.assign('/login')
  }

  const onDeleteAccount = async () => {
    const ok = window.confirm('Delete your account and all data?')
    if (!ok) return
    setSaving(true)
    await deleteUserAccount(user.id)
    await logout()
    setSaving(false)
    window.location.assign('/')
  }

  const onChangePassword = async () => {
    if (!newPassword || newPassword.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }
    setError('')
    setSaving(true)
    const { error: err } = await supabase.auth.updateUser({ password: newPassword })
    setSaving(false)
    if (err) {
      setError(err.message || 'Failed to change password')
    } else {
      setChangingPassword(false)
      setNewPassword('')
    }
  }

  if (loading) return <div className="px-4 py-8"><div className="card rounded-3xl p-6"><div className="animate-pulse h-6 bg-neutral-200 rounded w-48" /><div className="mt-4 animate-pulse h-32 bg-neutral-200 rounded" /></div></div>

  return (
    <div className="grid grid-cols-12 gap-10">
      <aside className="col-span-3">
        <div className="sticky top-[90px] space-y-4">
          <div className="rounded-2xl p-4 bg-white border shadow-sm">
            <div className="text-xl font-semibold">Settings</div>
          </div>
          <nav className="rounded-2xl p-2 bg-white border shadow-sm">
            <button className={`w-full flex items-center gap-3 rounded-xl px-3 py-3 ${active==='account'?'bg-neutral-100':'hover:bg-neutral-50'}`} onClick={() => setActive('account')}><User className="h-5 w-5" /><span>Account</span></button>
            <button className={`w-full flex items-center gap-3 rounded-xl px-3 py-3 ${active==='preferences'?'bg-neutral-100':'hover:bg-neutral-50'}`} onClick={() => setActive('preferences')}><Moon className="h-5 w-5" /><span>Preferences</span></button>
            <button className={`w-full flex items-center gap-3 rounded-xl px-3 py-3 ${active==='notifications'?'bg-neutral-100':'hover:bg-neutral-50'}`} onClick={() => setActive('notifications')}><Bell className="h-5 w-5" /><span>Notifications</span></button>
            <button className={`w-full flex items-center gap-3 rounded-xl px-3 py-3 ${active==='help'?'bg-neutral-100':'hover:bg-neutral-50'}`} onClick={() => setActive('help')}><HelpCircle className="h-5 w-5" /><span>Help & Support</span></button>
          </nav>
        </div>
      </aside>

      <section className="col-span-9 space-y-8">
        {active === 'account' && (
          <div className="space-y-6">
            <div className="rounded-3xl p-6 bg-white border shadow-sm">
              <div className="text-xl font-semibold">Account</div>
              <div className="mt-4 space-y-4">
                <a href="/profile" className="rounded-2xl p-6 border bg-white hover:bg-neutral-50 flex items-center justify-between min-h-[80px]">
                  <div className="flex items-center gap-3"><User className="h-5 w-5" /><div><div className="font-medium">Edit Profile</div><div className="text-sm text-neutral-600">Update your personal information</div></div></div>
                  <ChevronRight className="h-5 w-5" />
                </a>
                <div className="rounded-2xl p-6 border bg-white flex items-center justify-between min-h-[80px]">
                  <div className="flex items-center gap-3"><Lock className="h-5 w-5" /><div><div className="font-medium">Change Password</div><div className="text-sm text-neutral-600">Update your account password</div></div></div>
                  <button className="rounded-xl px-3 py-2 border" onClick={() => setChangingPassword(true)}>Change</button>
                </div>
                {changingPassword && (
                  <div className="mt-3 flex items-center gap-2">
                    <input className="border rounded-2xl px-3 py-2 flex-1" type="password" placeholder="New password" value={newPassword} onChange={e => setNewPassword(e.target.value)} />
                    <button className="btn-primary rounded-2xl px-4 py-2" onClick={onChangePassword} disabled={saving}>Save</button>
                    <button className="rounded-2xl px-4 py-2 border" onClick={() => setChangingPassword(false)} disabled={saving}>Cancel</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {active === 'preferences' && (
          <div className="space-y-6">
            <div className="rounded-3xl p-6 bg-white border shadow-sm">
              <div className="text-xl font-semibold">Preferences</div>
              <div className="mt-4 space-y-2">
                <div className="grid grid-cols-2 items-center rounded-2xl p-4 border bg-white min-h-[80px]">
                  <div className="flex items-center gap-3"><Moon className="h-5 w-5" /><div><div className="font-medium">Dark Mode</div><div className="text-sm text-neutral-600">Enable dark theme</div></div></div>
                  <div className="flex justify-end"><input type="checkbox" checked={darkMode} onChange={e => setTheme(e.target.checked)} aria-label="Toggle dark mode" /></div>
                </div>
                <div className="grid grid-cols-2 items-center rounded-2xl p-4 border bg-white min-h-[80px]">
                  <div className="flex items-center gap-3"><Globe className="h-5 w-5" /><div><div className="font-medium">Language</div><div className="text-sm text-neutral-600">English (Default)</div></div></div>
                  <div className="flex justify-end"><select className="border rounded-2xl px-3 py-2"><option>🇬🇧 English</option><option>🇮🇳 Hindi</option></select></div>
                </div>
                <div className="grid grid-cols-2 items-center rounded-2xl p-4 border bg-white min-h-[80px]">
                  <div className="flex items-center gap-3"><MapPin className="h-5 w-5" /><div><div className="font-medium">Location</div><div className="text-sm text-neutral-600">{profile?.city || 'Unknown'}</div></div></div>
                  <div className="flex justify-end"><button className="rounded-xl px-3 py-2 border">Change</button></div>
                </div>
              </div>
            </div>
          </div>
        )}

        {active === 'notifications' && (
          <div className="space-y-6">
            <div className="rounded-3xl p-6 bg-white border shadow-sm">
              <div className="text-xl font-semibold">Notifications</div>
              <div className="mt-4 space-y-2">
                <div className="grid grid-cols-2 items-center rounded-2xl p-4 border bg-white min-h-[80px]">
                  <div className="flex items-center gap-3"><Bell className="h-5 w-5" /><div><div className="font-medium">Push Notifications</div><div className="text-sm text-neutral-600">Receive important updates</div></div></div>
                  <div className="flex justify-end"><input type="checkbox" checked={push} onChange={e => saveSetting('push_notifications', e.target.checked)} aria-label="Toggle push notifications" /></div>
                </div>
                <div className="grid grid-cols-2 items-center rounded-2xl p-4 border bg-white min-h-[80px]">
                  <div className="flex items-center gap-3"><ShieldAlert className="h-5 w-5" /><div><div className="font-medium">High Risk Alerts</div><div className="text-sm text-neutral-600">Notify when risk is high</div></div></div>
                  <div className="flex justify-end"><input type="checkbox" checked={highRisk} onChange={e => saveSetting('high_risk_alerts', e.target.checked)} aria-label="Toggle high risk alerts" /></div>
                </div>
                <div className="grid grid-cols-2 items-center rounded-2xl p-4 border bg-white min-h-[80px]">
                  <div className="flex items-center gap-3"><CalendarDays className="h-5 w-5" /><div><div className="font-medium">Daily Forecast</div><div className="text-sm text-neutral-600">Morning forecast digest</div></div></div>
                  <div className="flex justify-end"><input type="checkbox" checked={daily} onChange={e => saveSetting('daily_forecast', e.target.checked)} aria-label="Toggle daily forecast" /></div>
                </div>
                <div className="grid grid-cols-2 items-center rounded-2xl p-4 border bg-white min-h-[80px]">
                  <div className="flex items-center gap-3"><HeartPulse className="h-5 w-5" /><div><div className="font-medium">Health Tips</div><div className="text-sm text-neutral-600">Periodic tips based on your profile</div></div></div>
                  <div className="flex justify-end"><input type="checkbox" checked={tips} onChange={e => saveSetting('health_tips', e.target.checked)} aria-label="Toggle health tips" /></div>
                </div>
              </div>
            </div>
          </div>
        )}

        {active === 'help' && (
          <div className="space-y-6">
            <div className="rounded-3xl p-6 bg-white border shadow-sm">
              <div className="text-xl font-semibold">Help & Support</div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <a href="#faq" className="flex items-center justify-between rounded-2xl p-4 border bg-white hover:bg-neutral-50 min-h-[80px]"><div className="flex items-center gap-3"><HelpCircle className="h-5 w-5" /><span>FAQs</span></div><ChevronRight className="h-5 w-5" /></a>
                <a href="mailto:support@heatsense.ai" className="flex items-center justify-between rounded-2xl p-4 border bg-white hover:bg-neutral-50 min-h-[80px]"><div className="flex items-center gap-3"><Phone className="h-5 w-5" /><span>Contact Support</span></div><ChevronRight className="h-5 w-5" /></a>
                <a href="#tutorial" className="flex items-center justify-between rounded-2xl p-4 border bg-white hover:bg-neutral-50 min-h-[80px]"><div className="flex items-center gap-3"><BookOpen className="h-5 w-5" /><span>Tutorial</span></div><ChevronRight className="h-5 w-5" /></a>
                <a href="#privacy" className="flex items-center justify-between rounded-2xl p-4 border bg-white hover:bg-neutral-50 min-h-[80px]"><div className="flex items-center gap-3"><FileText className="h-5 w-5" /><span>Privacy Policy</span></div><ChevronRight className="h-5 w-5" /></a>
                <a href="#terms" className="flex items-center justify-between rounded-2xl p-4 border bg-white hover:bg-neutral-50 min-h-[80px]"><div className="flex items-center gap-3"><Scroll className="h-5 w-5" /><span>Terms of Service</span></div><ChevronRight className="h-5 w-5" /></a>
              </div>

              <div className="mt-6 rounded-2xl p-6 border bg-white">
                <div className="text-lg font-semibold mb-3">Contact Us</div>
                <form className="grid grid-cols-2 gap-4">
                  <input className="border rounded-2xl px-3 py-2" placeholder="Your name" />
                  <input className="border rounded-2xl px-3 py-2" placeholder="Email" type="email" />
                  <textarea className="col-span-2 border rounded-2xl px-3 py-2" rows="4" placeholder="Message" />
                  <div className="col-span-2 flex justify-end"><button className="btn-primary rounded-2xl px-4 py-3">Send</button></div>
                </form>
              </div>
            </div>
          </div>
        )}

        <div className="rounded-3xl p-6 border bg-white">
          <div className="flex items-center justify-between">
            <div className="text-sm text-neutral-600">About App • Version 1.0.0</div>
            <button className="flex items-center gap-2 text-primary" onClick={onDeleteAccount} disabled={saving}>Delete Account</button>
          </div>
          {error && <div className="mt-2 text-primary text-sm">{error}</div>}
          <button className="mt-4 w-full btn-primary rounded-2xl px-4 py-3 flex items-center justify-center gap-2" onClick={onLogout} disabled={saving}>
            <LogOut className="h-5 w-5" />
            <span>Log Out</span>
          </button>
        </div>
      </section>
    </div>
  )
}