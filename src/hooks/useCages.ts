import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { cagesApi } from '@/api/client'
import type { Cage } from '@/types'

export function useCages() {
  return useQuery({
    queryKey: ['cages'],
    queryFn: async () => {
      const { data } = await cagesApi.list()
      return (data.results || data) as Cage[]
    },
    staleTime: 30000,
  })
}

export function useCage(id: string) {
  return useQuery({
    queryKey: ['cages', id],
    queryFn: async () => {
      const { data } = await cagesApi.get(id)
      return data as Cage
    },
    enabled: !!id,
  })
}

export function useCreateCage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (cageData: Partial<Cage>) => {
      const { data } = await cagesApi.create(cageData)
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cages'] })
    },
  })
}

export function useUpdateCage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Cage> }) => {
      const response = await cagesApi.update(id, data)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cages'] })
    },
  })
}

export function useDeleteCage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      await cagesApi.delete(id)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cages'] })
    },
  })
}

export function useOccuperCage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ cageId, pigeonId, coupleId, type }: {
      cageId: string
      pigeonId?: string
      coupleId?: string
      type: 'seul' | 'couple'
    }) => {
      const { data } = await cagesApi.occuper(cageId, {
        pigeon: pigeonId,
        couple: coupleId,
        type_occupation: type,
      })
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cages'] })
    },
  })
}

export function useLibererCage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (cageId: string) => {
      await cagesApi.liberer(cageId)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cages'] })
    },
  })
}