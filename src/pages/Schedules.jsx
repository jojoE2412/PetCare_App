import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Calendar, CheckCircle2, Search,
  PawPrint, RefreshCw, X, Circle, ArrowUpRight, Pencil, Trash2,
} from 'lucide-react'
import {
  useAllUserSchedules,
  useToggleScheduleStatus,
  useUpdateSchedule,
  useDeleteSchedule,
} from '../hooks/useSchedules'
import { useToast } from '../components/Toast'
import ScheduleModal from '../components/ScheduleModal'
import DeleteConfirmModal from '../components/DeleteConfirmModal'

const FILTER_OPTIONS = [
  { id: 'all',       label: 'Semua'     },
  { id: 'today',     label: 'Hari Ini'  },
  { id: 'upcoming',  label: 'Mendatang' },
  { id: 'completed', label: 'Selesai'   },
]

// ─── Row Item ─────────────────────────────────────────────────────────────────
function ScheduleRow({ item, onToggle, onEdit, onDelete }) {
  const dateObj    = new Date(item.date_time)
  const isToday    = dateObj.toDateString() === new Date().toDateString()
  const timeStr    = dateObj.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
  const dateStr    = isToday
    ? 'Hari ini'
    : dateObj.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
  const isCompleted = item.status === 'completed'

  return (
    <div
      className={`flex items-start justify-between gap-4 p-4 border rounded-2xl transition-all duration-200 ${
        isCompleted
          ? 'border-slate-100 bg-slate-50/70 opacity-75'
          : 'border-slate-200 bg-white hover:border-sky-200 hover:shadow-sm'
      }`}
    >
      {/* Left: Toggle + Info */}
      <div className="flex items-start gap-3.5 min-w-0 flex-1">
        {/* Toggle Selesai */}
        <button
          onClick={() => onToggle(item.id, item.status)}
          className="mt-0.5 shrink-0 transition-colors"
          title={isCompleted ? 'Tandai belum selesai' : 'Tandai selesai'}
        >
          {isCompleted ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
          ) : (
            <Circle className="w-5 h-5 text-slate-300 hover:text-sky-400 transition-colors" />
          )}
        </button>

        {/* Info */}
        <div className="min-w-0 flex-1">
          <p className={`text-sm font-semibold leading-snug ${isCompleted ? 'line-through text-slate-400' : 'text-slate-800'}`}>
            {item.activity}
          </p>

          {item.notes && (
            <p className="text-slate-400 text-xs mt-1 max-w-lg line-clamp-2">
              {item.notes}
            </p>
          )}

          {/* Pet Tag + Date (mobile: stack below) */}
          <div className="flex flex-wrap items-center gap-2 mt-2">
            {item.pets && (
              <Link
                to={`/pets/${item.pet_id}`}
                className="inline-flex items-center gap-1.5 bg-sky-50 hover:bg-sky-100 border border-sky-100 text-sky-600 px-2 py-0.5 rounded-lg text-[11px] font-semibold transition-colors group"
              >
                {item.pets.photo_url ? (
                  <img
                    src={item.pets.photo_url}
                    alt={item.pets.name}
                    className="w-4 h-4 rounded-full object-cover shrink-0"
                  />
                ) : (
                  <PawPrint className="w-3 h-3 shrink-0" />
                )}
                <span>{item.pets.name}</span>
                <ArrowUpRight className="w-2.5 h-2.5 text-sky-400 group-hover:text-sky-600 shrink-0" />
              </Link>
            )}

            {/* Date badge (visible on mobile only) */}
            <span className={`sm:hidden inline-flex items-center text-[11px] font-semibold ${isToday && !isCompleted ? 'text-orange-500' : 'text-slate-400'}`}>
              {dateStr} · {timeStr}
            </span>
          </div>
        </div>
      </div>

      {/* Right: Date + Actions */}
      <div className="flex items-start gap-2 shrink-0">
        {/* Date (desktop) */}
        <div className="hidden sm:block text-right mr-2">
          <p className={`text-xs font-bold ${isToday && !isCompleted ? 'text-orange-500' : 'text-slate-500'}`}>
            {dateStr}
          </p>
          <p className="text-slate-400 text-[11px] mt-0.5">{timeStr}</p>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => onEdit(item)}
            className="p-1.5 rounded-lg text-slate-300 hover:text-orange-500 hover:bg-orange-50 transition-all"
            title="Edit jadwal"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(item)}
            className="p-1.5 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition-all"
            title="Hapus jadwal"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Empty State ──────────────────────────────────────────────────────────────
