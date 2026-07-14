import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, Loader2, FileText, AlertCircle } from 'lucide-react'

const noteSchema = z.object({
  title: z.string().min(1, 'Judul catatan wajib diisi').max(100, 'Judul terlalu panjang'),
  content: z.string().min(1, 'Isi catatan wajib diisi'),
})

export default function NoteModal({ isOpen, onClose, onSubmit, defaultValues, isLoading }) {
  const isEdit = !!defaultValues

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(noteSchema),
    defaultValues: {
      title: '',
      content: '',
    },
  })

  useEffect(() => {
    if (isOpen) {
      if (defaultValues) {
        reset({
          title: defaultValues.title || '',
          content: defaultValues.content || '',
        })
      } else {
        reset({
          title: '',
          content: '',
        })
      }
    }
  }, [isOpen, defaultValues, reset])

  if (!isOpen) return null

  const handleFormSubmit = (data) => {
    onSubmit({
      title: data.title.trim(),
      content: data.content.trim(),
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
            <FileText className="w-5 h-5 text-sky-500" />
            {isEdit ? 'Edit Catatan' : 'Tambah Catatan'}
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
          {/* Judul Catatan */}
          <div className="space-y-1.5">
            <label htmlFor="note-title" className="block text-sm font-semibold text-slate-600">
              Judul *
            </label>
            <input
              id="note-title"
              type="text"
              placeholder="Contoh: Alergi Makanan, Riwayat Vaksin..."
              {...register('title')}
              className={`w-full bg-slate-50 border rounded-xl px-4 py-2.5 text-sm text-slate-700 placeholder-slate-400 outline-none transition-all duration-200 focus:ring-2 focus:bg-white ${
                errors.title ? 'border-red-300 focus:ring-red-500/20 focus:border-red-400' : 'border-slate-200 hover:border-slate-300 focus:ring-sky-500/20 focus:border-sky-400'
              }`}
            />
            {errors.title && (
              <p className="text-red-400 text-xs flex items-center gap-1 mt-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.title.message}
              </p>
            )}
          </div>

          {/* Isi Catatan */}
          <div className="space-y-1.5">
            <label htmlFor="note-content" className="block text-sm font-semibold text-slate-600">
              Isi Catatan *
            </label>
            <textarea
              id="note-content"
              rows={5}
              placeholder="Tulis detail catatan mengenai kondisi, alergi, resep dokter, berat badan, atau tips perawatan..."
              {...register('content')}
              className={`w-full bg-slate-50 border rounded-xl px-4 py-2.5 text-sm text-slate-700 placeholder-slate-400 outline-none transition-all duration-200 focus:ring-2 focus:bg-white resize-none ${
                errors.content ? 'border-red-300 focus:ring-red-500/20 focus:border-red-400' : 'border-slate-200 hover:border-slate-300 focus:ring-sky-500/20 focus:border-sky-400'
              }`}
            />
            {errors.content && (
              <p className="text-red-400 text-xs flex items-center gap-1 mt-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.content.message}
              </p>
            )}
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
