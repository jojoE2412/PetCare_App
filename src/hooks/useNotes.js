import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  fetchNotes,
  createNote,
  updateNote,
  deleteNote,
} from '../services/notesService'

export const NOTES_QUERY_KEY = 'notes'

/** Fetch semua catatan untuk petId tertentu */
export function useNotes(petId) {
  return useQuery({
    queryKey: [NOTES_QUERY_KEY, petId],
    queryFn: () => fetchNotes(petId),
    enabled: !!petId,
  })
}

/** Mutasi: tambah catatan baru */
export function useCreateNote(petId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createNote,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [NOTES_QUERY_KEY, petId] })
    },
  })
}

/** Mutasi: update catatan */
export function useUpdateNote(petId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => updateNote(id, data),
    onSuccess: (updatedNote) => {
      queryClient.invalidateQueries({ queryKey: [NOTES_QUERY_KEY, petId] })
      queryClient.setQueryData([NOTES_QUERY_KEY, petId], (oldData) => {
        if (!oldData) return [updatedNote]
        return oldData.map((item) => (item.id === updatedNote.id ? updatedNote : item))
      })
    },
  })
}

/** Mutasi: hapus catatan */
export function useDeleteNote(petId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteNote,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [NOTES_QUERY_KEY, petId] })
    },
  })
}
