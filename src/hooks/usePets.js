import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  fetchPets,
  fetchPetById,
  createPet,
  updatePet,
  deletePet,
  uploadPetPhoto,
  deletePetPhoto,
} from '../services/petsService'
import { supabase } from '../lib/supabase'

export const PETS_QUERY_KEY = ['pets']

/** Fetch semua pets */
export function usePets() {
  return useQuery({
    queryKey: PETS_QUERY_KEY,
    queryFn: fetchPets,
  })
}

/** Fetch satu pet by id */
export function usePet(id) {
  return useQuery({
    queryKey: [...PETS_QUERY_KEY, id],
    queryFn: () => fetchPetById(id),
    enabled: !!id,
  })
}

/** Mutasi: tambah pet beserta foto jika ada */
export function useCreatePet() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ petData, photoFile }) => {
      const createdPet = await createPet(petData)
      if (photoFile) {
        return await uploadPetPhoto(createdPet.id, photoFile)
      }
      return createdPet
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PETS_QUERY_KEY })
    },
  })
}

/** Mutasi: update pet beserta perubahan foto (tambah, ganti, hapus) */
export function useUpdatePet() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, data, photoFile, deletePhoto, currentPhotoPath }) => {
      // 1. Hapus foto lama jika diminta hapus
      if (deletePhoto && currentPhotoPath) {
        await deletePetPhoto(id, currentPhotoPath)
      }

      // 2. Update data teks
      let updatedPet = await updatePet(id, data)

      // 3. Upload foto baru jika ada
      if (photoFile) {
        // Hapus foto lama di Storage jika mengganti foto tanpa memicu tombol hapus terpisah
        if (currentPhotoPath && !deletePhoto) {
          try {
            await supabase.storage.from('pet-images').remove([currentPhotoPath])
          } catch (e) {
            console.error('Failed to clean up old photo from storage:', e)
          }
        }
        updatedPet = await uploadPetPhoto(id, photoFile)
      }

      // 4. Jika hanya menghapus foto, set status foto ke null
      if (deletePhoto && !photoFile) {
        updatedPet = { ...updatedPet, photo_url: null, photo_path: null }
      }

      return updatedPet
    },
    onSuccess: (updatedPet) => {
      queryClient.invalidateQueries({ queryKey: PETS_QUERY_KEY })
      queryClient.setQueryData([...PETS_QUERY_KEY, updatedPet.id], updatedPet)
    },
  })
}

/** Mutasi: hapus pet beserta fotonya */
export function useDeletePet() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deletePet,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PETS_QUERY_KEY })
    },
  })
}
