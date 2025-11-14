import { useEffect, useMemo, useState } from 'react'
import { AlertTriangle, CheckCircle, Sun, Droplets, Wind, FileDown, Share2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { getUserProfile } from '../../services/databaseService.js'
import { getAdvisories, getHealthTips, getEmergencyContacts } from '../../services/advisoryService.js'
import { fetchCurrentWeather } from '../../services/weatherService.js'
import { calculateRisk } from '../../services/riskCalculator.js'
import { formatTemp } from '../../utils/helpers.js'
import { Link } from 'react-router-dom'

export default function AdvisoryDetails({ level, occupation, healthConditions }) {
  const { user } = useAuth()
  const [profile, setProfile] = useState(null)
  const [weather, setWeather] = useState(null)
  const [weatherLoading, setWeatherLoading] = useState(false)

  useEffect(() => {
    let mounted = true
    if (!occupation || !healthConditions) {
      if (!user) return
      getUserProfile(user.id).then(({ data }) => {
        if (!mounted) return
        setProfile(data)
      })
    }
    return () => {
      mounted = false
    }
  }, [user, occupation, healthConditions])

  const occ = useMemo(() => occupation || profile?.occupation || '', [occupation, profile])
  const conds = useMemo(() => healthConditions || profile?.health_conditions || [], [healthConditions, profile])
  const city = useMemo(() => profile?.city || 'Delhi', [profile])

  useEffect(() => {
    if (!city) return
    setWeatherLoading(true)
    fetchCurrentWeather(city)
      .then(({ data }) => setWeather(data))
      .catch(() => setWeather(null))
      .finally(() => setWeatherLoading(false))
  }, [city])

  const risk = useMemo(() => {
    if (!profile || !weather) return null
    return calculateRisk(
      { age: profile.age, occupation: occ || '', conditions: conds || [] },
      { feels_like: weather?.feels_like, humidity: weather?.humidity }
    )
  }, [profile, weather, occ, conds])

  const lvl = useMemo(() => level || risk?.level || 'Medium', [level, risk])
  const adv = getAdvisories(lvl)
  const tips = getHealthTips(occ, conds)

  const isHigh = String(lvl).toLowerCase() === 'high'
  const isCritical = String(lvl).toLowerCase() === 'critical'
  const bannerClass = isCritical ? 'bg-primary/10 border-primary' : isHigh ? 'bg-secondary/10 border-secondary' : ''

  const hydrate = adv.hydration || ['Drink water regularly', 'Use ORS for electrolyte balance', 'Avoid sugary drinks', 'Carry a water bottle']
  const activity = (adv.activity || []).concat(adv.timing || [])
  const activityList = activity.length ? activity : ['Plan outdoor work in cooler hours', 'Take frequent breaks', 'Avoid peak sun 11 AM - 4 PM', 'Prefer shade and ventilation']
  const clothing = (adv.clothing || []).concat(adv.protection || [])
  const clothingList = clothing.length ? clothing : ['Wear light-colored clothes', 'Use breathable fabrics', 'Wear a hat or cap', 'Apply sunscreen']
  const warnings = adv.warning || ['Dizziness', 'Nausea', 'Rapid heartbeat', 'Confusion']
  const contacts = getEmergencyContacts()

  const onDownload = () => window.print()
  const onShare = () => {
    if (navigator.share) navigator.share({ title: 'HeatSense Advisory', url: window.location.href })
    else alert('Link copied: ' + window.location.href)
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl p-6 bg-white border shadow-sm flex items-center justify-between">
        <div>
          <div className="text-sm text-neutral-600"><Link to="/dashboard" className="hover:underline">Dashboard</Link> <span>›</span> <span>Advisory Details</span></div>
          <div className="text-3xl font-bold">Health Advisories</div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-neutral-600">Current Risk</span>
          <span className="px-3 py-1 rounded-full border" style={{ color: risk?.color || '#f59e0b', borderColor: risk?.color || '#f59e0b' }}>{lvl}</span>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-8">
        <div className="col-span-8 space-y-6">
          {(isHigh || isCritical) && (
            <div className={`rounded-2xl border p-4 bg-white flex items-start gap-3 ${bannerClass}`}>
              <AlertTriangle className="h-6 w-6 text-primary" />
              <div>
                <div className="font-semibold">{isCritical ? 'Critical Warning' : 'High Risk Warning'}</div>
                <div className="text-sm">High heat risk detected for your profile</div>
              </div>
            </div>
          )}

          <div className="rounded-3xl p-8 bg-white border shadow-md hover:shadow-lg transition">
            <div className="flex items-center gap-3">
              <div className="text-3xl">💧</div>
              <div className="heading-xl">Hydration</div>
            </div>
            <ul className="mt-4 grid grid-cols-2 gap-2">
              {hydrate.slice(0, 8).map((t, i) => (
                <li key={i} className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-success" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl p-8 bg-white border shadow-md hover:shadow-lg transition">
            <div className="flex items-center gap-3">
              <div className="text-3xl">⏰</div>
              <div className="heading-xl">Activity Management</div>
            </div>
            <ul className="mt-4 grid grid-cols-2 gap-2">
              {activityList.slice(0, 8).map((t, i) => (
                <li key={i} className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-secondary" />
                  <span>{t}</span>
                </li>
              ))}
              {tips.length > 0 && tips.slice(0, 4).map((t, i) => (
                <li key={`tip-${i}`} className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-secondary" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl p-8 bg-white border shadow-md hover:shadow-lg transition">
            <div className="flex items-center gap-3">
              <div className="text-3xl">👕</div>
              <div className="heading-xl">Clothing</div>
            </div>
            <ul className="mt-4 grid grid-cols-2 gap-2">
              {clothingList.slice(0, 8).map((t, i) => (
                <li key={i} className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-indigo-500" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl p-8 bg-white border shadow-md hover:shadow-lg transition">
            <div className="flex items-center gap-3">
              <div className="text-3xl">🚨</div>
              <div className="heading-xl">Warning Signs</div>
            </div>
            <ul className="mt-4 grid grid-cols-2 gap-2">
              {warnings.slice(0, 8).map((t, i) => (
                <li key={i} className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-primary" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 font-semibold">Seek medical help immediately</div>
          </div>
        </div>

        <div className="col-span-4">
          <div className="sticky top-[90px] space-y-6">
            <div className="rounded-3xl p-8 bg-white border shadow-md">
              <div className="text-lg font-semibold">Current Weather</div>
              <div className="mt-3 flex items-center justify-between">
                <div>
                  <div className="text-4xl font-black">{weatherLoading ? '--' : weather ? formatTemp(weather.temperature) : '--'}</div>
                  <div className="text-sm text-neutral-600">Feels like {weatherLoading ? '--' : weather ? formatTemp(weather.feels_like) : '--'}</div>
                </div>
                <Sun className="h-16 w-16 text-yellow-400" />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div className="flex items-center gap-2"><Droplets className="h-4 w-4" /><span>Humidity {weather?.humidity ?? '--'}%</span></div>
                <div className="flex items-center gap-2"><Wind className="h-4 w-4" /><span>Wind {weather?.wind_speed ?? '--'} m/s</span></div>
              </div>
            </div>

            {risk && (
              <div className="rounded-3xl p-8 bg-white border shadow-md">
                <div className="text-lg font-semibold">Current Risk Level</div>
                <div className="mt-2 flex items-center gap-2">
                  <AlertTriangle className="h-6 w-6" style={{ color: risk.color }} />
                  <div className="text-xl font-bold" style={{ color: risk.color }}>{risk.level}</div>
                </div>
                <div className="mt-4 h-6 rounded-full bg-neutral-200">
                  <div className="h-6 rounded-full" style={{ width: `${risk.score}%`, backgroundColor: risk.color }} />
                </div>
                <div className="mt-2 text-sm">Score: <span className="font-black">{risk.score}</span>/100</div>
              </div>
            )}

            <div className="rounded-3xl p-8 bg-white border shadow-md">
              <div className="text-lg font-semibold">Emergency Contacts</div>
              <div className="mt-3 grid grid-cols-1 gap-3">
                {contacts.map(c => (
                  <a key={c.number} className="rounded-xl px-4 py-3 border bg-white" href={`tel:${c.number}`}>{c.name}: {c.number}</a>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button className="btn-primary px-4 py-3 rounded-2xl min-h-[44px]" onClick={onDownload}><span className="inline-flex items-center gap-2"><FileDown className="h-5 w-5" /> Download PDF</span></button>
              <button className="rounded-2xl px-4 py-3 border min-h-[44px] hover:bg-neutral-50" onClick={onShare}><span className="inline-flex items-center gap-2"><Share2 className="h-5 w-5" /> Share Advisory</span></button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}