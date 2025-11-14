import { Thermometer, Sun, Activity, Shield, Bell } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { useNavigate } from 'react-router-dom'

export default function LandingPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const onGetStarted = async () => {
    try { if (user) await logout() } catch {}
    navigate('/signup')
  }
  return (
    <div className="min-h-screen bg-gradient-to-b from-red-100 via-orange-100 to-red-200">
      <div className="max-w-6xl mx-auto px-4 py-10 sm:py-16">
        <section className="mt-8">
          <div className="grid grid-cols-2 gap-12 items-center max-w-[1400px] mx-auto">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                  <Thermometer className="h-8 w-8 text-primary" />
                </div>
                <span className="text-xl font-semibold text-text-heading">HeatSense AI</span>
              </div>
              <h1 className="text-6xl font-bold text-text-heading">Stay Safe During Heatwaves</h1>
              <p className="text-xl text-text-body">AI-powered heat risk predictions for India</p>
              <div className="flex items-center gap-4">
                <button onClick={onGetStarted} className="btn-primary px-8 py-4 rounded-2xl text-lg">Get Started</button>
                <a href="#features" className="rounded-2xl px-8 py-4 text-lg bg-white text-text-heading border border-neutral-200 hover:bg-neutral-50 shadow-md">Learn More</a>
              </div>
            </div>
            <div className="relative h-[380px] rounded-3xl bg-gradient-to-br from-red-400 via-orange-400 to-yellow-300">
              <Sun className="h-32 w-32 text-white/80 absolute top-6 right-6" />
              <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'radial-gradient(circle at 20% 20%, rgba(255,255,255,0.5), transparent 40%), radial-gradient(circle at 80% 30%, rgba(255,255,255,0.4), transparent 40%)' }} />
            </div>
          </div>
        </section>
  >

        <section id="features" className="mt-16">
          <div className="grid grid-cols-4 gap-6 max-w-[1400px] mx-auto">
            <div className="card relative overflow-hidden p-8 rounded-2xl transition-transform hover:-translate-y-1 hover:shadow-xl">
              <div className="flex items-center gap-3">
                <Sun className="h-12 w-12 text-warning" />
                <div className="heading-xl">Real-Time Monitoring</div>
              </div>
              <Sun className="h-10 w-10 absolute top-3 right-3 opacity-10 text-warning" />
              <p className="mt-2 text-body">Live temperature, feels-like, humidity and wind for your city</p>
            </div>
            <div className="card relative overflow-hidden p-8 rounded-2xl transition-transform hover:-translate-y-1 hover:shadow-xl">
              <div className="flex items-center gap-3">
                <Activity className="h-12 w-12 text-secondary" />
                <div className="heading-xl">Personalized Risk Score</div>
              </div>
              <Activity className="h-10 w-10 absolute top-3 right-3 opacity-10 text-secondary" />
              <p className="mt-2 text-body">Tailored heat risk based on age, occupation, and health</p>
            </div>
            <div className="card relative overflow-hidden p-8 rounded-2xl transition-transform hover:-translate-y-1 hover:shadow-xl">
              <div className="flex items-center gap-3">
                <Shield className="h-12 w-12 text-success" />
                <div className="heading-xl">Smart Advisories</div>
              </div>
              <Shield className="h-10 w-10 absolute top-3 right-3 opacity-10 text-success" />
              <p className="mt-2 text-body">Actionable guidance to stay safe during heatwaves</p>
            </div>
            <div className="card relative overflow-hidden p-8 rounded-2xl transition-transform hover:-translate-y-1 hover:shadow-xl">
              <div className="flex items-center gap-3">
                <Bell className="h-12 w-12 text-primary" />
                <div className="heading-xl">Instant Alerts</div>
              </div>
              <Bell className="h-10 w-10 absolute top-3 right-3 opacity-10 text-primary" />
              <p className="mt-2 text-body">Timely notifications for high and critical risk levels</p>
            </div>
          </div>
        </section>

        <section className="mt-20">
          <div className="rounded-3xl p-8 shadow-xl bg-gradient-to-r from-orange-300 via-red-400 to-red-500 max-w-[1400px] mx-auto">
            <div className="grid grid-cols-3 divide-x divide-white/40 text-center">
              <div>
                <div className="text-5xl font-semibold text-white">45°C+</div>
                <div className="text-white/90">Peak Heat</div>
              </div>
              <div>
                <div className="text-5xl font-semibold text-white">50M+</div>
                <div className="text-white/90">At Risk</div>
              </div>
              <div>
                <div className="text-5xl font-semibold text-white">Pan-India</div>
                <div className="text-white/90">Coverage</div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-24">
          <div className="rounded-3xl p-12 bg-gradient-to-r from-red-500 to-orange-500 text-white relative overflow-hidden max-w-[1400px] mx-auto">
            <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'radial-gradient(circle at 30% 20%, rgba(255,255,255,0.4), transparent 45%), radial-gradient(circle at 80% 60%, rgba(255,255,255,0.35), transparent 40%)' }} />
            <div className="relative flex items-center justify-center gap-6">
              <div className="text-3xl font-semibold">Join thousands staying safe from extreme heat</div>
              <button onClick={onGetStarted} className="px-8 py-4 rounded-2xl text-lg bg-white text-red-600 hover:bg-neutral-100">Get Started</button>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}