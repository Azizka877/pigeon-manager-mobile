import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { sortiesApi } from '@/api/client'
import type { Sortie } from '@/types'

export function useSorties() {
  return useQuery({
    queryKey: ['sorties'],
    queryFn: async () => {
      const { data } = await sortiesApi.list()
      return (data.results || data) as Sortie[]
    },
    staleTime: 30000,
  })
}

export function useSortie(id: string) {
  return useQuery({
    queryKey: ['sorties', id],
    queryFn: async () => {
      const { data } = await sortiesApi.get(id)
      return data as Sortie
    },
    enabled: !!id,
  })
}

export function useCreateSortie() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (sortieData: Partial<Sortie>) => {
      const { data } = await sortiesApi.create(sortieData)
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sorties'] })
      queryClient.invalidateQueries({ queryKey: ['pigeons'] })
    },
  })
}

export function useUpdateSortie() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Sortie> }) => {
      const response = await sortiesApi.update(id, data)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sorties'] })
    },
  })
}

export function useDeleteSortie() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      await sortiesApi.delete(id)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sorties'] })
    },
  })
}