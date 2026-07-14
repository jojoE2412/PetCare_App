/* eslint-disable react/only-export-components */
import { createContext, useCallback, useContext, useState } from 'react'
import { CheckCircle2, XCircle, AlertCircle, Info, X } from 'lucide-react'

const ToastContext = createContext(null)

const STYLES = {
  success: {
    icon: CheckCircle2,
    iconColor: 'text-emerald-500',
    bg: 'bg-white',
    border: 'border-emerald-200',
    titleColor: 'text-slate-800',
    msgColor: 'text-slate-500',
    bar: 'bg-emerald-500',
  },
  error: {
    icon: XCircle,
    iconColor: 'text-red-500',
    bg: 'bg-white',
    border: 'border-red-200',
    titleColor: 'text-slate-800',
    msgColor: 'text-slate-500',
    bar: 'bg-red-500',
  },
  warning: {
    icon: AlertCircle,
    iconColor: 'text-orange-500',
    bg: 'bg-white',
    border: 'border-orange-200',
    titleColor: 'text-slate-800',
    msgColor: 'text-slate-500',
    bar: 'bg-orange-500',
  },
  info: {
    icon: Info,
    iconColor: 'text-sky-500',
    bg: 'bg-white',
    border: 'border-sky-200',
    titleColor: 'text-slate-800',
    msgColor: 'text-slate-500',
    bar: 'bg-sky-500',
  },
}

function ToastItem({ toast, onRemove }) {
  const s = STYLES[toast.type] || STYLES.info
  const Icon = s.icon

  return (
    <div
      className={`flex items-start gap-3 ${s.bg} ${s.border} border rounded-xl px-4 py-3.5 shadow-lg min-w-72 max-w-sm animate-slide-in relative overflow-hidden`}
    >
      {/* Left colored bar */}
      <div className={`absolute left-0 top-0 bottom-0 w-1 ${s.bar} rounded-l-xl`} />

      <Icon className={`w-5 h-5 ${s.iconColor} shrink-0 mt-0.5`} />
      <div className="flex-1 min-w-0">
        {toast.title && (
          <p className={`${s.titleColor} text-sm font-semibold leading-tight`}>{toast.title}</p>
        )}
        <p className={`text-sm leading-relaxed ${toast.title ? `${s.msgColor} mt-0.5` : s.iconColor}`}>
          {toast.message}
        </p>
      </div>
      <button
        onClick={() => onRemove(toast.id)}
        className="text-slate-300 hover:text-slate-500 transition-colors shrink-0 mt-0.5"
        aria-label="Tutup notifikasi"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  )
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const remove = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const toast = useCallback(
    ({ type = 'info', title, message, duration = 4000 }) => {
      const id = Date.now().toString()
      setToasts((prev) => [...prev, { id, type, title, message }])
      if (duration > 0) {
        setTimeout(() => remove(id), duration)
      }
    },
    [remove]
  )

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 pointer-events-none"
      >
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto">
            <ToastItem toast={t} onRemove={remove} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx.toast
}
