import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  PawPrint, Calendar, CheckCircle2, Clock, ArrowUpRight,
  Plus, Heart, TrendingUp, AlertCircle,
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { usePets } from '../hooks/usePets'
import { useAllUserSchedules } from '../hooks/useSchedules'


// ─── Stat Card ──────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, sub, color, bgColor, borderColor, to }) {
  const inner = (
    <div
      className={`relative bg-white rounded-2xl border ${borderColor} p-5 hover:shadow-md transition-all duration-300 group overflow-hidden`}
    >
      {/* Background decoration */}
      <div className={`absolute top-0 right-0 w-24 h-24 ${bgColor} rounded-full -translate-y-8 translate-x-8 opacity-40`} />

      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-slate-500 text-xs font-medium">{label}</p>
          <p className="text-slate-800 text-3xl font-bold mt-1">{value}</p>
          {sub && <p className="text-slate-400 text-xs mt-1">{sub}</p>}
        </div>
        <div className={`w-11 h-11 ${bgColor} rounded-xl flex items-center justify-center shrink-0 border ${borderColor}`}>
          <Icon className={`w-5 h-5 ${color}`} />
        </div>
      </div>

      {to && (
        <div className="relative mt-4 flex items-center gap-1 text-xs font-medium text-slate-400 group-hover:text-sky-500 transition-colors">
          Lihat selengkapnya
          <ArrowUpRight className="w-3.5 h-3.5" />
        </div>
      )}
    </div>
  )

  return to ? <Link to={to}>{inner}</Link> : inner
}

// ─── Upcoming Schedule Card ──────────────────────────────────────────────────
function ScheduleItem({ schedule }) {
  const dateObj = new Date(schedule.date_time)
  const isToday = dateObj.toDateString() === new Date().toDateString()
  const timeStr = dateObj.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
  const dateStr = isToday
    ? 'Hari ini'
    : dateObj.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })

  return (
    <div className="flex items-center gap-3 py-3 border-b border-slate-100 last:border-0">
      <div className={`w-2 h-2 rounded-full shrink-0 ${isToday ? 'bg-orange-400 animate-pulse-ring' : 'bg-sky-400'}`} />
      <div className="flex-1 min-w-0">
        <p className="text-slate-700 text-sm font-semibold truncate">{schedule.activity}</p>
        {schedule.pets && (
          <p className="text-slate-400 text-xs mt-0.5">
            Untuk <span className="font-medium text-slate-500">{schedule.pets.name}</span> ({schedule.pets.type})
          </p>
        )}
      </div>
      <div className="text-right shrink-0">
        <p className={`text-xs font-semibold ${isToday ? 'text-orange-500' : 'text-slate-500'}`}>{dateStr}</p>
        <p className="text-slate-400 text-[11px]">{timeStr}</p>
      </div>
    </div>
  )
}

// ─── Quick Action ────────────────────────────────────────────────────────────
function QuickAction({ icon: Icon, label, description, onClick, color }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-4 bg-white hover:bg-slate-50 border border-slate-200 hover:border-sky-200 rounded-2xl p-4 transition-all duration-200 group text-left hover:shadow-sm"
    >
      <div className={`w-10 h-10 ${color} rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-110`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-slate-700 text-sm font-semibold">{label}</p>
        <p className="text-slate-400 text-xs mt-0.5">{description}</p>
      </div>
      <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-sky-400 transition-colors shrink-0" />
    </button>
  )
}

