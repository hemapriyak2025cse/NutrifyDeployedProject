const TOKEN_KEY = 'nutrify_token'

export const getStoredToken = () => localStorage.getItem(TOKEN_KEY)

export const setStoredToken = (token) => {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token)
  }
}

export const clearStoredToken = () => {
  localStorage.removeItem(TOKEN_KEY)
}

export const decodeToken = (token) => {
  if (!token || typeof token !== 'string') return null
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    )
    return JSON.parse(jsonPayload)
  } catch {
    return null
  }
}

export const isTokenExpired = (token) => {
  const payload = decodeToken(token)
  if (!payload) return true
  if (!payload.exp) return false
  const nowSeconds = Math.floor(Date.now() / 1000)
  return payload.exp <= nowSeconds
}
