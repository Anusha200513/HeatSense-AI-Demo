import Header from './components/shared/Header.jsx'
import { lazy, Suspense } from 'react'
const LandingPage = lazy(() => import('./components/landing/LandingPage.jsx'))
const Login = lazy(() => import('./components/auth/Login.jsx'))
const Signup = lazy(() => import('./components/auth/Signup.jsx'))
const ProfileForm = lazy(() => import('./components/profile/ProfileForm.jsx'))
const Dashboard = lazy(() => import('./components/dashboard/Dashboard.jsx'))
const AdvisoryDetails = lazy(() => import('./components/advisory/AdvisoryDetails.jsx'))
const Settings = lazy(() => import('./components/settings/Settings.jsx'))
const LocationPermission = lazy(() => import('./components/location/LocationPermission.jsx'))
import ProtectedRoute, { PublicRoute } from './components/shared/ProtectedRoute.jsx'
import { BrowserRouter, Routes, Route, useLocation, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { useAuth } from './context/AuthContext.jsx'

function AppRoutes() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, profileExists } = useAuth()

  useEffect(() => {
    const path = location.pathname
    localStorage.setItem('last_path', path)
  }, [location])

  useEffect(() => {
    const last = localStorage.getItem('last_path')
    if (user && profileExists && last && last !== '/' && last !== '/login' && last !== '/signup' && last !== '/profile' && last !== '/location') {
      navigate(last, { replace: true })
    }
  }, [user, profileExists])

  return (
    <Suspense fallback={<div className="px-4 py-8"><div className="card rounded-3xl p-6"><div className="animate-pulse h-6 bg-neutral-200 rounded w-48" /><div className="mt-4 animate-pulse h-32 bg-neutral-200 rounded" /></div></div>}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/signup" element={<PublicRoute><Signup /></PublicRoute>} />
        <Route path="/profile" element={<ProtectedRoute redirectIfProfileExists><ProfileForm /></ProtectedRoute>} />
        <Route path="/location" element={<LocationPermission />} />
        <Route path="/dashboard" element={<ProtectedRoute requireProfile><Dashboard /></ProtectedRoute>} />
        <Route path="/advisory" element={<ProtectedRoute requireProfile><AdvisoryDetails /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute requireProfile><Settings /></ProtectedRoute>} />
      </Routes>
    </Suspense>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100">
        <Header />
        <main className="pt-[90px] max-w-[1400px] mx-auto px-8 py-10">
          <AppRoutes />
        </main>
      </div>
    </BrowserRouter>
  )
}