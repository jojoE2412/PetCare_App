import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { PawPrint } from 'lucide-react'

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-4">
        <div className="relative">
          <div className="w-16 h-16 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <PawPrint className="w-6 h-6 text-indigo-400" />
          </div>
        </div>
        <p className="text-slate-400 text-sm animate-pulse">Loading PetCare...</p>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return children
}
