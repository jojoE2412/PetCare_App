import { useEffect, useState, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2, AlertCircle, Camera, Trash2, Upload } from 'lucide-react'

const petSchema = z.object({
  name: z
    .string()
    .min(1, 'Nama hewan wajib diisi')
    .max(60, 'Nama terlalu panjang'),
  type: z
    .string()
    .min(1, 'Jenis hewan wajib dipilih'),
  breed: z
    .string()
    .max(60, 'Ras terlalu panjang')
    .optional()
    .or(z.literal('')),
  age: z
    .string()
    .optional()
    .refine((v) => !v || (!isNaN(Number(v)) && Number(v) >= 0 && Number(v) <= 100), {
      message: 'Umur harus angka antara 0–100',
    }),
  weight: z
    .string()
    .optional()
    .refine((v) => !v || (!isNaN(Number(v)) && Number(v) >= 0 && Number(v) <= 999), {
      message: 'Berat harus angka antara 0–999 kg',
    }),
  gender: z
    .string()
    .min(1, 'Jenis kelamin wajib dipilih'),
})

const PET_TYPES = ['Anjing', 'Kucing', 'Kelinci', 'Burung', 'Ikan', 'Hamster', 'Reptil', 'Lainnya']

const TYPE_EMOJI = {
  Anjing: '🐶', Kucing: '🐱', Kelinci: '🐰', Burung: '🐦',
  Ikan: '🐟', Hamster: '🐹', Reptil: '🦎', Lainnya: '🐾',
}

function FieldError({ error }) {
  if (!error) return null
  return (
    <p className="text-red-500 text-xs flex items-center gap-1 mt-1.5">
      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
      {error.message}
    </p>
  )
}

function FormField({ label, id, error, children }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-semibold text-slate-600">
        {label}
      </label>
      {children}
      <FieldError error={error} />
    </div>
  )
}

const inputClass = (hasError) =>
  `w-full bg-slate-50 border rounded-xl px-4 py-2.5 text-sm text-slate-700 placeholder-slate-400 outline-none transition-all duration-200 focus:ring-2 focus:bg-white ${
    hasError
      ? 'border-red-300 focus:ring-red-500/20 focus:border-red-400'
      : 'border-slate-200 hover:border-slate-300 focus:ring-sky-500/20 focus:border-sky-400'
  }`

