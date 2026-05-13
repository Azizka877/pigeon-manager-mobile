import { pigeonsApi, pigeonEventsApi } from '@/api/client'
import type { Pigeon, PigeonEvent } from '@/types'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'


export function usePigeons() {
  return useQuery<Pigeon[]>({
    queryKey: ['pigeons'],
    queryFn: async () => {
      const { data } = await pigeonsApi.list()
      return data.results || []
    },
    staleTime: 30000,
  })
}

export function usePigeon(id: string) {
  return useQuery({
    queryKey: ['pigeons', id],
    queryFn: async () => {
      const { data } = await pigeonsApi.get(id)
      return data
    },
    enabled: !!id,
  })
}

export function usePigeonEvents(pigeonId: string) {
  return useQuery<PigeonEvent[]>({
    queryKey: ['pigeons', pigeonId, 'events'],
    queryFn: async () => {
      const { data } = await pigeonEventsApi.list(pigeonId)
      return data.results || []
    },
    enabled: !!pigeonId,
  })
}



export function useCreatePigeon() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (pigeonData: Partial<Pigeon>) => {
      const { data } = await pigeonsApi.create(pigeonData)
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pigeons'] })
    },
  })
}

export function useUpdatePigeon() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Pigeon> }) => {
      const response = await pigeonsApi.update(id, data)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pigeons'] })
    },
  })
}

export function useDeletePigeon() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      await pigeonsApi.delete(id)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pigeons'] })
    },
  })
}