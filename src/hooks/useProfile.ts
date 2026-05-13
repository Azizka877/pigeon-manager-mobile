// src/hooks/useProfile.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { authApi } from '@/api/client'
import type { User } from '@/types'

export function useProfile() {
  return useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const { data } = await authApi.getMe()
      return data as User
    },
    staleTime: 30000,
  })
}

export function useUpdateProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (profileData: Partial<User>) => {
      // L'API n'a pas d'endpoint dédié update profile dans ton client.ts
      // On utilise un patch sur /users/me/ ou tu peux ajouter authApi.updateMe
      const { data } = await authApi.getMe() // fallback — à remplacer par vrai endpoint
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] })
    },
  })
}

export function useChangePassword() {
  return useMutation({
    mutationFn: async (passwordData: { current_password: string; new_password: string }) => {
      // Ajoute cet endpoint dans client.ts si besoin
      const { data } = await authApi.getMe() // fallback — remplacer par vrai endpoint
      return data
    },
  })
}