export default function PetForm({ defaultValues, onSubmit, isLoading, submitLabel = 'Simpan' }) {
  // Photo states
  const [photoFile, setPhotoFile] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(null)
  const [deletePhoto, setDeletePhoto] = useState(false)
  const [photoError, setPhotoError] = useState(null)

  const fileInputRef = useRef(null)

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(petSchema),
    defaultValues: {
      name: '',
      type: '',
      breed: '',
      age: '',
      weight: '',
      gender: '',
      ...defaultValues,
    },
  })

  const selectedType = watch('type')

  // Sync default values saat edit (async load)
  useEffect(() => {
    if (defaultValues) {
      reset({ ...defaultValues })
      // Reset photo state
      setPhotoFile(null)
      setPhotoPreview(null)
      setDeletePhoto(false)
      setPhotoError(null)
    }
  }, [defaultValues, reset])

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validasi tipe file
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      setPhotoError('Hanya file .jpg, .jpeg, .png, dan .webp yang didukung.')
      return
    }

    // Validasi ukuran file (5 MB)
    const maxSizeBytes = 5 * 1024 * 1024
    if (file.size > maxSizeBytes) {
      setPhotoError('Ukuran file maksimal 5 MB.')
      return
    }

    setPhotoError(null)
    setPhotoFile(file)
    setPhotoPreview(URL.createObjectURL(file))
    setDeletePhoto(false)
  }

  const handleRemovePhoto = () => {
    setPhotoFile(null)
    setPhotoPreview(null)
    setDeletePhoto(true)
    setPhotoError(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const triggerFileSelect = () => {
    fileInputRef.current?.click()
  }

  const handleFormSubmit = (data) => {
    const payload = {
      name: data.name.trim(),
      type: data.type || null,
      breed: data.breed?.trim() || null,
      age: data.age !== '' && data.age !== undefined ? parseInt(data.age, 10) : null,
      weight: data.weight !== '' && data.weight !== undefined ? parseFloat(data.weight) : null,
      gender: data.gender || null,
    }
    onSubmit(payload, photoFile, deletePhoto)
  }

  // Menentukan gambar mana yang ditampilkan di preview
  const hasExistingPhoto = defaultValues?.photo_url && !deletePhoto
  const showImage = photoPreview || hasExistingPhoto
  const imageSrc = photoPreview || defaultValues?.photo_url

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} noValidate className="space-y-6">
      {/* Upload Widget */}
      <div className="flex flex-col items-center">
        <span className="text-sm font-semibold text-slate-600 mb-3 text-center">Foto Peliharaan</span>

        <div className="relative group">
          {/* Preview Container */}
          <div className="w-28 h-28 rounded-full border-2 border-slate-200 bg-slate-100 flex items-center justify-center overflow-hidden shadow-md transition-all group-hover:border-sky-300 relative">
            {showImage ? (
              <img
                src={imageSrc}
                alt="Preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-5xl select-none" role="img" aria-label="pet-placeholder">
                {TYPE_EMOJI[selectedType] || '🐾'}
              </span>
            )}

            {/* Hover Camera Overlay (jika sudah ada foto) */}
            {showImage && (
              <div
                onClick={triggerFileSelect}
                className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center cursor-pointer transition-all duration-200"
              >
                <Camera className="w-5 h-5 text-white" />
                <span className="text-xxs text-white font-medium mt-1">Ganti</span>
              </div>
            )}
          </div>

          {/* Quick Remove Button */}
          {showImage && (
            <button
              type="button"
              onClick={handleRemovePhoto}
              className="absolute -top-1 -right-1 bg-red-500/90 hover:bg-red-500 text-white p-1.5 rounded-full shadow-md transition-colors"
              title="Hapus foto"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Buttons */}
        {!showImage && (
          <button
            type="button"
            onClick={triggerFileSelect}
            className="mt-3 flex items-center gap-1.5 text-xs text-sky-500 hover:text-sky-600 font-semibold transition-colors"
          >
            <Upload className="w-3.5 h-3.5" />
            Pilih Foto
          </button>
        )}

        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept=".jpg,.jpeg,.png,.webp"
          className="hidden"
        />

        {photoError && (
          <p className="text-red-500 text-xs flex items-center gap-1 mt-2.5 text-center">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            {photoError}
          </p>
        )}
      </div>

      {/* Nama Hewan */}
      <FormField label="Nama Hewan *" id="pet-name" error={errors.name}>
        <input
          id="pet-name"
          type="text"
          placeholder="Contoh: Mochi"
          {...register('name')}
          className={inputClass(!!errors.name)}
        />
      </FormField>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {/* Jenis Hewan */}
        <FormField label="Jenis *" id="pet-type" error={errors.type}>
          <select
            id="pet-type"
            {...register('type')}
            className={`${inputClass(!!errors.type)} appearance-none cursor-pointer`}
          >
            <option value="" disabled>Pilih jenis...</option>
            {PET_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </FormField>

        {/* Ras */}
        <FormField label="Ras" id="pet-breed" error={errors.breed}>
          <input
            id="pet-breed"
            type="text"
            placeholder="Contoh: Golden Retriever"
            {...register('breed')}
            className={inputClass(!!errors.breed)}
          />
        </FormField>

        {/* Umur */}
        <FormField label="Umur (tahun)" id="pet-age" error={errors.age}>
          <input
            id="pet-age"
            type="number"
            min="0"
            max="100"
            placeholder="Contoh: 3"
            {...register('age')}
            className={inputClass(!!errors.age)}
          />
        </FormField>

        {/* Berat */}
        <FormField label="Berat (kg)" id="pet-weight" error={errors.weight}>
          <input
            id="pet-weight"
            type="number"
            step="0.1"
            min="0"
            max="999"
            placeholder="Contoh: 5.5"
            {...register('weight')}
            className={inputClass(!!errors.weight)}
          />
        </FormField>
      </div>

      {/* Jenis Kelamin */}
      <FormField label="Jenis Kelamin *" id="pet-gender" error={errors.gender}>
        <div className="flex gap-3">
          {['Jantan', 'Betina'].map((g) => (
            <label
              key={g}
              htmlFor={`gender-${g}`}
              className="flex-1 cursor-pointer"
            >
              <input
                id={`gender-${g}`}
                type="radio"
                value={g}
                {...register('gender')}
                className="peer sr-only"
              />
              <div className="flex items-center justify-center gap-2 border rounded-xl py-2.5 text-sm font-medium transition-all duration-200 peer-checked:bg-sky-50 peer-checked:border-sky-400 peer-checked:text-sky-600 border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-700">
                {g === 'Jantan' ? '♂' : '♀'} {g}
              </div>
            </label>
          ))}
        </div>
        <FieldError error={errors.gender} />
      </FormField>

      {/* Submit */}
      <div className="pt-2">
        <button
          id="pet-form-submit"
          type="submit"
          disabled={isLoading}
          className="w-full bg-sky-500 hover:bg-sky-600 disabled:bg-sky-300 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-all duration-200 shadow-lg shadow-sky-500/20 hover:shadow-sky-500/30 hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Menyimpan...
            </>
          ) : (
            submitLabel
          )}
        </button>
      </div>
    </form>
  )
}
