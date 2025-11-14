import { useEffect, useMemo, useState } from 'react'
import { Shield, User, Mail, Lock } from 'lucide-react'
import Button from '../shared/Button.jsx'
import { useAuth } from '../../context/AuthContext.jsx'

export default function Signup() {
  const { signup, loginWithGoogle } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [terms, setTerms] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const savedName = localStorage.getItem('signup_name')
    if (savedName) setName(savedName)
  }, [])

  const strength = useMemo(() => {
    const len = password.length
    if (len >= 10 && /[A-Z]/.test(password) && /\d/.test(password)) return { label: 'Strong', pct: 100 }
    if (len >= 8) return { label: 'Medium', pct: 66 }
    if (len >= 6) return { label: 'Weak', pct: 33 }
    return { label: 'Too short', pct: 10 }
  }, [password])

  const validate = () => {
    if (!name.trim()) return 'Full name is required'
    const okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    if (!okEmail) return 'Enter a valid email address'
    if (!password || password.length < 6) return 'Password must be at least 6 characters'
    if (!terms) return 'You must accept the Terms & Conditions'
    return ''
  }

  const onSubmit = async e => {
    e.preventDefault()
    setError('')
    const v = validate()
    if (v) {
      setError(v)
      return
    }
    setLoading(true)
    try {
      const { error: err } = await signup(email, password)
      if (err) setError(err.message || 'Failed to create account')
      else {
        localStorage.setItem('signup_name', name)
        if (phone) localStorage.setItem('signup_phone', phone)
        window.location.assign('/profile')
      }
    } catch {
      setError('Signup failed')
    } finally {
      setLoading(false)
    }
  }

  const onGoogle = async () => {
    setError('')
    setLoading(true)
    try {
      const { error: err } = await loginWithGoogle()
      if (err) setError(err.message || 'Google sign-up failed')
    } catch {
      setError('Google sign-up failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen grid grid-cols-2">
      <div className="relative bg-gradient-to-br from-red-500 via-orange-500 to-yellow-400">
        <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'radial-gradient(circle at 30% 20%, rgba(255,255,255,0.4), transparent 45%), radial-gradient(circle at 80% 60%, rgba(255,255,255,0.35), transparent 40%)' }} />
        <div className="absolute inset-0 animate-pulse opacity-10" style={{ backgroundImage: 'repeating-linear-gradient(45deg, rgba(255,255,255,0.2) 0, rgba(255,255,255,0.2) 10px, transparent 10px, transparent 20px)' }} />
        <div className="relative h-full flex items-center justify-center">
          <div className="text-center text-white space-y-3">
            <div className="flex items-center justify-center gap-3">
              <Shield className="h-8 w-8" />
              <span className="text-2xl font-semibold">HeatSense AI</span>
            </div>
            <div className="text-lg">Join us and stay heat-safe</div>
          </div>
        </div>
      </div>
      <div className="bg-app flex items-center justify-center px-8">
        <div className="card w-full max-w-lg p-12 rounded-3xl shadow-xl">
        <div className="flex flex-col items-center gap-3">
          <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl bg-gradient-to-br from-orange-100 to-red-100 flex items-center justify-center">
            <Shield className="h-8 w-8 sm:h-10 sm:w-10 text-primary" />
          </div>
          <div className="heading-2xl">Create Account</div>
          <div className="text-body">Start protecting yourself from heatwaves</div>
        </div>
        <form className="mt-6 space-y-6" onSubmit={onSubmit}>
          <div className="flex items-center gap-2 border rounded-2xl px-4 py-3 bg-white shadow-sm focus-within:ring-2 focus-within:ring-primary">
            <User className="h-6 w-6 text-neutral-600" />
            <input className="w-full outline-none" placeholder="Full Name" value={name} onChange={e => setName(e.target.value)} />
          </div>
          <div className="flex items-center gap-2 border rounded-2xl px-4 py-3 bg-white shadow-sm focus-within:ring-2 focus-within:ring-primary">
            <Mail className="h-6 w-6 text-neutral-600" />
            <input className="w-full outline-none" placeholder="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div className="flex items-center gap-2 border rounded-2xl px-4 py-3 bg-white shadow-sm focus-within:ring-2 focus-within:ring-primary">
            <Lock className="h-6 w-6 text-neutral-600" />
            <input className="w-full outline-none" placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} />
          </div>
          <div className="border rounded-2xl px-3 py-3 bg-white">
            <div className="flex items-center justify-between">
              <span className="text-base font-semibold text-neutral-700">Password strength</span>
              <span className={`text-base font-semibold ${strength.label==='Strong'?'text-success':strength.label==='Medium'?'text-warning':'text-primary'}`}>{strength.label}</span>
            </div>
            <div className="mt-2 h-3 rounded-full bg-neutral-200">
              <div className={`h-3 rounded-full ${strength.label==='Strong'?'bg-success':strength.label==='Medium'?'bg-warning':'bg-primary'}`} style={{ width: `${strength.pct}%` }} />
            </div>
          </div>
          <div className="border rounded-2xl px-4 py-3 bg-white shadow-sm focus-within:ring-2 focus-within:ring-primary">
            <input className="w-full outline-none" placeholder="Phone Number (optional)" value={phone} onChange={e => setPhone(e.target.value)} />
          </div>
          <label className="flex items-center gap-3 text-sm min-h-[44px] py-2">
            <input className="h-5 w-5 accent-primary" type="checkbox" checked={terms} onChange={e => setTerms(e.target.checked)} />
            <span>I agree to the Terms & Conditions</span>
          </label>
          {error && <div className="text-primary text-sm">{error}</div>}
          <Button type="submit" className="w-full btn-primary px-4 py-3 rounded-2xl bg-primary hover:bg-red-600 text-white" disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </Button>
        </form>
        <div className="flex items-center gap-2 my-4">
          <div className="flex-1 h-px bg-neutral-200" />
          <span className="text-sm text-neutral-500">or sign up with</span>
          <div className="flex-1 h-px bg-neutral-200" />
        </div>
        <button className="w-full rounded-2xl px-4 py-3 bg-white border border-neutral-200 shadow-md flex items-center justify-center gap-2" onClick={onGoogle} disabled={loading}>
          <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true"><path fill="#EA4335" d="M12 10.2v3.6h5.1c-.2 1.2-1.5 3.5-5.1 3.5-3.1 0-5.6-2.6-5.6-5.8s2.5-5.8 5.6-5.8c1.8 0 3 .7 3.7 1.3l2.5-2.4C16.8 3.6 14.6 2.7 12 2.7 6.9 2.7 2.7 6.9 2.7 12s4.2 9.3 9.3 9.3c5.4 0 9-3.8 9-9.2 0-.6-.1-1-.1-1.5H12z"/><path fill="#34A853" d="M3.3 7.9l3 2.2c.8-2.3 3-3.9 5.7-3.9 1.8 0 3 .7 3.7 1.3l2.5-2.4C16.8 3.6 14.6 2.7 12 2.7c-3.8 0-7 2.2-8.7 5.2z"/><path fill="#4285F4" d="M21 12.5c0-.6-.1-1-.1-1.5H12v3.6h5.1c-.2 1.2-1.5 3.5-5.1 3.5-1.8 0-3.3-.8-4.3-2l-3 2.3c1.8 3 5 4.9 8.6 4.9 5.4 0 9-3.8 9-9.2z"/><path fill="#FBBC05" d="M7.7 13.1c-.2-.6-.4-1.3-.4-2s.1-1.4.4-2L4.7 6.9c-.9 1.4-1.4 3-1.4 4.9s.5 3.5 1.4 4.9l3-2.4z"/></svg>
          <span>Sign up with Google</span>
        </button>
        <div className="mt-6 text-center text-sm">
          <span className="text-neutral-600">Already have an account?</span>{' '}
          <a href="/login" className="text-primary">Sign In</a>
        </div>
      </div>
      </div>
    </div>
  )
}