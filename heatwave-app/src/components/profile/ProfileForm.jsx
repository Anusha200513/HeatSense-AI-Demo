import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, MapPin, Briefcase, Heart, ShieldCheck } from 'lucide-react'
import Button from '../shared/Button.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { createUserProfile, getUserSettings } from '../../services/databaseService.js'

const CITIES = ['Delhi', 'Mumbai', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad', 'Pune', 'Ahmedabad']
const OCCUPATIONS = ['Outdoor Worker', 'Delivery', 'Construction', 'Indoor/Office', 'Student', 'Other']
const HEALTH_OPTIONS = [
  { label: 'Heart Disease', value: 'heart' },
  { label: 'Diabetes', value: 'diabetes' },
  { label: 'Respiratory Issues', value: 'respiratory' },
  { label: 'High Blood Pressure', value: 'hypertension' },
  { label: 'None', value: 'none' }
]

export default function ProfileForm() {
  const { user, checkProfileExists } = useAuth()
  const [age, setAge] = useState('')
  const [gender, setGender] = useState('')
  const [city, setCity] = useState('Delhi')
  const [occupation, setOccupation] = useState('Outdoor Worker')
  const [selectedConditions, setSelectedConditions] = useState([])
  const [noneSelected, setNoneSelected] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})

  const name = useMemo(() => localStorage.getItem('signup_name') || '', [])

  useEffect(() => {
    if (!user) window.location.assign('/login')
  }, [user])

  const onToggleCondition = (value, checked) => {
    if (value === 'none') {
      setNoneSelected(checked)
      if (checked) setSelectedConditions([])
      return
    }
    setNoneSelected(false)
    if (checked) setSelectedConditions(prev => Array.from(new Set([...prev, value])))
    else setSelectedConditions(prev => prev.filter(v => v !== value))
  }

  const validate = () => {
    const errs = {}
    if (!age || Number(age) <= 0) errs.age = 'Enter a valid age'
    if (!gender) errs.gender = 'Select gender'
    if (!city) errs.city = 'Select city'
    if (!occupation) errs.occupation = 'Select occupation'
    return errs
  }

  const onSubmit = async e => {
    e.preventDefault()
    setError('')
    const errs = validate()
    if (Object.keys(errs).length) {
      setFieldErrors(errs)
      return
    }
    setFieldErrors({})
    if (!user) return
    setLoading(true)
    try {
      const payload = {
        name: name || null,
        age: Number(age),
        gender,
        city,
        occupation,
        health_conditions: noneSelected ? [] : selectedConditions
      }
      const { data, error: insertError } = await createUserProfile(user.id, payload)
      if (insertError) {
        setError(insertError.message || 'Failed to save')
      } else {
        await getUserSettings(user.id)
        await checkProfileExists(user.id)
        window.location.assign('/location')
      }
    } catch {
      setError('Save failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-app px-8 py-10">
      <div className="max-w-[1400px] mx-auto">
        <div className="mb-6">
          <div className="flex items-center justify-between text-sm">
            <span className="text-neutral-600">Step 1 of 2</span>
            <span className="text-neutral-600">50%</span>
          </div>
          <div className="mt-2 h-2 rounded-full bg-neutral-200 overflow-hidden">
            <div className="h-2 rounded-full bg-secondary transition-all duration-700 ease-out" style={{ width: '50%' }} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-10 items-start">
          <div>
            <div className="card rounded-3xl p-8 max-w-[800px]">
              <div className="heading-2xl">Complete Your Profile</div>
              <div className="text-body mt-1">Personal Information</div>
              <form className="mt-6 space-y-6" onSubmit={onSubmit}>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-neutral-700">Age</label>
                    <input className="mt-1 w-full border rounded-2xl px-3 py-2 bg-white" type="number" min="1" value={age} onChange={e => { setAge(e.target.value); setFieldErrors(prev => ({ ...prev, age: '' })) }} />
                    <div className="mt-1 text-xs text-neutral-500">Used to personalize heat risk</div>
                    {fieldErrors.age && <div className="mt-1 text-sm text-primary">{fieldErrors.age}</div>}
                  </div>
                  <div>
                    <label className="text-sm text-neutral-700">Gender</label>
                    <select className="mt-1 w-full border rounded-2xl px-3 py-2 bg-white" value={gender} onChange={e => { setGender(e.target.value); setFieldErrors(prev => ({ ...prev, gender: '' })) }}>
                      <option value="">Select</option>
                      <option>Male</option>
                      <option>Female</option>
                      <option>Other</option>
                    </select>
                    <div className="mt-1 text-xs text-neutral-500">Helps tailor advisories</div>
                    {fieldErrors.gender && <div className="mt-1 text-sm text-primary">{fieldErrors.gender}</div>}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="flex items-center gap-2 text-sm text-neutral-700"><MapPin className="h-4 w-4" /> <span>City</span></label>
                    <select className="mt-1 w-full border rounded-2xl px-3 py-2 bg-white" value={city} onChange={e => { setCity(e.target.value); setFieldErrors(prev => ({ ...prev, city: '' })) }}>
                      {CITIES.map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <div className="mt-1 text-xs text-neutral-500">Used to fetch local weather</div>
                    {fieldErrors.city && <div className="mt-1 text-sm text-primary">{fieldErrors.city}</div>}
                  </div>
                  <div>
                    <label className="flex items-center gap-2 text-sm text-neutral-700"><Briefcase className="h-4 w-4" /> <span>Occupation Type</span></label>
                    <select className="mt-1 w-full border rounded-2xl px-3 py-2 bg-white" value={occupation} onChange={e => { setOccupation(e.target.value); setFieldErrors(prev => ({ ...prev, occupation: '' })) }}>
                      {OCCUPATIONS.map(o => (
                        <option key={o} value={o}>{o}</option>
                      ))}
                    </select>
                    <div className="mt-1 text-xs text-neutral-500">Helps customize tips</div>
                    {fieldErrors.occupation && <div className="mt-1 text-sm text-primary">{fieldErrors.occupation}</div>}
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-sm text-neutral-700"><Heart className="h-4 w-4 text-primary" /> <span>Health Conditions</span></div>
                  <div className="mt-2 grid grid-cols-2 gap-3">
                    {HEALTH_OPTIONS.map(opt => (
                      <label key={opt.value} className="flex items-center gap-3 text-sm bg-white border rounded-2xl px-3 py-3 cursor-pointer hover:bg-neutral-50 hover:shadow-sm transition-colors">
                        <input
                          className="h-4 w-4 accent-primary"
                          type="checkbox"
                          checked={opt.value === 'none' ? noneSelected : selectedConditions.includes(opt.value)}
                          onChange={e => onToggleCondition(opt.value, e.target.checked)}
                        />
                        <span className="font-medium">{opt.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
                {error && <div className="text-primary text-sm">{error}</div>}
                <Button type="submit" className="w-full btn-primary px-4 py-3 rounded-2xl flex items-center justify-center gap-2 min-h-[44px]" disabled={loading} aria-label="Continue">
                  <span>{loading ? 'Saving...' : 'Continue'}</span>
                  {!loading && <ArrowRight className="h-5 w-5" />}
                </Button>
              </form>
            </div>
          </div>
          <div className="space-y-6">
            <div className="rounded-3xl p-6 bg-white shadow-lg">
              <div className="text-xl font-semibold">Why we need this information</div>
              <div className="mt-2 text-sm text-neutral-700">We use age, occupation, and health conditions to personalize safety tips and calculate your heat risk more accurately.</div>
            </div>
            <div className="rounded-2xl px-4 py-3 bg-green-50 border border-green-200 flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-success" />
              <div className="text-sm">Your data is secure and encrypted</div>
            </div>
            <div className="rounded-3xl p-6 bg-white shadow-lg">
              <div className="text-xl font-semibold">Risk Score Preview</div>
              <div className="mt-3">
                <div className="h-3 rounded-full bg-neutral-200">
                  <div className="h-3 rounded-full bg-warning" style={{ width: '60%' }} />
                </div>
                <div className="mt-2 text-sm text-neutral-700">Example score based on weather and profile</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}