import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, Loader2, Calendar, AlertCircle } from 'lucide-react'

const scheduleSchema = z.object({
  activity: z.string().min(1, 'Aktivitas wajib diisi/dipilih'),
  customActivity: z.string().optional(),
  date_time: z.string().min(1, 'Tanggal & waktu wajib diisi'),
  notes: z.string().optional().or(z.literal('')),
}).refine((data) => {
  if (data.activity === 'Lainnya' && (!data.customActivity || data.customActivity.trim() === '')) {
    return false
  }
  return true
}, {
  message: 'Aktivitas kustom wajib diisi jika memilih Lainnya',
  path: ['customActivity'],
})

const ACTIVITIES = [
  'Makan',
  'Mandi',
  'Vaksin / Suntik',
  'Jalan-jalan',
  'Check-up Dokter',
  'Potong Kuku',
  'Pemberian Obat',
  'Lainnya',
]

// Convert ISO date string to YYYY-MM-DDTHH:mm format (local time zone)
function toLocalDatetimeLocal(isoString) {
  if (!isoString) return ''
  const date = new Date(isoString)
  const pad = (num) => String(num).padStart(2, '0')
  const YYYY = date.getFullYear()
  const MM = pad(date.getMonth() + 1)
  const DD = pad(date.getDate())
  const hh = pad(date.getHours())
  const mm = pad(date.getMinutes())
  return `${YYYY}-${MM}-${DD}T${hh}:${mm}`
}

export default function ScheduleModal({ isOpen, onClose, onSubmit, defaultValues, isLoading }) {
  const isEdit = !!defaultValues

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(scheduleSchema),
    defaultValues: {
      activity: '',
      customActivity: '',
      date_time: '',
      notes: '',
    },
  })

  const selectedActivity = watch('activity')

  useEffect(() => {
    if (isOpen) {
      if (defaultValues) {
        const isPreset = ACTIVITIES.includes(defaultValues.activity)
        reset({
          activity: isPreset ? defaultValues.activity : 'Lainnya',
          customActivity: isPreset ? '' : defaultValues.activity,
          date_time: toLocalDatetimeLocal(defaultValues.date_time),
          notes: defaultValues.notes || '',
        })
      } else {
        reset({
          activity: '',
          customActivity: '',
          date_time: '',
          notes: '',
        })
      }
    }
  }, [isOpen, defaultValues, reset])

  if (!isOpen) return null

  const handleFormSubmit = (data) => {
    const finalActivity = data.activity === 'Lainnya' ? data.customActivity.trim() : data.activity
    const dateISO = new Date(data.date_time).toISOString()
    onSubmit({
      activity: finalActivity,
      date_time: dateISO,
      notes: data.notes?.trim() || null,
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={!isLoading ? onClose : undefined} />

      {/* Panel */}
      <div className="relative bg-white border border-slate-200 rounded-2xl p-6 w-full max-w-md shadow-xl shadow-slate-300/40 animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-sky-500" />
            {isEdit ? 'Edit Jadwal Perawatan' : 'Tambah Jadwal Perawatan'}
          </h3>
          <button
            onClick={onClose}
            disabled={isLoading}
            className="text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4" noValidate>
          {/* Aktivitas */}
          <div className="space-y-1.5">
            <label htmlFor="schedule-activity" className="block text-sm font-semibold text-slate-600">
              Aktivitas *
            </label>
            <select
              id="schedule-activity"
              {...register('activity')}
              className={`w-full bg-slate-50 border rounded-xl px-4 py-2.5 text-sm text-slate-700 outline-none transition-all duration-200 focus:ring-2 focus:bg-white ${
                errors.activity ? 'border-red-300 focus:ring-red-500/20 focus:border-red-400' : 'border-slate-200 hover:border-slate-300 focus:ring-sky-500/20 focus:border-sky-400'
              }`}
            >
              <option value="" disabled>Pilih aktivitas...</option>
              {ACTIVITIES.map((act) => (
                <option key={act} value={act}>{act}</option>
              ))}
            </select>
            {errors.activity && (
              <p className="text-red-500 text-xs flex items-center gap-1 mt-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.activity.message}
              </p>
            )}
          </div>

          {/* Aktivitas Kustom (Lainnya) */}
          {selectedActivity === 'Lainnya' && (
            <div className="space-y-1.5">
              <label htmlFor="schedule-custom-activity" className="block text-sm font-semibold text-slate-600">
                Nama Aktivitas Kustom *
              </label>
              <input
                id="schedule-custom-activity"
                type="text"
                placeholder="Contoh: Potong Bulu, Terapi air..."
                {...register('customActivity')}
                className={`w-full bg-slate-50 border rounded-xl px-4 py-2.5 text-sm text-slate-700 placeholder-slate-400 outline-none transition-all duration-200 focus:ring-2 focus:bg-white ${
                  errors.customActivity ? 'border-red-300 focus:ring-red-500/20 focus:border-red-400' : 'border-slate-200 hover:border-slate-300 focus:ring-sky-500/20 focus:border-sky-400'
                }`}
              />
              {errors.customActivity && (
                <p className="text-red-400 text-xs flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {errors.customActivity.message}
                </p>
              )}
            </div>
          )}

          {/* Tanggal & Waktu */}
          <div className="space-y-1.5">
            <label htmlFor="schedule-datetime" className="block text-sm font-semibold text-slate-600">
              Tanggal & Waktu *
            </label>
            <input
              id="schedule-datetime"
              type="datetime-local"
              {...register('date_time')}
              className={`w-full bg-slate-50 border rounded-xl px-4 py-2.5 text-sm text-slate-700 outline-none transition-all duration-200 focus:ring-2 focus:bg-white ${
                errors.date_time ? 'border-red-300 focus:ring-red-500/20 focus:border-red-400' : 'border-slate-200 hover:border-slate-300 focus:ring-sky-500/20 focus:border-sky-400'
              }`}
            />
            {errors.date_time && (
              <p className="text-red-400 text-xs flex items-center gap-1 mt-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.date_time.message}
              </p>
            )}
          </div>

          {/* Keterangan */}
          <div className="space-y-1.5">
            <label htmlFor="schedule-notes" className="block text-sm font-semibold text-slate-600">
              Keterangan Tambahan
            </label>
            <textarea
              id="schedule-notes"
              rows={3}
              placeholder="Catatan porsi makan, resep obat, atau instruksi khusus..."
              {...register('notes')}
              className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 focus:border-sky-400 rounded-xl px-4 py-2.5 text-sm text-slate-700 placeholder-slate-400 outline-none focus:ring-2 focus:ring-sky-500/20 focus:bg-white transition-all resize-none"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-slate-300 text-slate-600 font-medium py-2.5 rounded-xl transition-all disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 bg-sky-500 hover:bg-sky-600 disabled:bg-sky-300 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 shadow shadow-sky-500/20"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                'Simpan'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
