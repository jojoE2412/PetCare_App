import { supabase } from '../lib/supabase'

/** Generate signed URL untuk photo yang disimpan di storage private */
export async function getSignedUrl(path) {
  if (!path) return null
  const { data, error } = await supabase.storage
    .from('pet-images')
    .createSignedUrl(path, 3600) // valid for 1 hour

  if (error) {
    console.error('Error generating signed URL:', error)
    return null
  }
  return data.signedUrl
}

/** Fetch semua pets milik user yang sedang login */
export async function fetchPets() {
  const { data, error } = await supabase
    .from('pets')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error

  // Resolve semua photo_url menjadi signed URL secara async
  const resolvedPets = await Promise.all(
    data.map(async (pet) => {
      if (pet.photo_url) {
        const signedUrl = await getSignedUrl(pet.photo_url)
        return { ...pet, photo_url: signedUrl, photo_path: pet.photo_url }
      }
      return { ...pet, photo_path: null }
    })
  )

  return resolvedPets
}

/** Fetch satu pet berdasarkan id */
export async function fetchPetById(id) {
  const { data, error } = await supabase
    .from('pets')
    .select('*')
    .eq('id', id)
    .single()

  if (error) throw error

  if (data.photo_url) {
    const signedUrl = await getSignedUrl(data.photo_url)
    return { ...data, photo_url: signedUrl, photo_path: data.photo_url }
  }

  return { ...data, photo_path: null }
}

/** Tambah pet baru */
export async function createPet(petData) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Pengguna tidak terautentikasi')

  const { data, error } = await supabase
    .from('pets')
    .insert([{ ...petData, user_id: user.id }])
    .select()
    .single()

  if (error) throw error
  return data
}

/** Update pet berdasarkan id */
export async function updatePet(id, petData) {
  const { data, error } = await supabase
    .from('pets')
    .update(petData)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data
}

/** Hapus pet berdasarkan id beserta fotonya di Storage jika ada */
export async function deletePet(id) {
  // Ambil data pet dulu untuk mengecek apakah punya photo
  const pet = await fetchPetById(id)
  if (pet && pet.photo_path) {
    try {
      await supabase.storage.from('pet-images').remove([pet.photo_path])
    } catch (e) {
      console.error('Error removing pet photo from storage:', e)
    }
  }

  const { error } = await supabase
    .from('pets')
    .delete()
    .eq('id', id)

  if (error) throw error
  return true
}

/** Upload foto pet ke Storage */
export async function uploadPetPhoto(petId, file) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Pengguna tidak terautentikasi')

  const fileExt = file.name.split('.').pop()
  const fileName = `${petId}-${Date.now()}.${fileExt}`
  const filePath = `photos/${user.id}/${fileName}`

  // Upload file ke storage bucket private
  const { error: uploadError } = await supabase.storage
    .from('pet-images')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: true,
    })

  if (uploadError) throw uploadError

  // Simpan path storage di kolom photo_url pets
  const { data, error: updateError } = await supabase
    .from('pets')
    .update({ photo_url: filePath })
    .eq('id', petId)
    .select()
    .single()

  if (updateError) throw updateError

  const signedUrl = await getSignedUrl(filePath)
  return { ...data, photo_url: signedUrl, photo_path: filePath }
}

/** Hapus foto pet dari Storage */
export async function deletePetPhoto(petId, photoPath) {
  if (!photoPath) return null

  // Hapus dari Storage
  const { error: deleteStorageError } = await supabase.storage
    .from('pet-images')
    .remove([photoPath])

  if (deleteStorageError) {
    console.error('Error deleting file from storage:', deleteStorageError)
  }

  // Update DB kolom photo_url menjadi null
  const { data, error: updateError } = await supabase
    .from('pets')
    .update({ photo_url: null })
    .eq('id', petId)
    .select()
    .single()

  if (updateError) throw updateError
  return { ...data, photo_path: null }
}
