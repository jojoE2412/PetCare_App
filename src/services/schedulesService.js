import { supabase } from '../lib/supabase'

export async function fetchAllUserSchedules() {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  const { data, error } = await supabase
    .from('care_schedules')
    .select('*, pets(name, type, photo_url)')
    .eq('user_id', user.id)
    .order('date_time', { ascending: true })

  if (error) throw error

  // Resolve signed URLs for pet photos if available
  const { getSignedUrl } = await import('./petsService')
  const resolved = await Promise.all(
    (data ?? []).map(async (item) => {
      if (item.pets && item.pets.photo_url) {
        const signedUrl = await getSignedUrl(item.pets.photo_url)
        return {
          ...item,
          pets: {
            ...item.pets,
            photo_url: signedUrl,
          }
        }
      }
      return item
    })
  )

  return resolved
}

/** Fetch semua care schedules untuk pet tertentu */
export async function fetchSchedules(petId) {
  const { data, error } = await supabase
    .from('care_schedules')
    .select('*')
    .eq('pet_id', petId)
    .order('date_time', { ascending: true })

  if (error) throw error
  return data
}

/** Buat schedule baru */
export async function createSchedule(scheduleData) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Pengguna tidak terautentikasi')

  const { data, error } = await supabase
    .from('care_schedules')
    .insert([{ ...scheduleData, user_id: user.id }])
    .select()
    .single()

  if (error) throw error
  return data
}

/** Update schedule berdasarkan id */
export async function updateSchedule(id, scheduleData) {
  const { data, error } = await supabase
    .from('care_schedules')
    .update(scheduleData)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data
}

/** Hapus schedule berdasarkan id */
export async function deleteSchedule(id) {
  const { error } = await supabase
    .from('care_schedules')
    .delete()
    .eq('id', id)

  if (error) throw error
  return true
}

/** Toggle status schedule (pending <-> completed) */
export async function toggleScheduleStatus(id, currentStatus) {
  const nextStatus = currentStatus === 'completed' ? 'pending' : 'completed'
  const { data, error } = await supabase
    .from('care_schedules')
    .update({ status: nextStatus })
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data
}
