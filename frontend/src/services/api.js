import axios from 'axios'
import { clearStoredToken, getStoredToken, isTokenExpired } from '../utils/jwt'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:7878'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

api.interceptors.request.use(
  (config) => {
    const token = getStoredToken()
    if (token) {
      if (isTokenExpired(token)) {
        clearStoredToken()
        window.dispatchEvent(new CustomEvent('nutrify:auth-expired'))
        return Promise.reject(new Error('Session expired. Please login again.'))
      }
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status
    const requestUrl = error?.config?.url || ''
    const isAuthEndpoint = requestUrl.includes('/login') || requestUrl.includes('/register')

    if (status === 401 && !isAuthEndpoint) {
      clearStoredToken()
      window.dispatchEvent(
        new CustomEvent('nutrify:auth-expired', {
          detail: error?.response?.data?.message || 'Your session has expired. Please sign in again.'
        })
      )
    }

    if (status === 403) {
      window.dispatchEvent(
        new CustomEvent('nutrify:forbidden', {
          detail: error?.response?.data?.message || 'Access denied: insufficient permissions.'
        })
      )
    }

    return Promise.reject(error)
  }
)

export default api
