import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import MainLayout from './components/layout/MainLayout'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import PetList from './pages/PetList'
import AddPet from './pages/AddPet'
import EditPet from './pages/EditPet'
import PetDetail from './pages/PetDetail'
import Profile from './pages/Profile'
import Schedules from './pages/Schedules'
import { PawPrint } from 'lucide-react'

// Public Route: redirects authenticated users away from auth pages
function PublicRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f0f7ff] flex flex-col items-center justify-center gap-4">
        <div className="relative">
          <div className="w-16 h-16 rounded-full border-4 border-sky-200 border-t-sky-500 animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <PawPrint className="w-6 h-6 text-sky-500" />
          </div>
        </div>
        <p className="text-slate-400 text-sm animate-pulse">Memuat PetCare...</p>
      </div>
    )
  }

  if (user) return <Navigate to="/" replace />
  return children
}

// Wrap a page in MainLayout + ProtectedRoute
function ProtectedPage({ children }) {
  return (
    <ProtectedRoute>
      <MainLayout>
        {children}
      </MainLayout>
    </ProtectedRoute>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/login"    element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

        {/* Protected Routes */}
        <Route path="/"            element={<ProtectedPage><Dashboard /></ProtectedPage>} />
        <Route path="/pets"        element={<ProtectedPage><PetList /></ProtectedPage>} />
        <Route path="/pets/add"    element={<ProtectedPage><AddPet /></ProtectedPage>} />
        <Route path="/pets/:id"    element={<ProtectedPage><PetDetail /></ProtectedPage>} />
        <Route path="/pets/:id/edit" element={<ProtectedPage><EditPet /></ProtectedPage>} />
        <Route path="/profile"     element={<ProtectedPage><Profile /></ProtectedPage>} />
        <Route path="/schedules"   element={<ProtectedPage><Schedules /></ProtectedPage>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
