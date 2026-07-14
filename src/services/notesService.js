import { supabase } from '../lib/supabase'

/** Fetch semua catatan untuk pet tertentu */
export async function fetchNotes(petId) {
  const { data, error } = await supabase
    .from('notes')
    .select('*')
    .eq('pet_id', petId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

/** Buat catatan baru */
export async function createNote(noteData) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Pengguna tidak terautentikasi')

  const { data, error } = await supabase
    .from('notes')
    .insert([{ ...noteData, user_id: user.id }])
    .select()
    .single()

  if (error) throw error
  return data
}

/** Update catatan berdasarkan id */
export async function updateNote(id, noteData) {
  const { data, error } = await supabase
    .from('notes')
    .update(noteData)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data
}

/** Hapus catatan berdasarkan id */
export async function deleteNote(id) {
  const { error } = await supabase
    .from('notes')
    .delete()
    .eq('id', id)

  if (error) throw error
  return true
}
