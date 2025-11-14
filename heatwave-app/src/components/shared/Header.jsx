import { useState } from 'react'
import { Sun, Bell, ChevronDown, User as UserIcon, Search } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'

export default function Header() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const initial = (user?.email?.[0] || 'U').toUpperCase()
  const onLogout = async () => { try { await logout() } catch {} window.location.assign('/login') }
  return (
    <header className="fixed top-0 inset-x-0 z-40 bg-white shadow-md h-[70px]">
      <div className="max-w-[1400px] mx-auto px-8 h-full flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Sun className="h-7 w-7 text-amber-500" />
          <span className="text-xl font-semibold">Smart Heatwave Response System</span>
        </div>
        <nav className="flex items-center gap-6">
          <NavLink className={({isActive}) => `px-4 py-2 rounded-xl hover:bg-neutral-100 transition-colors ${isActive ? 'underline decoration-red-500 underline-offset-8' : ''}`} to="/dashboard" aria-label="Dashboard">Dashboard</NavLink>
          <NavLink className={({isActive}) => `px-4 py-2 rounded-xl hover:bg-neutral-100 transition-colors ${isActive ? 'underline decoration-red-500 underline-offset-8' : ''}`} to="/advisory" aria-label="Advisory">Advisory</NavLink>

          <NavLink className={({isActive}) => `px-4 py-2 rounded-xl hover:bg-neutral-100 transition-colors ${isActive ? 'underline decoration-red-500 underline-offset-8' : ''}`} to="/settings" aria-label="Settings">Settings</NavLink>
        </nav>
        <div className="flex items-center gap-4 relative">
          <button className="rounded-xl p-2 hover:bg-neutral-100 transition-colors" aria-label="Search"><Search className="h-5 w-5" /></button>
          <button className="rounded-xl p-2 hover:bg-neutral-100 transition-colors relative" aria-label="Notifications">
            <Bell className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-red-500" />
          </button>
          <button className="flex items-center gap-2 rounded-xl px-3 py-2 hover:bg-neutral-100 transition-colors" onClick={() => setOpen(v => !v)} aria-haspopup="menu" aria-expanded={open}>
            <div className="h-8 w-8 rounded-full bg-neutral-200 flex items-center justify-center text-neutral-700">
              {initial}
            </div>
            <ChevronDown className="h-4 w-4" />
          </button>
          {open && (
            <div className="absolute right-0 top-12 bg-white border rounded-xl shadow-lg w-56">
              <NavLink className="block px-4 py-2 hover:bg-neutral-100" to="/profile"><span className="inline-flex items-center gap-2"><UserIcon className="h-4 w-4" /> View Profile</span></NavLink>
              <NavLink className="block px-4 py-2 hover:bg-neutral-100" to="/settings">Settings</NavLink>
              <button className="w-full text-left px-4 py-2 hover:bg-neutral-100" onClick={onLogout}>Log Out</button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}