// ─── Main Dashboard ──────────────────────────────────────────────────────────
export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const { data: pets = [], isLoading: petsLoading } = usePets()
  const { data: allSchedules = [], isLoading: schedulesLoading } = useAllUserSchedules()

  const displayName =
    user?.user_metadata?.full_name ||
    user?.email?.split('@')[0] ||
    'Pengguna'
  const avatarInitial = displayName.charAt(0).toUpperCase()

  // ── Stats ──────────────────────────────────────────────────────────────
  const now = new Date()

  const stats = useMemo(() => {
    const today = new Date()
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate())
    const todayEnd   = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59)
    const todaySchedules    = allSchedules.filter((s) => {
      const d = new Date(s.date_time)
      return d >= todayStart && d <= todayEnd && s.status !== 'completed'
    })
    const upcomingSchedules = allSchedules.filter((s) => {
      const d = new Date(s.date_time)
      return d > todayEnd && s.status !== 'completed'
    })
    const completedSchedules = allSchedules.filter((s) => s.status === 'completed')
    return { todaySchedules, upcomingSchedules, completedSchedules }
  }, [allSchedules])

  // Upcoming 5 items (today + future, pending only)
  const upcomingItems = useMemo(() => {
    const today = new Date()
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate())
    return allSchedules
      .filter((s) => {
        const d = new Date(s.date_time)
        return d >= todayStart && s.status !== 'completed'
      })
      .slice(0, 5)
  }, [allSchedules])

  const isLoading = petsLoading || schedulesLoading

  return (
    <div className="animate-fade-up">
      {/* ── Welcome Banner ─────────────────────────────────────────────── */}
      <div className="relative bg-gradient-to-br from-sky-500 to-sky-600 rounded-2xl p-6 mb-7 overflow-hidden text-white shadow-lg shadow-sky-500/20">
        {/* Decorative circles */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full -translate-y-16 translate-x-16" />
        <div className="absolute bottom-0 right-20 w-32 h-32 bg-white/5 rounded-full translate-y-12" />

        <div className="relative flex items-center gap-4">
          <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center text-2xl font-bold text-white shadow-inner border border-white/30 shrink-0">
            {avatarInitial}
          </div>
          <div>
            <p className="text-sky-100 text-sm font-medium">Selamat datang kembali 👋</p>
            <h1 className="text-white text-2xl font-bold mt-0.5">{displayName}</h1>
            <p className="text-sky-200 text-xs mt-1">
              {now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
        </div>
      </div>

      {/* ── Stats Grid ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton h-28 rounded-2xl" />
          ))
        ) : (
          <>
            <StatCard
              icon={PawPrint}
              label="Total Hewan"
              value={pets.length}
              sub={pets.length === 1 ? '1 hewan terdaftar' : `${pets.length} hewan terdaftar`}
              color="text-sky-500"
              bgColor="bg-sky-50"
              borderColor="border-sky-100"
              to="/pets"
            />
            <StatCard
              icon={Calendar}
              label="Jadwal Hari Ini"
              value={stats.todaySchedules.length}
              sub="Belum selesai"
              color="text-orange-500"
              bgColor="bg-orange-50"
              borderColor="border-orange-100"
            />
            <StatCard
              icon={Clock}
              label="Jadwal Mendatang"
              value={stats.upcomingSchedules.length}
              sub="Dalam antrean"
              color="text-violet-500"
              bgColor="bg-violet-50"
              borderColor="border-violet-100"
            />
            <StatCard
              icon={CheckCircle2}
              label="Jadwal Selesai"
              value={stats.completedSchedules.length}
              sub="Sepanjang waktu"
              color="text-emerald-500"
              bgColor="bg-emerald-50"
              borderColor="border-emerald-100"
            />
          </>
        )}
      </div>

      {/* ── 2-Column Grid: Upcoming + Quick Actions ─────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Upcoming Schedules */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-orange-50 rounded-lg flex items-center justify-center border border-orange-100">
                <Calendar className="w-4 h-4 text-orange-500" />
              </div>
              <h2 className="text-slate-700 text-sm font-semibold">Jadwal Mendatang</h2>
            </div>
            <Link
              to="/schedules"
              className="text-xs text-sky-500 hover:text-sky-600 font-medium flex items-center gap-1 transition-colors"
            >
              Lihat semua <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="px-5 py-2">
            {isLoading ? (
              <div className="space-y-3 py-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="skeleton h-10 rounded-xl" />
                ))}
              </div>
            ) : upcomingItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mb-3 border border-slate-100">
                  <AlertCircle className="w-6 h-6 text-slate-300" />
                </div>
                <p className="text-slate-400 text-sm">Tidak ada jadwal mendatang</p>
                <p className="text-slate-300 text-xs mt-1">Tambah jadwal melalui halaman detail hewan</p>
              </div>
            ) : (
              upcomingItems.map((s) => <ScheduleItem key={s.id} schedule={s} />)
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 bg-sky-50 rounded-lg flex items-center justify-center border border-sky-100">
                <TrendingUp className="w-4 h-4 text-sky-500" />
              </div>
              <h2 className="text-slate-700 text-sm font-semibold">Aksi Cepat</h2>
            </div>

            <div className="space-y-3">
              <QuickAction
                icon={Plus}
                label="Tambah Hewan Baru"
                description="Daftarkan hewan peliharaan baru"
                onClick={() => navigate('/pets/add')}
                color="bg-gradient-to-br from-sky-500 to-sky-600"
              />
              <QuickAction
                icon={Heart}
                label="Lihat Semua Hewan"
                description={`${pets.length} hewan terdaftar`}
                onClick={() => navigate('/pets')}
                color="bg-gradient-to-br from-rose-400 to-rose-500"
              />
            </div>
          </div>

          {/* Recent Pets */}
          {pets.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
              <h2 className="text-slate-700 text-sm font-semibold mb-3">Hewan Terbaru</h2>
              <div className="space-y-2">
                {pets.slice(0, 3).map((pet) => (
                  <Link
                    key={pet.id}
                    to={`/pets/${pet.id}`}
                    className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors group"
                  >
                    <div className="w-9 h-9 bg-slate-100 rounded-lg flex items-center justify-center shrink-0 overflow-hidden border border-slate-200">
                      {pet.photo_url ? (
                        <img src={pet.photo_url} alt={pet.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-base">
                          {pet.type === 'Anjing' ? '🐶' : pet.type === 'Kucing' ? '🐱' : '🐾'}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-slate-700 text-sm font-medium truncate group-hover:text-sky-600 transition-colors">{pet.name}</p>
                      <p className="text-slate-400 text-xs">{pet.type || '—'}</p>
                    </div>
                    <ArrowUpRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-sky-400 transition-colors shrink-0" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
