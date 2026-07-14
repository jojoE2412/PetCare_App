import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  User, Mail, Calendar, Shield, LogOut, Loader2,
  PawPrint, CheckCircle2, Heart, Key,
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { usePets } from '../hooks/usePets'
import { useQuery } from '@tanstack/react-query'
import { fetchAllUserSchedules } from '../services/schedulesService'

function InfoRow({ icon: Icon, label, value, badge }) {
  return (
    <div className="flex items-center gap-4 py-4 border-b border-slate-100 last:border-0">
      <div className="w-9 h-9 bg-slate-50 rounded-xl flex items-center justify-center border border-slate-100 shrink-0">
        <Icon className="w-4 h-4 text-slate-400" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-slate-400 text-xs font-medium">{label}</p>
        <p className="text-slate-700 text-sm font-semibold mt-0.5 truncate">{value}</p>
      </div>
      {badge && (
        <span className="flex items-center gap-1.5 text-emerald-600 text-xs font-medium bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          {badge}
        </span>
      )}
    </div>
  )
}

function StatBadge({ icon: Icon, label, value, color, bg, border }) {
  return (
    <div className={`flex flex-col items-center gap-1.5 p-4 rounded-2xl ${bg} border ${border}`}>
      <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center border ${border}`}>
        <Icon className={`w-5 h-5 ${color}`} />
      </div>
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
      <p className="text-slate-500 text-xs font-medium text-center">{label}</p>
    </div>
  )
}

export default function Profile() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [loggingOut, setLoggingOut] = useState(false)

  const { data: pets = [] } = usePets()
  const { data: allSchedules = [] } = useQuery({
    queryKey: ['all-user-schedules'],
    queryFn: fetchAllUserSchedules,
  })

  const displayName =
    user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Pengguna'
  const avatarInitial = displayName.charAt(0).toUpperCase()

  const joinedDate = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('id-ID', {
        day: 'numeric', month: 'long', year: 'numeric',
      })
    : '-'

  const completedSchedules = allSchedules.filter((s) => s.status === 'completed').length
  const pendingSchedules   = allSchedules.filter((s) => s.status !== 'completed').length

  const handleLogout = async () => {
    setLoggingOut(true)
    await signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="animate-fade-up max-w-2xl mx-auto">
      {/* Page Title */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Profil Saya</h1>
        <p className="text-slate-400 text-sm mt-1">Kelola informasi akun dan preferensi Anda</p>
      </div>

      {/* Avatar Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mb-5">
        <div className="flex items-center gap-5">
          {/* Avatar */}
          <div className="relative shrink-0">
            <div className="w-20 h-20 bg-gradient-to-br from-sky-400 to-sky-600 rounded-2xl flex items-center justify-center text-3xl font-bold text-white shadow-lg shadow-sky-500/25">
              {avatarInitial}
            </div>
            <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 rounded-full border-2 border-white flex items-center justify-center">
              <CheckCircle2 className="w-3.5 h-3.5 text-white" />
            </div>
          </div>

          {/* Name + Email */}
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-bold text-slate-800 truncate">{displayName}</h2>
            <p className="text-slate-400 text-sm truncate">{user?.email}</p>
            <div className="flex items-center gap-2 mt-2">
              <span className="bg-sky-50 border border-sky-100 text-sky-600 text-xs font-medium px-2.5 py-1 rounded-full">
                Pengguna Aktif
              </span>
              <span className="bg-orange-50 border border-orange-100 text-orange-600 text-xs font-medium px-2.5 py-1 rounded-full">
                {pets.length} Hewan
              </span>
            </div>
          </div>
        </div>

        {/* Divider */}
        <hr className="my-5 border-slate-100" />

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-3">
          <StatBadge
            icon={PawPrint}
            label="Total Hewan"
            value={pets.length}
            color="text-sky-500"
            bg="bg-sky-50"
            border="border-sky-100"
          />
          <StatBadge
            icon={CheckCircle2}
            label="Selesai"
            value={completedSchedules}
            color="text-emerald-500"
            bg="bg-emerald-50"
            border="border-emerald-100"
          />
          <StatBadge
            icon={Heart}
            label="Aktif"
            value={pendingSchedules}
            color="text-orange-500"
            bg="bg-orange-50"
            border="border-orange-100"
          />
        </div>
      </div>

      {/* Account Info */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 mb-5">
        <div className="flex items-center gap-2.5 mb-2">
          <div className="w-8 h-8 bg-sky-50 rounded-lg flex items-center justify-center border border-sky-100">
            <User className="w-4 h-4 text-sky-500" />
          </div>
          <h3 className="text-slate-700 text-sm font-semibold">Informasi Akun</h3>
        </div>
        <div>
          <InfoRow icon={User} label="Nama Lengkap" value={displayName} />
          <InfoRow icon={Mail} label="Email" value={user?.email} badge="Terverifikasi" />
          <InfoRow icon={Calendar} label="Bergabung Sejak" value={joinedDate} />
          <InfoRow icon={Shield} label="Status Akun" value="Aktif & Terverifikasi" />
          <InfoRow icon={Key} label="Provider" value="Email & Password" />
        </div>
      </div>

      {/* Actions */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
        <h3 className="text-slate-700 text-sm font-semibold mb-4 flex items-center gap-2">
          <div className="w-8 h-8 bg-red-50 rounded-lg flex items-center justify-center border border-red-100">
            <LogOut className="w-4 h-4 text-red-400" />
          </div>
          Kelola Akun
        </h3>

        <button
          id="profile-logout-btn"
          onClick={handleLogout}
          disabled={loggingOut}
          className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 text-sm font-medium transition-all disabled:opacity-60 group"
        >
          {loggingOut ? (
            <Loader2 className="w-5 h-5 animate-spin shrink-0" />
          ) : (
            <LogOut className="w-5 h-5 shrink-0 group-hover:-translate-x-0.5 transition-transform" />
          )}
          {loggingOut ? 'Sedang keluar...' : 'Keluar dari Akun'}
        </button>
      </div>
    </div>
  )
}
