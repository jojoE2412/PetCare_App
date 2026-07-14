import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  fetchSchedules,
  createSchedule,
  updateSchedule,
  deleteSchedule,
  toggleScheduleStatus,
  fetchAllUserSchedules,
} from '../services/schedulesService'

export const SCHEDULES_QUERY_KEY = 'schedules'

/** Fetch semua schedules milik user saat ini (untuk dashboard & list global) */
export function useAllUserSchedules() {
  return useQuery({
    queryKey: ['all-user-schedules'],
    queryFn: fetchAllUserSchedules,
  })
}

/** Fetch semua schedules untuk petId tertentu */
export function useSchedules(petId) {
  return useQuery({
    queryKey: [SCHEDULES_QUERY_KEY, petId],
    queryFn: () => fetchSchedules(petId),
    enabled: !!petId,
  })
}

/** Mutasi: tambah schedule baru */
export function useCreateSchedule(petId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createSchedule,
    onSuccess: () => {
      if (petId) {
        queryClient.invalidateQueries({ queryKey: [SCHEDULES_QUERY_KEY, petId] })
      }
      queryClient.invalidateQueries({ queryKey: ['all-user-schedules'] })
    },
  })
}

/** Mutasi: update schedule */
export function useUpdateSchedule(petId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => updateSchedule(id, data),
    onSuccess: (updatedSchedule) => {
      if (petId) {
        queryClient.invalidateQueries({ queryKey: [SCHEDULES_QUERY_KEY, petId] })
        queryClient.setQueryData([SCHEDULES_QUERY_KEY, petId], (oldData) => {
          if (!oldData) return [updatedSchedule]
          return oldData.map((item) => (item.id === updatedSchedule.id ? updatedSchedule : item))
        })
      }
      queryClient.invalidateQueries({ queryKey: ['all-user-schedules'] })
    },
  })
}

/** Mutasi: hapus schedule */
export function useDeleteSchedule(petId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteSchedule,
    onSuccess: () => {
      if (petId) {
        queryClient.invalidateQueries({ queryKey: [SCHEDULES_QUERY_KEY, petId] })
      }
      queryClient.invalidateQueries({ queryKey: ['all-user-schedules'] })
    },
  })
}

/** Mutasi: toggle status */
export function useToggleScheduleStatus(petId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, currentStatus }) => toggleScheduleStatus(id, currentStatus),
    onSuccess: (updatedSchedule) => {
      if (petId) {
        queryClient.invalidateQueries({ queryKey: [SCHEDULES_QUERY_KEY, petId] })
        queryClient.setQueryData([SCHEDULES_QUERY_KEY, petId], (oldData) => {
          if (!oldData) return [updatedSchedule]
          return oldData.map((item) => (item.id === updatedSchedule.id ? updatedSchedule : item))
        })
      }
      queryClient.invalidateQueries({ queryKey: ['all-user-schedules'] })
    },
  })
}
