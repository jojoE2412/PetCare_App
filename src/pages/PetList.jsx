import { useState, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Plus, Search, SlidersHorizontal, Heart, Pencil, Trash2,
  PawPrint, RefreshCw, X,
} from 'lucide-react'
import { usePets, useDeletePet } from '../hooks/usePets'
import DeleteConfirmModal from '../components/DeleteConfirmModal'
import { useToast } from '../components/Toast'

const PET_TYPES = ['Semua', 'Anjing', 'Kucing', 'Kelinci', 'Burung', 'Ikan', 'Hamster', 'Reptil', 'Lainnya']

const TYPE_EMOJI = {
  Anjing: '🐶', Kucing: '🐱', Kelinci: '🐰', Burung: '🐦',
  Ikan: '🐟', Hamster: '🐹', Reptil: '🦎', Lainnya: '🐾',
}

function PetCard({ pet, onEdit, onDelete }) {
  return (
    <div className="group bg-white hover:shadow-md border border-slate-200 hover:border-sky-200 rounded-2xl p-5 transition-all duration-200 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-slate-100 border border-slate-200 rounded-xl flex items-center justify-center text-2xl shrink-0 overflow-hidden">
            {pet.photo_url ? (
              <img src={pet.photo_url} alt={pet.name} className="w-full h-full object-cover" />
            ) : (
              TYPE_EMOJI[pet.type] || '🐾'
            )}
          </div>
          <div>
            <h3 className="text-slate-800 font-semibold text-base leading-tight">{pet.name}</h3>
            <p className="text-slate-400 text-xs mt-0.5">{pet.type || '—'}</p>
          </div>
        </div>
        <span className={`text-xs font-medium px-2.5 py-1 rounded-full shrink-0 ${
          pet.gender === 'Jantan'
            ? 'bg-sky-50 text-sky-600 border border-sky-100'
            : 'bg-pink-50 text-pink-500 border border-pink-100'
        }`}>
          {pet.gender === 'Jantan' ? '♂' : '♀'} {pet.gender || '—'}
        </span>
      </div>

      {/* Info grid */}
      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          { label: 'Ras',   value: pet.breed  ?? '—' },
          { label: 'Umur',  value: pet.age    != null ? `${pet.age} thn`  : '—' },
          { label: 'Berat', value: pet.weight != null ? `${pet.weight} kg` : '—' },
        ].map(({ label, value }) => (
          <div key={label} className="bg-slate-50 border border-slate-100 rounded-xl py-2 px-1">
            <p className="text-slate-400 text-[10px] font-medium">{label}</p>
            <p className="text-slate-700 text-sm font-semibold mt-0.5 truncate">{value}</p>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="flex gap-2 mt-auto pt-1 border-t border-slate-100">
        <Link
          to={`/pets/${pet.id}`}
          className="flex-1 flex items-center justify-center gap-1.5 text-slate-400 hover:text-sky-600 hover:bg-sky-50 py-2 rounded-xl text-xs font-medium transition-all"
        >
          <Heart className="w-3.5 h-3.5" />
          Detail
        </Link>
        <button
          onClick={() => onEdit(pet.id)}
          className="flex-1 flex items-center justify-center gap-1.5 text-slate-400 hover:text-orange-500 hover:bg-orange-50 py-2 rounded-xl text-xs font-medium transition-all"
        >
          <Pencil className="w-3.5 h-3.5" />
          Edit
        </button>
        <button
          onClick={() => onDelete(pet)}
          className="flex-1 flex items-center justify-center gap-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 py-2 rounded-xl text-xs font-medium transition-all"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Hapus
        </button>
      </div>
    </div>
  )
}

function EmptyState({ search, filter, onReset }) {
  const hasFilter = search || filter !== 'Semua'
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-20 h-20 bg-sky-50 rounded-full flex items-center justify-center mb-4 border border-sky-100">
        <PawPrint className="w-9 h-9 text-sky-300" />
      </div>
      {hasFilter ? (
        <>
          <h3 className="text-slate-700 font-semibold text-lg mb-2">Tidak ada hasil</h3>
          <p className="text-slate-400 text-sm mb-5">
            Tidak ada hewan yang cocok dengan pencarian Anda.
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
          <h3 className="text-slate-700 font-semibold text-lg mb-2">Belum ada hewan</h3>
          <p className="text-slate-400 text-sm mb-6">
            Mulai tambahkan hewan peliharaan pertama Anda!
          </p>
          <Link
            to="/pets/add"
            className="flex items-center gap-2 bg-sky-500 hover:bg-sky-600 text-white font-semibold px-5 py-2.5 rounded-xl transition-all shadow-lg shadow-sky-500/20 text-sm"
          >
            <Plus className="w-4 h-4" />
            Tambah Hewan
          </Link>
        </>
      )}
    </div>
  )
}

