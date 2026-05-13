import axios, { AxiosResponse } from 'axios'
import AsyncStorage from '@react-native-async-storage/async-storage'
import type { TokenResponse, User, Cage, PaginatedResponse, Pigeon, Couple,
   Reproduction, Sortie , ColombierConfig, Plan, Invoice, 
   PigeonEvent} from '@/types'
const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://pigeon-manager-back.onrender.com/api'

const apiClient = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Interceptor request — AsyncStorage au lieu de localStorage
apiClient.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('access_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Interceptor response — Navigation mobile au lieu de window.location
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true
      const refreshToken = await AsyncStorage.getItem('refresh_token')
      
      if (!refreshToken) {
        await AsyncStorage.multiRemove(['access_token', 'refresh_token'])
        // Pas de window.location en mobile — on laisse le store gérer
        return Promise.reject(error)
      }
      
      try {
        const { data } = await axios.post<TokenResponse>(
          `${API_URL}/token/refresh/`,
          { refresh: refreshToken }
        )
        await AsyncStorage.setItem('access_token', data.access)
        originalRequest.headers.Authorization = `Bearer ${data.access}`
        return apiClient(originalRequest)
      } catch (refreshError) {
        await AsyncStorage.multiRemove(['access_token', 'refresh_token'])
        return Promise.reject(refreshError)
      }
    }
    return Promise.reject(error)
  }
)

// === TES ENDPOINTS SONT IDENTIQUES AU WEB ===
export const authApi = {
  login: (username: string, password: string) =>
    apiClient.post('/token/', { username, password }),
  
  getMe: () => apiClient.get('/users/me/'),
}

export const pigeonsApi = {
  list: () => apiClient.get('/pigeons/'),
  get: (id: string) => apiClient.get(`/pigeons/${id}/`),
  create: (data: Partial<Pigeon>) => apiClient.post('/pigeons/', data),
  update: (id: string, data: Partial<Pigeon>) => apiClient.put(`/pigeons/${id}/`, data),
  delete: (id: string) => apiClient.delete(`/pigeons/${id}/`),
}

export const pigeonEventsApi = {
  list: (pigeonId: string) => apiClient.get(`/pigeons/${pigeonId}/events/`),
  create: (pigeonId: string, data: Partial<PigeonEvent>) => 
    apiClient.post(`/pigeons/${pigeonId}/events/`, data),
}



export const colombierApi = {
  getConfig: (): Promise<AxiosResponse<ColombierConfig>> => 
    apiClient.get('/colombier/config/'),
  
  updateConfig: (data: Partial<ColombierConfig>): Promise<AxiosResponse<ColombierConfig>> =>
    apiClient.patch('/colombier/config/', data),
}

// : Facturation API
export const billingApi = {
  getPlan: (): Promise<AxiosResponse<Plan>> => 
    apiClient.get('/billing/plan/'),
  
  getInvoices: (): Promise<AxiosResponse<PaginatedResponse<Invoice>>> =>
    apiClient.get('/billing/invoices/'),
}


// Cages API
export const cagesApi = {
  list: (): Promise<AxiosResponse<PaginatedResponse<Cage>>> => {
    console.log('📡 [cagesApi.list] Appel API...')
    return apiClient.get('/cages/')
  },
  create: (data: Partial<Cage>): Promise<AxiosResponse<Cage>> => apiClient.post('/cages/', data),
  get: (id: string): Promise<AxiosResponse<Cage>> => apiClient.get(`/cages/${id}/`),
  update: (id: string, data: Partial<Cage>): Promise<AxiosResponse<Cage>> => apiClient.put(`/cages/${id}/`, data),
  delete: (id: string): Promise<AxiosResponse<void>> => apiClient.delete(`/cages/${id}/`),
  occuper: (id: string, data: { pigeon?: string; couple?: string; type_occupation: 'seul' | 'couple' }): Promise<AxiosResponse> => 
    apiClient.post(`/cages/${id}/occuper/`, data),
  liberer: (id: string): Promise<AxiosResponse<void>> => apiClient.delete(`/cages/${id}/liberer/`),
}

// Couples API
export const couplesApi = {
  list: (): Promise<AxiosResponse<PaginatedResponse<Couple>>> => apiClient.get('/couples/'),
  create: (data: Partial<Couple>): Promise<AxiosResponse<Couple>> => apiClient.post('/couples/', data),
  get: (id: string): Promise<AxiosResponse<Couple>> => apiClient.get(`/couples/${id}/`),
  update: (id: string, data: Partial<Couple>): Promise<AxiosResponse<Couple>> => apiClient.put(`/couples/${id}/`, data),
  delete: (id: string): Promise<AxiosResponse<void>> => apiClient.delete(`/couples/${id}/`),
}



// ✅ AJOUTER SORTIES API
export const sortiesApi = {
  list: (): Promise<AxiosResponse<PaginatedResponse<Sortie>>> => apiClient.get('/sorties/'),
  create: (data: Partial<Sortie>): Promise<AxiosResponse<Sortie>> => apiClient.post('/sorties/', data),
  get: (id: string): Promise<AxiosResponse<Sortie>> => apiClient.get(`/sorties/${id}/`),
  update: (id: string, data: Partial<Sortie>): Promise<AxiosResponse<Sortie>> => apiClient.put(`/sorties/${id}/`, data),
  delete: (id: string): Promise<AxiosResponse<void>> => apiClient.delete(`/sorties/${id}/`),
}

// ✅ AJOUTER REPRODUCTIONS API
export const reproductionsApi = {
  list: (): Promise<AxiosResponse<PaginatedResponse<Reproduction>>> => apiClient.get('/reproductions/'),
  create: (data: Partial<Reproduction>): Promise<AxiosResponse<Reproduction>> => apiClient.post('/reproductions/', data),
  get: (id: string): Promise<AxiosResponse<Reproduction>> => apiClient.get(`/reproductions/${id}/`),
  update: (id: string, data: Partial<Reproduction>): Promise<AxiosResponse<Reproduction>> => apiClient.put(`/reproductions/${id}/`, data),
  delete: (id: string): Promise<AxiosResponse<void>> => apiClient.delete(`/reproductions/${id}/`),
}

// export const historiqueApi = {
//   list: (cageId: string): Promise<AxiosResponse<HistoriqueItem[]>> => 
//     apiClient.get(`/cages/${cageId}/historique/`),
  
//   create: (cageId: string, data: Partial<HistoriqueItem>): Promise<AxiosResponse<HistoriqueItem>> => 
//     apiClient.post(`/cages/${cageId}/historique/`, data),
// }


export default apiClient