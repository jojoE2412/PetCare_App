import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil, Loader2, AlertCircle } from 'lucide-react'
import PetForm from '../components/PetForm'
import { usePet, useUpdatePet } from '../hooks/usePets'
import { useToast } from '../components/Toast'

export default function EditPet() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()

  const { data: pet, isLoading, isError, error } = usePet(id)
  const updateMutation = useUpdatePet()

  const handleSubmit = async (formData, photoFile, deletePhoto) => {
    try {
      await updateMutation.mutateAsync({
        id,
        data: formData,
        photoFile,
        deletePhoto,
        currentPhotoPath: pet?.photo_path,
      })
      toast({
        type: 'success',
        title: 'Perubahan disimpan!',
        message: `Data "${formData.name}" berhasil diperbarui.`,
      })
      navigate(`/pets/${id}`, { replace: true })
    } catch (err) {
      toast({
        type: 'error',
        title: 'Gagal menyimpan',
        message: err.message || 'Terjadi kesalahan, silakan coba lagi.',
      })
    }
  }

  const defaultValues = pet
    ? {
        name:      pet.name      ?? '',
        type:      pet.type      ?? '',
        breed:     pet.breed     ?? '',
        age:       pet.age       != null ? String(pet.age)    : '',
        weight:    pet.weight    != null ? String(pet.weight) : '',
        gender:    pet.gender    ?? '',
        photo_url: pet.photo_url ?? null,
      }
    : undefined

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
        <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-orange-500 rounded-2xl flex items-center justify-center shadow-lg shadow-orange-500/20">
          <Pencil className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Edit Hewan</h1>
          <p className="text-slate-400 text-sm mt-0.5">
            {pet ? `Mengedit data "${pet.name}"` : 'Memuat data...'}
          </p>
        </div>
      </div>

      {/* States */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-24 gap-3">
          <Loader2 className="w-8 h-8 text-sky-400 animate-spin" />
          <p className="text-slate-400 text-sm">Memuat data hewan...</p>
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
          <div className="w-14 h-14 bg-red-50 rounded-full flex items-center justify-center border border-red-100">
            <AlertCircle className="w-7 h-7 text-red-400" />
          </div>
          <div>
            <p className="text-slate-700 font-semibold">Data tidak ditemukan</p>
            <p className="text-slate-400 text-sm mt-1">{error?.message}</p>
          </div>
          <button
            onClick={() => navigate('/pets')}
            className="text-sky-500 hover:text-sky-600 text-sm font-medium transition-colors"
          >
            Kembali ke daftar
          </button>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <PetForm
            defaultValues={defaultValues}
            onSubmit={handleSubmit}
            isLoading={updateMutation.isPending}
            submitLabel="Simpan Perubahan"
          />
        </div>
      )}
    </div>
  )
}
