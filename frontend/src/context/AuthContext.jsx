import { createContext, useCallback, useEffect, useState } from 'react'
import { fetchCurrentUser, loginUser, registerUser } from '../services/authService'
import { invalidateCache } from '../utils/dataCache'
import {
  clearStoredToken,
  decodeToken,
  getStoredToken,
  isTokenExpired,
  setStoredToken
} from '../utils/jwt'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getStoredToken())
  const [user, setUser] = useState(() => {
    const initialToken = getStoredToken()
    if (!initialToken || isTokenExpired(initialToken)) return null
    return decodeToken(initialToken)
  })
  const [loading, setLoading] = useState(false)
  const [authMessage, setAuthMessage] = useState(null)

  const logout = useCallback((reason = null) => {
    clearStoredToken()
    invalidateCache()
    setToken(null)
    setUser(null)
    if (reason) {
      setAuthMessage({ type: 'warning', text: reason })
    }
  }, [])

  const refreshUser = useCallback(async () => {
    const activeToken = getStoredToken()
    if (!activeToken || isTokenExpired(activeToken)) {
      logout()
      setLoading(false)
      return null
    }

    try {
      const profile = await fetchCurrentUser()
      setUser({
        id: profile._id,
        role: profile.role,
        email: profile.email,
        name: profile.name,
        age: profile.age,
        height: profile.height,
        weight: profile.weight,
        external_medicine: profile.external_medicine,
        createdAt: profile.createdAt
      })
      return profile
    } catch {
      logout()
      return null
    } finally {
      setLoading(false)
    }
  }, [logout])

  useEffect(() => {
    refreshUser()
  }, [refreshUser])

  useEffect(() => {
    const handleExpired = (event) => {
      logout(event?.detail || 'Your session has expired. Please login again.')
    }
    const handleForbidden = (event) => {
      setAuthMessage({
        type: 'error',
        text: event?.detail || 'You do not have permission to access this resource.'
      })
    }

    window.addEventListener('nutrify:auth-expired', handleExpired)
    window.addEventListener('nutrify:forbidden', handleForbidden)
    return () => {
      window.removeEventListener('nutrify:auth-expired', handleExpired)
      window.removeEventListener('nutrify:forbidden', handleForbidden)
    }
  }, [logout])

  const login = async (credentials) => {
    setAuthMessage(null)
    const res = await loginUser(credentials)
    const jwtToken = res?.Token
    if (!jwtToken) {
      throw new Error('Authentication token was not returned by server')
    }
    setStoredToken(jwtToken)
    setToken(jwtToken)

    const decoded = decodeToken(jwtToken)
    setUser(decoded)

    fetchCurrentUser()
      .then((profile) => {
        setUser({
          id: profile._id,
          role: profile.role,
          email: profile.email,
          name: profile.name,
          age: profile.age,
          height: profile.height,
          weight: profile.weight,
          external_medicine: profile.external_medicine,
          createdAt: profile.createdAt
        })
      })
      .catch(() => {})

    return decoded
  }

  const register = async (formData) => {
    setAuthMessage(null)
    const { role: _ignored, ...safePayload } = formData
    return registerUser(safePayload)
  }

  const clearAuthMessage = () => setAuthMessage(null)

  const value = {
    token,
    user,
    loading,
    authMessage,
    clearAuthMessage,
    login,
    register,
    logout,
    refreshUser,
    isAuthenticated: Boolean(token && user && !isTokenExpired(token)),
    isAdmin: user?.role === 'admin'
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
