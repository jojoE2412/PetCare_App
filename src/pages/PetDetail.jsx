import { useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import {
  ArrowLeft, Pencil, Trash2, Calendar, Weight,
  Ruler, Mars, Venus, PawPrint, Loader2, AlertCircle,
  Clock, Plus, FileText, CheckCircle2, Circle,
} from 'lucide-react'
import { usePet, useDeletePet } from '../hooks/usePets'
import {
  useSchedules,
  useCreateSchedule,
  useUpdateSchedule,
  useDeleteSchedule,
  useToggleScheduleStatus,
} from '../hooks/useSchedules'
import {
  useNotes,
  useCreateNote,
  useUpdateNote,
  useDeleteNote,
} from '../hooks/useNotes'
import DeleteConfirmModal from '../components/DeleteConfirmModal'
import ScheduleModal from '../components/ScheduleModal'
import NoteModal from '../components/NoteModal'
import { useToast } from '../components/Toast'

const TYPE_EMOJI = {
  Anjing: '🐶', Kucing: '🐱', Kelinci: '🐰', Burung: '🐦',
  Ikan: '🐟', Hamster: '🐹', Reptil: '🦎', Lainnya: '🐾',
}

function InfoRow({ label, value, icon: Icon }) {
  return (
    <div className="flex items-center justify-between py-3.5 border-b border-slate-100 last:border-0">
      <div className="flex items-center gap-2.5 text-slate-400">
        <Icon className="w-4 h-4 text-slate-300" />
        <span className="text-sm">{label}</span>
      </div>
      <span className="text-slate-700 text-sm font-semibold">{value || '—'}</span>
    </div>
  )
}

export default function PetDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()

  const [activeTab, setActiveTab] = useState('schedules')
  const [isScheduleOpen, setIsScheduleOpen] = useState(false)
  const [editingSchedule, setEditingSchedule] = useState(null)
  const [isNoteOpen, setIsNoteOpen] = useState(false)
  const [editingNote, setEditingNote] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const { data: pet, isLoading: petLoading, isError: petError, error: petErr } = usePet(id)
  const { data: schedules = [], isLoading: schedulesLoading } = useSchedules(id)
  const { data: notes = [], isLoading: notesLoading } = useNotes(id)

  const deletePetMutation      = useDeletePet()
  const createScheduleMutation = useCreateSchedule(id)
  const updateScheduleMutation = useUpdateSchedule(id)
  const deleteScheduleMutation = useDeleteSchedule(id)
  const toggleScheduleMutation = useToggleScheduleStatus(id)
  const createNoteMutation     = useCreateNote(id)
  const updateNoteMutation     = useUpdateNote(id)
  const deleteNoteMutation     = useDeleteNote(id)

  const handleToggleSchedule = async (scheduleId, currentStatus) => {
    try {
      await toggleScheduleMutation.mutateAsync({ id: scheduleId, currentStatus })
      toast({
        type: 'success',
        title: 'Status diperbarui',
        message: `Jadwal ditandai sebagai ${currentStatus === 'completed' ? 'pending' : 'selesai'}.`,
      })
    } catch (err) {
      toast({ type: 'error', title: 'Gagal mengubah status', message: err.message })
    }
  }

  const handleScheduleSubmit = async (formData) => {
    try {
      if (editingSchedule) {
        await updateScheduleMutation.mutateAsync({ id: editingSchedule.id, data: formData })
        toast({ type: 'success', title: 'Jadwal diperbarui', message: 'Detail jadwal berhasil disimpan.' })
      } else {
        await createScheduleMutation.mutateAsync({ ...formData, pet_id: id })
        toast({ type: 'success', title: 'Jadwal ditambahkan', message: 'Jadwal baru berhasil dibuat.' })
      }
      setIsScheduleOpen(false)
      setEditingSchedule(null)
    } catch (err) {
      toast({ type: 'error', title: 'Gagal menyimpan jadwal', message: err.message })
    }
  }

  const handleNoteSubmit = async (formData) => {
    try {
      if (editingNote) {
        await updateNoteMutation.mutateAsync({ id: editingNote.id, data: formData })
        toast({ type: 'success', title: 'Catatan diperbarui', message: 'Detail catatan berhasil disimpan.' })
      } else {
        await createNoteMutation.mutateAsync({ ...formData, pet_id: id })
        toast({ type: 'success', title: 'Catatan ditambahkan', message: 'Catatan baru berhasil dibuat.' })
      }
      setIsNoteOpen(false)
      setEditingNote(null)
    } catch (err) {
      toast({ type: 'error', title: 'Gagal menyimpan catatan', message: err.message })
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    try {
      if (deleteTarget.type === 'pet') {
        await deletePetMutation.mutateAsync(id)
        toast({ type: 'success', title: 'Hewan dihapus', message: `"${deleteTarget.name}" telah dihapus.` })
        navigate('/pets', { replace: true })
      } else if (deleteTarget.type === 'schedule') {
        await deleteScheduleMutation.mutateAsync(deleteTarget.id)
        toast({ type: 'success', title: 'Jadwal dihapus', message: 'Jadwal berhasil dihapus.' })
      } else if (deleteTarget.type === 'note') {
        await deleteNoteMutation.mutateAsync(deleteTarget.id)
        toast({ type: 'success', title: 'Catatan dihapus', message: 'Catatan berhasil dihapus.' })
      }
      setDeleteTarget(null)
    } catch (err) {
      toast({ type: 'error', title: 'Gagal menghapus', message: err.message })
    }
  }

  const formatDate = (dateStr) =>
    dateStr
      ? new Date(dateStr).toLocaleDateString('id-ID', {
          day: 'numeric', month: 'long', year: 'numeric',
        })
      : '—'

  const formatScheduleDateTime = (dateTimeStr) => {
    if (!dateTimeStr) return { datePart: '', timePart: '' }
    const date = new Date(dateTimeStr)
    return {
      datePart: date.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }),
      timePart: date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    }
  }

  const formatNoteDate = (dateTimeStr) =>
    dateTimeStr
      ? new Date(dateTimeStr).toLocaleDateString('id-ID', {
          day: 'numeric', month: 'short', year: 'numeric',
          hour: '2-digit', minute: '2-digit',
        })
      : ''

  /* ─── Loading ──────────────────────────────────────────────────────────── */
  if (petLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-14 h-14 rounded-full border-4 border-sky-200 border-t-sky-500 animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <PawPrint className="w-5 h-5 text-sky-500" />
            </div>
          </div>
          <p className="text-slate-400 text-sm">Memuat detail hewan...</p>
        </div>
      </div>
    )
  }

  /* ─── Error ─────────────────────────────────────────────────────────────── */
  if (petError) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="flex flex-col items-center gap-4 text-center px-4">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center border border-red-100">
            <AlertCircle className="w-8 h-8 text-red-400" />
          </div>
          <div>
            <p className="text-slate-700 font-semibold text-lg">Data tidak ditemukan</p>
            <p className="text-slate-400 text-sm mt-1">{petErr?.message}</p>
          </div>
          <button
            onClick={() => navigate('/pets')}
            className="text-sky-500 hover:text-sky-600 text-sm font-medium transition-colors"
          >
            Kembali ke daftar hewan
          </button>
        </div>
      </div>
    )
  }

  const isMutationDeleting =
    deletePetMutation.isPending ||
    deleteScheduleMutation.isPending ||
    deleteNoteMutation.isPending

  /* ─── Main Render ────────────────────────────────────────────────────────── */
  return (
    <div className="animate-fade-up">
      {/* Back Button */}
      <button
        onClick={() => navigate('/pets')}
        className="flex items-center gap-2 text-slate-400 hover:text-slate-700 text-sm font-medium mb-6 transition-colors group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
        Kembali ke Daftar
      </button>

      {/* Pet Header Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
        {/* Photo / Avatar Card */}
        <div className="md:col-span-1 bg-white border border-slate-200 rounded-2xl p-6 text-center shadow-sm flex flex-col justify-between">
          <div>
            <div className="w-24 h-24 bg-slate-100 border border-slate-200 rounded-2xl flex items-center justify-center text-5xl mx-auto mb-4 shadow-sm overflow-hidden">
              {pet.photo_url ? (
                <img src={pet.photo_url} alt={pet.name} className="w-full h-full object-cover" />
              ) : (
                TYPE_EMOJI[pet.type] || '🐾'
              )}
            </div>
            <h1 className="text-2xl font-bold text-slate-800 truncate">{pet.name}</h1>
            <p className="text-slate-400 text-sm mt-0.5">{pet.type || 'Hewan'}</p>

            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-medium mt-3 ${
              pet.gender === 'Jantan'
                ? 'bg-sky-50 border-sky-100 text-sky-600'
                : 'bg-pink-50 border-pink-100 text-pink-500'
            }`}>
              {pet.gender === 'Jantan' ? <Mars className="w-3.5 h-3.5" /> : <Venus className="w-3.5 h-3.5" />}
              {pet.gender || '—'}
            </span>
          </div>

          <div className="flex gap-2.5 mt-6 pt-5 border-t border-slate-100">
            <Link
              id="edit-pet-btn"
              to={`/pets/${pet.id}/edit`}
              className="flex-1 flex items-center justify-center gap-1.5 bg-orange-50 hover:bg-orange-100 border border-orange-200 text-orange-500 py-2.5 rounded-xl text-xs font-semibold transition-all"
            >
              <Pencil className="w-3.5 h-3.5" />
              Edit
            </Link>
            <button
              id="delete-pet-btn"
              onClick={() => setDeleteTarget({ type: 'pet', id: pet.id, name: pet.name })}
              className="flex-1 flex items-center justify-center gap-1.5 bg-red-50 hover:bg-red-100 border border-red-200 text-red-500 py-2.5 rounded-xl text-xs font-semibold transition-all"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Hapus
            </button>
          </div>
        </div>

        {/* Details Card */}
        <div className="md:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
            Informasi Detail
          </h3>
          <div>
            <InfoRow label="Jenis Hewan"      value={pet.type}                                     icon={PawPrint} />
            <InfoRow label="Ras / Breed"       value={pet.breed}                                    icon={Ruler}    />
            <InfoRow label="Umur"              value={pet.age    != null ? `${pet.age} tahun`  : null} icon={Calendar} />
            <InfoRow label="Berat"             value={pet.weight != null ? `${pet.weight} kg`  : null} icon={Weight}   />
            <InfoRow label="Ditambahkan pada"  value={formatDate(pet.created_at)}                   icon={Calendar} />
            <InfoRow label="Terakhir diperbarui" value={formatDate(pet.updated_at)}                icon={Calendar} />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Tab Header */}
        <div className="flex items-center justify-between px-5 border-b border-slate-100">
          <div className="flex gap-5">
            {[
              { id: 'schedules', label: `Jadwal Perawatan (${schedules.length})` },
              { id: 'notes',     label: `Catatan (${notes.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 text-sm font-medium border-b-2 transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'border-sky-500 text-sky-600 font-semibold'
                    : 'border-transparent text-slate-400 hover:text-slate-600'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div>
            {activeTab === 'schedules' ? (
              <button
                onClick={() => { setEditingSchedule(null); setIsScheduleOpen(true) }}
                className="flex items-center gap-1.5 bg-sky-500 hover:bg-sky-600 text-white px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shadow shadow-sky-500/20"
              >
                <Plus className="w-3.5 h-3.5" />
                Tambah Jadwal
              </button>
            ) : (
              <button
                onClick={() => { setEditingNote(null); setIsNoteOpen(true) }}
                className="flex items-center gap-1.5 bg-sky-500 hover:bg-sky-600 text-white px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shadow shadow-sky-500/20"
              >
                <Plus className="w-3.5 h-3.5" />
                Tambah Catatan
              </button>
            )}
          </div>
        </div>

        {/* Tab Panels */}
        <div className="p-5 min-h-48">
          {/* Schedules Tab */}
          {activeTab === 'schedules' && (
            <div>
              {schedulesLoading ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="w-6 h-6 text-sky-400 animate-spin" />
                </div>
              ) : schedules.length === 0 ? (
                <div className="border border-dashed border-slate-200 rounded-2xl py-12 px-4 text-center bg-slate-50">
                  <Calendar className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-500 text-sm font-medium">Belum ada jadwal perawatan</p>
                  <p className="text-slate-400 text-xs mt-1">Buat jadwal baru untuk memantau perawatan.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {schedules.map((item) => {
                    const { datePart, timePart } = formatScheduleDateTime(item.date_time)
                    const isCompleted = item.status === 'completed'
                    return (
                      <div
                        key={item.id}
                        className={`flex items-start justify-between gap-4 p-4 border rounded-xl transition-all duration-200 ${
                          isCompleted
                            ? 'border-slate-100 bg-slate-50 opacity-70'
                            : 'border-slate-200 bg-white hover:border-sky-200 hover:shadow-sm'
                        }`}
                      >
                        {/* Status toggle + info */}
                        <div className="flex items-start gap-3">
                          <button
                            onClick={() => handleToggleSchedule(item.id, item.status)}
                            className="mt-0.5 shrink-0 transition-colors"
                            title={isCompleted ? 'Tandai belum selesai' : 'Tandai selesai'}
                          >
                            {isCompleted ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                            ) : (
                              <Circle className="w-5 h-5 text-slate-300 hover:text-sky-400" />
                            )}
                          </button>
                          <div>
                            <p className={`text-sm font-semibold leading-snug ${isCompleted ? 'line-through text-slate-400' : 'text-slate-700'}`}>
                              {item.activity}
                            </p>
                            {item.notes && (
                              <p className="text-slate-400 text-xs mt-1 whitespace-pre-wrap max-w-md">
                                {item.notes}
                              </p>
                            )}
                            <div className="flex items-center gap-1.5 text-slate-400 text-xs mt-2">
                              <Clock className="w-3.5 h-3.5" />
                              <span>{datePart} — {timePart}</span>
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => { setEditingSchedule(item); setIsScheduleOpen(true) }}
                            className="text-slate-400 hover:text-orange-500 p-1.5 rounded-lg hover:bg-orange-50 transition-all"
                            title="Edit jadwal"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleteTarget({ type: 'schedule', id: item.id, name: item.activity })}
                            className="text-slate-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 transition-all"
                            title="Hapus jadwal"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* Notes Tab */}
          {activeTab === 'notes' && (
            <div>
              {notesLoading ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="w-6 h-6 text-sky-400 animate-spin" />
                </div>
              ) : notes.length === 0 ? (
                <div className="border border-dashed border-slate-200 rounded-2xl py-12 px-4 text-center bg-slate-50">
                  <FileText className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-500 text-sm font-medium">Belum ada catatan</p>
                  <p className="text-slate-400 text-xs mt-1">Buat catatan baru untuk mendokumentasikan kondisi hewan.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {notes.map((item) => (
                    <div
                      key={item.id}
                      className="bg-white hover:shadow-sm border border-slate-200 hover:border-sky-200 rounded-xl p-4 transition-all duration-200 flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <h4 className="text-slate-700 text-sm font-semibold truncate flex items-center gap-1.5">
                            <FileText className="w-4 h-4 text-sky-400 shrink-0" />
                            {item.title}
                          </h4>
                          <div className="flex gap-0.5 shrink-0">
                            <button
                              onClick={() => { setEditingNote(item); setIsNoteOpen(true) }}
                              className="text-slate-400 hover:text-orange-500 p-1 rounded-md hover:bg-orange-50 transition-all"
                              title="Edit catatan"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => setDeleteTarget({ type: 'note', id: item.id, name: item.title })}
                              className="text-slate-400 hover:text-red-500 p-1 rounded-md hover:bg-red-50 transition-all"
                              title="Hapus catatan"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <p className="text-slate-500 text-xs leading-relaxed whitespace-pre-wrap">
                          {item.content}
                        </p>
                      </div>

                      <p className="text-slate-300 text-xs border-t border-slate-100 pt-2.5">
                        Dibuat: {formatNoteDate(item.created_at)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={!!deleteTarget}
        petName={deleteTarget?.name}
        isLoading={isMutationDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
        title={
          deleteTarget?.type === 'pet'
            ? 'Hapus Hewan Peliharaan?'
            : deleteTarget?.type === 'schedule'
            ? 'Hapus Jadwal Perawatan?'
            : 'Hapus Catatan?'
        }
        description={
          deleteTarget?.type === 'pet' ? undefined : (
            <>
              Anda akan menghapus{' '}
              <span className="text-slate-800 font-semibold">"{deleteTarget?.name}"</span> secara permanen.
              Tindakan ini tidak dapat dibatalkan.
            </>
          )
        }
      />

      <ScheduleModal
        isOpen={isScheduleOpen}
        onClose={() => { setIsScheduleOpen(false); setEditingSchedule(null) }}
        onSubmit={handleScheduleSubmit}
        defaultValues={editingSchedule}
        isLoading={createScheduleMutation.isPending || updateScheduleMutation.isPending}
      />

      <NoteModal
        isOpen={isNoteOpen}
        onClose={() => { setIsNoteOpen(false); setEditingNote(null) }}
        onSubmit={handleNoteSubmit}
        defaultValues={editingNote}
        isLoading={createNoteMutation.isPending || updateNoteMutation.isPending}
      />
    </div>
  )
}
