import { PawPrint, Heart } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="bg-white border-t border-slate-200 mt-auto">
      <div className="max-w-5xl mx-auto px-4 py-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-gradient-to-br from-sky-500 to-sky-600 rounded-lg flex items-center justify-center shadow shadow-sky-500/20">
              <PawPrint className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="text-slate-700 font-bold text-sm">PetCare App</span>
              <p className="text-slate-400 text-[11px]">Manajemen Hewan Peliharaan</p>
            </div>
          </div>

          {/* Links */}
          <div className="flex items-center gap-5">
            <Link to="/" className="text-slate-400 hover:text-sky-500 text-xs transition-colors">Dashboard</Link>
            <Link to="/pets" className="text-slate-400 hover:text-sky-500 text-xs transition-colors">Hewan</Link>
            <Link to="/schedules" className="text-slate-400 hover:text-sky-500 text-xs transition-colors">Jadwal</Link>
            <Link to="/profile" className="text-slate-400 hover:text-sky-500 text-xs transition-colors">Profil</Link>
          </div>

          {/* Copyright */}
          <p className="text-slate-400 text-xs flex items-center gap-1">
            © {year} PetCare App. Dibuat dengan <Heart className="w-3 h-3 text-rose-400 fill-rose-400" />
          </p>
        </div>
      </div>
    </footer>
  )
}
