// c:\Users\anush\Documents\trae_projects\HeatSenseAI Demo\heatwave-app\src\components\location\LocationPermission.jsx
import { useEffect, useState } from 'react'
import { MapPin } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { useNavigate } from 'react-router-dom'
import { getUserSettings, updateUserSettings, updateUserProfile, getUserProfile } from '../../services/databaseService.js'

export default function LocationPermission() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const devMode = !import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY

  useEffect(() => {
    if (!user) {
      window.location.assign('/login')
      return
    }
    getUserSettings(user.id).catch(() => {})
    getUserProfile(user.id).then(({ data }) => { if (!data) navigate('/profile', { replace: true }) }).catch(() => {})
  }, [user, navigate])

  const reverseGeocodeCity = async (lat, lon) => {
    const key = import.meta.env.VITE_OPENWEATHER_API_KEY
    if (key) {
      try {
        const res = await fetch(`https://api.openweathermap.org/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${key}`)
        const data = await res.json()
        if (res.ok && Array.isArray(data) && data.length > 0) return data[0].name || 'Unknown'
        if (data && data.message) throw new Error(data.message)
      } catch {}
    }
    const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10&addressdetails=1`, { headers: { Accept: 'application/json' } })
    const j = await r.json()
    const a = j.address || {}
    return a.city || a.town || a.village || a.state || 'Unknown'
  }

  const onAllow = async () => {
    setError('')
    setLoading(true)
    try {
      const pos = await new Promise((resolve, reject) => {
        if (!navigator.geolocation) reject(new Error('Geolocation not available'))
        else navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 10000 })
      })
      const { latitude, longitude } = pos.coords
      const city = await reverseGeocodeCity(latitude, longitude)
      await updateUserProfile(user.id, { city })
      const payload = devMode ? { location_permission: true, lat: latitude, lon: longitude } : { location_permission: true }
      await updateUserSettings(user.id, payload)
      navigate('/dashboard')
    } catch {
      setError('Location permission denied or unavailable')
    } finally {
      setLoading(false)
    }
  }

  const onSkip = async () => {
    setMessage('You can enable location later in Settings')
    await updateUserSettings(user.id, { location_permission: false })
    navigate('/dashboard')
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-red-100 via-orange-100 to-red-200 flex items-center justify-center px-6">
      <div className="rounded-3xl p-8 bg-white border shadow-lg max-w-xl w-full text-center">
        <div className="flex items-center justify-center">
          <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center">
            <MapPin className="h-10 w-10 text-primary animate-pulse" />
          </div>
        </div>
        <div className="mt-4 text-3xl font-bold">Enable Location Access</div>
        <div className="mt-2 text-sm text-neutral-700">We need your location to provide accurate heat risk predictions for your area</div>
        <div className="mt-6 text-left space-y-2">
          <div className="flex items-center gap-2"><span>✓</span><span>Real-time weather updates for your exact location</span></div>
          <div className="flex items-center gap-2"><span>✓</span><span>More accurate heat risk calculations</span></div>
          <div className="flex items-center gap-2"><span>✓</span><span>Location-specific health advisories</span></div>
          <div className="flex items-center gap-2"><span>✓</span><span>Automatic city detection</span></div>
        </div>
        {error && <div className="mt-4 text-primary text-sm">{error}</div>}
        {message && <div className="mt-2 text-secondary text-sm">{message}</div>}
        <div className="mt-6">
          <button onClick={onAllow} disabled={loading} className="btn-primary px-6 py-3 rounded-2xl min-h-[44px] w-full">
            {loading ? 'Requesting permission...' : 'Allow Location Access'}
          </button>
          <button onClick={onSkip} className="mt-3 text-sm text-neutral-700 hover:underline">Skip for Now</button>
        </div>
      </div>
    </div>
  )
}