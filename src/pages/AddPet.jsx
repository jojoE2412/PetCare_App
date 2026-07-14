import { useNavigate } from 'react-router-dom'
import { ArrowLeft, PawPrint } from 'lucide-react'
import PetForm from '../components/PetForm'
import { useCreatePet } from '../hooks/usePets'
import { useToast } from '../components/Toast'

export default function AddPet() {
  const navigate = useNavigate()
  const toast = useToast()
  const createMutation = useCreatePet()

  const handleSubmit = async (petData, photoFile) => {
    try {
      await createMutation.mutateAsync({ petData, photoFile })
      toast({
        type: 'success',
        title: 'Hewan ditambahkan!',
        message: `"${petData.name}" berhasil ditambahkan ke daftar.`,
      })
      navigate('/pets', { replace: true })
    } catch (err) {
      toast({
        type: 'error',
        title: 'Gagal menyimpan',
        message: err.message || 'Terjadi kesalahan, silakan coba lagi.',
      })
    }
  }

  return (
    <div className="animate-fade-up max-w-2xl mx-auto">
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-slate-400 hover:text-slate-700 text-sm font-medium mb-6 transition-colors group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
        Kembali
      </button>

      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <div className="w-12 h-12 bg-gradient-to-br from-sky-500 to-sky-600 rounded-2xl flex items-center justify-center shadow-lg shadow-sky-500/20">
          <PawPrint className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Tambah Hewan</h1>
          <p className="text-slate-400 text-sm mt-0.5">Isi data hewan peliharaan baru Anda</p>
        </div>
      </div>

      {/* Form Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <PetForm
          onSubmit={handleSubmit}
          isLoading={createMutation.isPending}
          submitLabel="Simpan Hewan"
        />
      </div>
    </div>
  )
}