export default function PetList() {
  const navigate = useNavigate()
  const toast = useToast()
  const { data: pets = [], isLoading, isError, error, refetch, isFetching } = usePets()
  const deleteMutation = useDeletePet()

  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('Semua')
  const [deleteTarget, setDeleteTarget] = useState(null)

  const filtered = useMemo(() => {
    return pets.filter((p) => {
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase())
      const matchType   = typeFilter === 'Semua' || p.type === typeFilter
      return matchSearch && matchType
    })
  }, [pets, search, typeFilter])

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await deleteMutation.mutateAsync(deleteTarget.id)
      toast({ type: 'success', title: 'Berhasil!', message: `"${deleteTarget.name}" telah dihapus.` })
      setDeleteTarget(null)
    } catch (err) {
      toast({ type: 'error', title: 'Gagal menghapus', message: err.message })
    }
  }

  return (
    <div className="animate-fade-up">
      {/* Page Header */}
      <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Hewan Peliharaan</h1>
          <p className="text-slate-400 text-sm mt-1">
            {pets.length > 0
              ? `${pets.length} hewan terdaftar`
              : 'Kelola semua hewan peliharaan Anda'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            title="Refresh"
            className="w-9 h-9 flex items-center justify-center text-slate-400 hover:text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-all"
          >
            <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin text-sky-500' : ''}`} />
          </button>
          <Link
            id="add-pet-btn"
            to="/pets/add"
            className="flex items-center gap-2 bg-sky-500 hover:bg-sky-600 text-white font-semibold px-4 py-2.5 rounded-xl transition-all shadow-lg shadow-sky-500/20 hover:shadow-sky-500/30 hover:-translate-y-0.5 text-sm"
          >
            <Plus className="w-4 h-4" />
            Tambah Hewan
          </Link>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            id="pet-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama hewan..."
            className="w-full bg-white border border-slate-200 hover:border-sky-300 focus:border-sky-400 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-700 placeholder-slate-400 outline-none focus:ring-2 focus:ring-sky-500/20 transition-all shadow-sm"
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

        {/* Type Filter */}
        <div className="relative">
          <SlidersHorizontal className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <select
            id="pet-type-filter"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="bg-white border border-slate-200 hover:border-sky-300 focus:border-sky-400 rounded-xl pl-9 pr-8 py-2.5 text-sm text-slate-700 outline-none focus:ring-2 focus:ring-sky-500/20 transition-all appearance-none cursor-pointer shadow-sm"
          >
            {PET_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <div className="relative">
            <div className="w-14 h-14 rounded-full border-4 border-sky-200 border-t-sky-500 animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <PawPrint className="w-5 h-5 text-sky-500" />
            </div>
          </div>
          <p className="text-slate-400 text-sm">Memuat data hewan...</p>
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center border border-red-100">
            <X className="w-7 h-7 text-red-400" />
          </div>
          <div>
            <p className="text-slate-700 font-semibold">Gagal memuat data</p>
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
          filter={typeFilter}
          onReset={() => { setSearch(''); setTypeFilter('Semua') }}
        />
      ) : (
        <>
          {(search || typeFilter !== 'Semua') && (
            <p className="text-slate-400 text-xs mb-4">
              Menampilkan {filtered.length} dari {pets.length} hewan
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((pet) => (
              <PetCard
                key={pet.id}
                pet={pet}
                onEdit={(id) => navigate(`/pets/${id}/edit`)}
                onDelete={(pet) => setDeleteTarget(pet)}
              />
            ))}
          </div>
        </>
      )}

      {/* Delete Modal */}
      <DeleteConfirmModal
        isOpen={!!deleteTarget}
        petName={deleteTarget?.name}
        isLoading={deleteMutation.isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
