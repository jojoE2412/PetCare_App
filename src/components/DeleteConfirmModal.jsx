import { AlertTriangle, Loader2 } from 'lucide-react'

/**
 * Modal konfirmasi hapus
 * Props: isOpen, onConfirm, onCancel, petName, isLoading, title, description
 */
export default function DeleteConfirmModal({
  isOpen,
  onConfirm,
  onCancel,
  petName,
  isLoading,
  title = 'Hapus Hewan Peliharaan?',
  description,
}) {
  if (!isOpen) return null

  const displayDescription = description || (
    <>
      Anda akan menghapus{' '}
      <span className="text-slate-800 font-semibold">"{petName}"</span> secara permanen.
      Tindakan ini tidak dapat dibatalkan.
    </>
  )

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
        onClick={!isLoading ? onCancel : undefined}
      />

      {/* Modal Panel */}
      <div className="relative bg-white border border-slate-200 rounded-2xl p-6 w-full max-w-sm shadow-2xl shadow-slate-300/40 animate-scale-in">
        {/* Icon */}
        <div className="flex justify-center mb-4">
          <div className="w-14 h-14 bg-red-50 border border-red-100 rounded-full flex items-center justify-center">
            <AlertTriangle className="w-7 h-7 text-red-500" />
          </div>
        </div>

        {/* Content */}
        <h2
          id="delete-modal-title"
          className="text-slate-800 text-lg font-bold text-center mb-2"
        >
          {title}
        </h2>
        <p className="text-slate-400 text-sm text-center leading-relaxed mb-6">
          {displayDescription}
        </p>

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            id="delete-cancel-btn"
            onClick={onCancel}
            disabled={isLoading}
            className="flex-1 bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-slate-300 text-slate-600 font-medium py-2.5 rounded-xl transition-all duration-200 disabled:opacity-50"
          >
            Batal
          </button>
          <button
            id="delete-confirm-btn"
            onClick={onConfirm}
            disabled={isLoading}
            className="flex-1 bg-red-500 hover:bg-red-600 disabled:bg-red-300 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-xl transition-all duration-200 flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Menghapus...
              </>
            ) : (
              'Ya, Hapus'
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
