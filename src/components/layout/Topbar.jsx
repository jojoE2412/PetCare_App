import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import {
  PawPrint, LayoutDashboard, Heart, User,
  LogOut, Loader2, Menu, X, Calendar
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'

const NAV_ITEMS = [
  { to: '/',          label: 'Dashboard', icon: LayoutDashboard },
  { to: '/pets',      label: 'Hewan',     icon: Heart           },
  { to: '/schedules', label: 'Jadwal',    icon: Calendar        },
  { to: '/profile',   label: 'Profil',    icon: User            },
]

export default function Topbar() {
  const { signOut, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [loggingOut, setLoggingOut] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const displayName =
    user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User'
  const avatarInitial = displayName.charAt(0).toUpperCase()

  const handleLogout = async () => {
    setLoggingOut(true)
    await signOut()
    navigate('/login', { replace: true })
  }

  const isActive = (to) =>
    to === '/' ? location.pathname === '/' : location.pathname.startsWith(to)


  return (
    <header className="lg:hidden sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-slate-200 shadow-sm">
      <div className="flex items-center justify-between h-14 px-4 gap-3">
        {/* Logo (mobile) */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-8 h-8 bg-gradient-to-br from-sky-500 to-sky-600 rounded-lg flex items-center justify-center shadow shadow-sky-500/20">
            <PawPrint className="w-4 h-4 text-white" />
          </div>
          <span className="text-slate-800 font-bold text-sm">PetCare</span>
        </Link>

        {/* Right Side */}
        <div className="flex items-center gap-2">
          {/* Avatar */}
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5">
            <div className="w-6 h-6 bg-gradient-to-br from-orange-400 to-orange-500 rounded-md flex items-center justify-center text-[11px] font-bold text-white">
              {avatarInitial}
            </div>
            <span className="text-slate-600 text-xs font-medium max-w-20 truncate hidden sm:block">{displayName}</span>
          </div>

          {/* Hamburger */}
          <button
            id="topbar-menu-btn"
            className="w-9 h-9 flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-all"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-100 bg-white animate-fade-up px-4 py-4 space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                isActive(to)
                  ? 'bg-sky-50 text-sky-600 border border-sky-100'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive(to) ? 'text-sky-500' : 'text-slate-400'}`} />
              {label}
            </Link>
          ))}

          <div className="pt-2 border-t border-slate-100 mt-2">
            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-500 hover:text-red-500 hover:bg-red-50 transition-all disabled:opacity-60"
            >
              {loggingOut ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              ) : (
                <LogOut className="w-4 h-4 shrink-0" />
              )}
              {loggingOut ? 'Keluar...' : 'Logout'}
            </button>
          </div>
        </div>
      )}
    </header>
  )
}