function EmptyState({ search, filter, onReset }) {
  const hasFilter = search || filter !== 'all'
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-20 h-20 bg-sky-50 rounded-full flex items-center justify-center mb-4 border border-sky-100">
        <Calendar className="w-9 h-9 text-sky-300" />
      </div>
      {hasFilter ? (
        <>
          <h3 className="text-slate-700 font-semibold text-lg mb-2">Tidak ada hasil</h3>
          <p className="text-slate-400 text-sm mb-5">
            Tidak ada jadwal yang cocok dengan pencarian atau filter Anda.
          </p>
          <button
            onClick={onReset}
            className="flex items-center gap-2 text-sky-500 hover:text-sky-600 text-sm font-medium transition-colors"
          >
            <X className="w-4 h-4" />
            Reset filter
          </button>
        </>
      ) : (
        <>
          <h3 className="text-slate-700 font-semibold text-lg mb-2">Belum ada jadwal</h3>
          <p className="text-slate-400 text-sm mb-6">
            Pilih hewan peliharaan Anda dan tambahkan jadwal perawatan pertama!
          </p>
          <Link
            to="/pets"
            className="flex items-center gap-2 bg-sky-500 hover:bg-sky-600 text-white font-semibold px-5 py-2.5 rounded-xl transition-all shadow-lg shadow-sky-500/20 text-sm"
          >
            Pilih Hewan
          </Link>
        </>
      )}
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function Schedules() {
  const toast = useToast()
  const { data: allSchedules = [], isLoading, isError, error, refetch, isFetching } = useAllUserSchedules()
  const toggleMutation = useToggleScheduleStatus()
  const updateMutation = useUpdateSchedule()
  const deleteMutation = useDeleteSchedule()

  const [search, setSearch]             = useState('')
  const [activeFilter, setActiveFilter] = useState('all')

  // Edit modal state
  const [editingItem, setEditingItem]       = useState(null)
  const [isScheduleOpen, setIsScheduleOpen] = useState(false)

  // Delete modal state
  const [deleteTarget, setDeleteTarget] = useState(null)

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleToggle = async (id, currentStatus) => {
    try {
      await toggleMutation.mutateAsync({ id, currentStatus })
      toast({
        type: 'success',
        title: 'Status diperbarui',
        message: `Jadwal ditandai sebagai ${currentStatus === 'completed' ? 'pending' : 'selesai'}.`,
      })
    } catch (err) {
      toast({ type: 'error', title: 'Gagal mengubah status', message: err.message })
    }
  }

  const handleEdit = (item) => {
    setEditingItem(item)
    setIsScheduleOpen(true)
  }

  const handleScheduleSubmit = async (formData) => {
    try {
      await updateMutation.mutateAsync({ id: editingItem.id, data: formData })
      toast({ type: 'success', title: 'Jadwal diperbarui', message: 'Detail jadwal berhasil disimpan.' })
      setIsScheduleOpen(false)
      setEditingItem(null)
    } catch (err) {
      toast({ type: 'error', title: 'Gagal menyimpan', message: err.message })
    }
  }

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    try {
      await deleteMutation.mutateAsync(deleteTarget.id)
      toast({ type: 'success', title: 'Jadwal dihapus', message: `"${deleteTarget.activity}" telah dihapus.` })
      setDeleteTarget(null)
    } catch (err) {
      toast({ type: 'error', title: 'Gagal menghapus', message: err.message })
    }
  }

  // ── Filter & Search ───────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    const today      = new Date()
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate())
    const todayEnd   = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59)

    return allSchedules.filter((item) => {
      const matchSearch =
        item.activity.toLowerCase().includes(search.toLowerCase()) ||
        item.pets?.name?.toLowerCase().includes(search.toLowerCase()) ||
        (item.notes && item.notes.toLowerCase().includes(search.toLowerCase()))

      if (!matchSearch) return false

      const dateVal = new Date(item.date_time)
      if (activeFilter === 'today')     return dateVal >= todayStart && dateVal <= todayEnd && item.status !== 'completed'
      if (activeFilter === 'upcoming')  return dateVal > todayEnd && item.status !== 'completed'
      if (activeFilter === 'completed') return item.status === 'completed'
      return true
    })
  }, [allSchedules, search, activeFilter])

  // ── Stats ─────────────────────────────────────────────────────────────────
  const today      = new Date()
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  const todayEnd   = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59)
  const todayCount     = allSchedules.filter(s => { const d = new Date(s.date_time); return d >= todayStart && d <= todayEnd && s.status !== 'completed' }).length
  const pendingCount   = allSchedules.filter(s => s.status !== 'completed').length
  const completedCount = allSchedules.filter(s => s.status === 'completed').length

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="animate-fade-up max-w-4xl mx-auto">
      {/* Page Header */}
      <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Jadwal Perawatan</h1>
          <p className="text-slate-400 text-sm mt-1">
            Pantau seluruh aktivitas perawatan untuk hewan peliharaan Anda
          </p>
        </div>
        <button
          onClick={() => refetch()}
          disabled={isFetching}
          title="Refresh"
          className="w-9 h-9 flex items-center justify-center text-slate-400 hover:text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-all"
        >
          <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin text-sky-500' : ''}`} />
        </button>
      </div>

      {/* Stats row */}
      {!isLoading && allSchedules.length > 0 && (
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { label: 'Hari Ini', value: todayCount, color: 'text-orange-500', bg: 'bg-orange-50', border: 'border-orange-100' },
            { label: 'Belum Selesai', value: pendingCount, color: 'text-sky-500', bg: 'bg-sky-50', border: 'border-sky-100' },
            { label: 'Selesai', value: completedCount, color: 'text-emerald-500', bg: 'bg-emerald-50', border: 'border-emerald-100' },
          ].map((stat) => (
            <div key={stat.label} className={`${stat.bg} border ${stat.border} rounded-2xl p-4 text-center`}>
              <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
              <p className="text-slate-400 text-xs font-medium mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Filters & Search */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          {/* Tab Filters */}
          <div className="flex overflow-x-auto gap-1.5">
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                onClick={() => setActiveFilter(opt.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                  activeFilter === opt.id
                    ? 'bg-sky-50 text-sky-600 border border-sky-100 shadow-sm'
                    : 'text-slate-400 hover:text-slate-600 border border-transparent hover:bg-slate-50'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Search bar */}
          <div className="relative flex-1 max-w-xs sm:max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari aktivitas atau hewan..."
              className="w-full bg-slate-50 border border-slate-200 hover:border-sky-300 focus:border-sky-400 focus:bg-white rounded-xl pl-9 pr-8 py-2.5 text-sm text-slate-700 placeholder-slate-400 outline-none focus:ring-2 focus:ring-sky-500/20 transition-all"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <div className="relative">
            <div className="w-14 h-14 rounded-full border-4 border-sky-200 border-t-sky-500 animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-sky-500" />
            </div>
          </div>
          <p className="text-slate-400 text-sm">Memuat data jadwal...</p>
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center border border-red-100">
            <X className="w-7 h-7 text-red-400" />
          </div>
          <div>
            <p className="text-slate-700 font-semibold">Gagal memuat jadwal</p>
            <p className="text-slate-400 text-sm mt-1">{error?.message}</p>
          </div>
          <button
            onClick={() => refetch()}
            className="flex items-center gap-2 text-sky-500 hover:text-sky-600 text-sm font-medium"
          >
            <RefreshCw className="w-4 h-4" /> Coba lagi
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          search={search}
          filter={activeFilter}
          onReset={() => { setSearch(''); setActiveFilter('all') }}
        />
      ) : (
        <div className="space-y-2.5">
          {(search || activeFilter !== 'all') && (
            <p className="text-xs text-slate-400 mb-1">
              Menampilkan {filtered.length} dari {allSchedules.length} jadwal
            </p>
          )}
          {filtered.map((item) => (
            <ScheduleRow
              key={item.id}
              item={item}
              onToggle={handleToggle}
              onEdit={handleEdit}
              onDelete={(item) => setDeleteTarget(item)}
            />
          ))}
        </div>
      )}

      {/* Edit Modal */}
      <ScheduleModal
        isOpen={isScheduleOpen}
        onClose={() => { setIsScheduleOpen(false); setEditingItem(null) }}
        onSubmit={handleScheduleSubmit}
        defaultValues={editingItem}
        isLoading={updateMutation.isPending}
      />

      {/* Delete Confirmation */}
      <DeleteConfirmModal
        isOpen={!!deleteTarget}
        petName={deleteTarget?.activity}
        isLoading={deleteMutation.isPending}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
        title="Hapus Jadwal Perawatan?"
        description={
          <>
            Anda akan menghapus{' '}
            <span className="text-slate-800 font-semibold">"{deleteTarget?.activity}"</span>{' '}
            secara permanen. Tindakan ini tidak dapat dibatalkan.
          </>
        }
      />
    </div>
  )
}
