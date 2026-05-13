import { useMutation, useQueryClient } from '@tanstack/react-query'
import { authApi } from '@/api/client'
import { useAuthStore } from '@/stores/authStore'

export function useLogin() {
  const loginStore = useAuthStore((s) => s.login)
  
  return useMutation({
    mutationFn: async ({ username, password }: { username: string; password: string }) => {
      return loginStore(username, password)
    },
  })
}

export function useLogout() {
  const logoutStore = useAuthStore((s) => s.logout)
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async () => {
      await logoutStore()
      queryClient.clear()
    },
  })
}