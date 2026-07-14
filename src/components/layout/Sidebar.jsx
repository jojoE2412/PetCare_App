import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  PawPrint,
  LayoutDashboard,
  Heart,
  User,
  LogOut,
  Loader2,
  ChevronRight,
  Calendar,
} from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'

const NAV_ITEMS = [
  { to: '/',          label: 'Dashboard', icon: LayoutDashboard },
  { to: '/pets',      label: 'Hewan',     icon: Heart           },
  { to: '/schedules', label: 'Jadwal',    icon: Calendar        },
  { to: '/profile',   label: 'Profil',    icon: User            },
]

export default function Sidebar() {
  const { signOut, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [loggingOut, setLoggingOut] = useState(false)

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
    <aside className="hidden lg:flex flex-col w-60 shrink-0 bg-white border-r border-slate-200 h-screen sticky top-0 overflow-y-auto shadow-sm">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 h-16 border-b border-slate-100 shrink-0">
        <div className="w-9 h-9 bg-gradient-to-br from-sky-500 to-sky-600 rounded-xl flex items-center justify-center shadow-lg shadow-sky-500/30 shrink-0">
          <PawPrint className="w-5 h-5 text-white" />
        </div>
        <div className="leading-tight">
          <span className="text-slate-800 font-bold text-base block">PetCare</span>
          <span className="text-slate-400 text-[11px]">App Management</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-5 space-y-1">
        <p className="text-slate-400 text-[10px] font-semibold uppercase tracking-widest px-3 mb-3">
          Menu
        </p>
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
          const active = isActive(to)
          return (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
                active
                  ? 'bg-sky-50 text-sky-600 border border-sky-100 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              <Icon
                className={`w-4.5 h-4.5 shrink-0 transition-colors ${
                  active ? 'text-sky-500' : 'text-slate-400 group-hover:text-slate-600'
                }`}
              />
              <span className="flex-1">{label}</span>
              {active && <ChevronRight className="w-3.5 h-3.5 text-sky-400" />}
            </Link>
          )
        })}
      </nav>

      {/* User Card + Logout */}
      <div className="px-3 pb-5 space-y-2 border-t border-slate-100 pt-4">
        {/* User info */}
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-100">
          <div className="w-8 h-8 bg-gradient-to-br from-orange-400 to-orange-500 rounded-lg flex items-center justify-center text-xs font-bold text-white shadow shrink-0">
            {avatarInitial}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-slate-700 text-sm font-semibold truncate">{displayName}</p>
            <p className="text-slate-400 text-[11px] truncate">{user?.email}</p>
          </div>
        </div>

        {/* Logout button */}
        <button
          id="sidebar-logout-btn"
          onClick={handleLogout}
          disabled={loggingOut}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-500 hover:text-red-500 hover:bg-red-50 transition-all duration-200 disabled:opacity-60"
        >
          {loggingOut ? (
            <Loader2 className="w-4 h-4 animate-spin shrink-0" />
          ) : (
            <LogOut className="w-4 h-4 shrink-0" />
          )}
          {loggingOut ? 'Keluar...' : 'Logout'}
        </button>
      </div>
    </aside>
  )
}
