import { useEffect, useMemo, useState } from 'react'
import WeatherCard from './WeatherCard.jsx'
import RiskAssessment from './RiskAssessment.jsx'
import AdvisoryPreview from './AdvisoryPreview.jsx'
import { fetchCurrentWeather } from '../../services/weatherService.js'
import { calculateRisk } from '../../services/riskCalculator.js'
import { getUserProfile } from '../../services/databaseService.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { Bell, Sun, Droplets, Wind, AlertTriangle, Activity, TrendingUp } from 'lucide-react'
import { formatTemp } from '../../utils/helpers.js'
import { useNavigate } from 'react-router-dom'

export default function Dashboard() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [profile, setProfile] = useState(null)
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [weatherLoading, setWeatherLoading] = useState(false)
  const [weatherError, setWeatherError] = useState('')

  const city = useMemo(() => profile?.city || 'Delhi', [profile])
  const name = useMemo(() => profile?.name || 'User', [profile])

  useEffect(() => {
    if (!user) {
      window.location.assign('/login')
      return
    }
    let mounted = true
    setLoading(true)
    getUserProfile(user.id)
      .then(({ data }) => {
        if (!mounted) return
        if (!data) {
          window.location.assign('/profile')
          return
        }
        setProfile(data)
      })
      .catch(() => setError('Failed to load profile'))
      .finally(() => setLoading(false))
    return () => {
      mounted = false
    }
  }, [user])

  const loadWeather = async c => {
    setWeatherLoading(true)
    setWeatherError('')
    try {
      const { data, error: err } = await fetchCurrentWeather(c)
      if (err) {
        setWeather(null)
        setWeatherError('Failed to load weather')
      } else {
        setWeather(data)
      }
    } catch {
      setWeather(null)
      setWeatherError('Network error')
    } finally {
      setWeatherLoading(false)
    }
  }

  useEffect(() => {
    if (!city) return
    loadWeather(city)
    const id = setInterval(() => loadWeather(city), 600000)
    return () => clearInterval(id)
  }, [city])

  const risk = useMemo(() => {
    if (!profile || !weather) return null
    return calculateRisk(
      { age: profile.age, occupation: profile.occupation || '', conditions: profile.health_conditions || [] },
      { feels_like: weather?.feels_like, humidity: weather?.humidity }
    )
  }, [profile, weather])

  const riskClasses = risk?.level === 'Critical'
    ? 'bg-red-50 border-red-500'
    : risk?.level === 'High'
      ? 'bg-orange-50 border-orange-500'
      : risk?.level === 'Medium'
        ? 'bg-yellow-50 border-yellow-500'
        : 'bg-green-50 border-green-500'

  const today = useMemo(() => new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' }), [])
  const nextDays = useMemo(() => Array.from({ length: 3 }, (_, i) => {
    const d = new Date(Date.now() + (i + 1) * 86400000)
    return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' })
  }), [] )

  if (loading) return <div className="px-4 py-8"><div className="card p-6 rounded-3xl" role="status" aria-label="Loading dashboard"><div className="animate-pulse h-6 bg-neutral-200 rounded w-40" /><div className="mt-4 animate-pulse h-32 bg-neutral-200 rounded" /></div></div>

  return (
    <div className="space-y-6">
>

      <div className="grid grid-cols-12 gap-8">
        <div className="col-span-4 space-y-6">
          <div>
            <div className="text-2xl font-bold text-text-heading">Hello, {name}!</div>
            <div className="text-neutral-600">{city} • {today}</div>
          </div>
          <div className="rounded-2xl p-6 bg-white shadow-md hover:shadow-lg transition">
            <div className="flex items-center justify-between">
              <div>
                {weatherLoading ? (
                  <div className="animate-pulse h-12 bg-neutral-200 rounded w-32" />
                ) : (
                  <>
                    <div className="text-[80px] leading-none font-black text-text-heading">{weather ? formatTemp(weather.temperature) : '--'}</div>
                    <div className="mt-1 text-xl text-neutral-700">Feels like {weather ? formatTemp(weather.feels_like) : '--'}</div>
                  </>
                )}
              </div>
              <Sun className="h-24 w-24 text-yellow-400 opacity-80" aria-hidden="true" />
            </div>
            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="flex items-center gap-2">
                <Droplets className="h-5 w-5 text-secondary" aria-hidden="true" />
                <span className="text-sm">Humidity {weatherLoading ? '--' : `${weather?.humidity ?? '--'}%`}</span>
              </div>
              <div className="flex items-center gap-2">
                <Wind className="h-5 w-5 text-success" aria-hidden="true" />
                <span className="text-sm">Wind {weatherLoading ? '--' : `${weather?.wind_speed ?? '--'} m/s`}</span>
              </div>
            </div>
            {weatherError && (
              <div className="mt-4 flex items-center gap-2">
                <div className="text-primary text-sm">{weatherError}</div>
                <button className="rounded-2xl px-3 py-2 border min-h-[44px]" onClick={() => loadWeather(city)}>Retry</button>
              </div>
            )}
          </div>
          <div className="rounded-2xl p-6 bg-white shadow-md hover:shadow-lg">
            <div className="text-lg font-semibold">Quick Stats</div>
            <div className="mt-3 grid grid-cols-2 gap-4 text-sm">
              <div>City: {city}</div>
              <div>Risk: {risk ? risk.level : '--'}</div>
              <div>Feels: {weather ? formatTemp(weather?.feels_like) : '--'}</div>
              <div>Humidity: {weather?.humidity ?? '--'}%</div>
            </div>
          </div>
        </div>
        <div className="col-span-5 space-y-6">
          {risk && (
            <div className={`rounded-3xl border-4 p-8 min-h-[360px] relative shadow-md hover:shadow-lg ${riskClasses}`}>
              <div className="text-sm font-medium text-text-heading">YOUR RISK LEVEL</div>
              <div className="mt-2 flex items-center gap-3">
                <AlertTriangle className="h-8 w-8" style={{ color: risk.color }} />
                <div className="text-[48px] font-bold" style={{ color: risk.color }}>{risk.level} Risk</div>
              </div>
              <AlertTriangle className="h-20 w-20 absolute top-6 right-6 opacity-90" style={{ color: risk.color }} />
              <div className="mt-6">
                <div className="h-6 rounded-full bg-neutral-200">
                  <div className="h-6 rounded-full" style={{ width: `${risk.score}%`, backgroundColor: risk.color }} />
                </div>
                <div className="mt-2 text-sm">Risk Score: <span className="font-black">{risk.score}</span>/100</div>
              </div>
              <button className="mt-6 w-full btn-primary rounded-2xl px-4 py-3 min-h-[44px]" onClick={() => window.location.assign('/advisory')} aria-label="View recommendations">View Recommendations</button>
            </div>
          )}
          <div className="rounded-3xl p-6 bg-white shadow-md hover:shadow-lg">
            <div className="heading-xl">Today's Advisories</div>
            <div className="mt-3 grid grid-cols-3 gap-3">
              {['💧', '☀️', '🛑'].map((emoji, i) => (
                <div key={i} className={`${i===0?'bg-blue-50':i===1?'bg-orange-50':'bg-red-50'} border rounded-2xl p-4 flex items-start gap-3`}>
                  <div className="text-4xl">{emoji}</div>
                  <div className="text-body">{i === 0 ? 'Hydrate frequently' : i === 1 ? 'Avoid peak sun hours' : 'Take shade breaks'}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="col-span-3 space-y-6">
          <div className="card rounded-2xl p-6">
            <div className="heading-xl">Health Tips</div>
            <ul className="mt-3 space-y-2 text-sm">
              <li>Carry water and take breaks</li>
              <li>Avoid direct sun 11AM–4PM</li>
              <li>Wear light breathable clothing</li>
            </ul>
          </div>
          <div id="forecast" className="card rounded-2xl p-6">
            <div className="heading-xl">Forecast (3 days)</div>
            <div className="mt-3 grid grid-cols-3 gap-3 text-center">
              {nextDays.map((d, i) => (
                <div key={i} className="rounded-xl p-3 bg-white border">
                  <div className="text-sm text-neutral-600">{d}</div>
                  <div className="text-lg font-black">{weather ? Math.round(weather.temperature + (i-1)*2) : '--'}°C</div>
                </div>
              ))}
            </div>
          </div>
          <div className="card rounded-2xl p-6">
            <div className="heading-xl">Recent Activity</div>
            <ul className="mt-3 space-y-2 text-sm">
              <li>Logged in</li>
              <li>Updated profile</li>
            </ul>
          </div>
          <div className="rounded-2xl p-6 bg-white border">
            <div className="heading-xl">Emergency</div>
            <div className="mt-3 grid grid-cols-1 gap-3">
              <a className="rounded-xl px-4 py-3 border bg-white" href="tel:112">National Emergency: 112</a>
              <a className="rounded-xl px-4 py-3 border bg-white" href="tel:102">Ambulance: 102</a>
            </div>
          </div>
        </div>
      </div>




    </div>
  )
}