import { create } from 'zustand'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { authApi } from '@/api/client'
import type { User } from '@/types'

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (username: string, password: string) => Promise<void>
  logout: () => Promise<void>
  fetchUser: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,

  login: async (username, password) => {
    set({ isLoading: true })
    try {
      const { data: tokens } = await authApi.login(username, password)
      await AsyncStorage.setItem('access_token', tokens.access)
      await AsyncStorage.setItem('refresh_token', tokens.refresh)
      
      const { data: user } = await authApi.getMe()
      set({ user, isAuthenticated: true, isLoading: false })
    } catch (error) {
      set({ isLoading: false })
      throw error
    }
  },

  logout: async () => {
    await AsyncStorage.multiRemove(['access_token', 'refresh_token'])
    set({ user: null, isAuthenticated: false })
  },

  fetchUser: async () => {
    const token = await AsyncStorage.getItem('access_token')
    if (!token) {
      set({ user: null, isAuthenticated: false })
      return
    }

    set({ isLoading: true })
    try {
      const { data: user } = await authApi.getMe()
      set({ user, isAuthenticated: true, isLoading: false })
    } catch (error) {
      await AsyncStorage.multiRemove(['access_token', 'refresh_token'])
      set({ user: null, isAuthenticated: false, isLoading: false })
    }
  },
}))