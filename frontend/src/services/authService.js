import api from './api'

export const registerUser = async (payload) => {
  const { data } = await api.post('/register', payload)
  return data
}

export const loginUser = async (credentials) => {
  const { data } = await api.post('/login', credentials)
  return data
}

export const fetchCurrentUser = async () => {
  const { data } = await api.get('/me')
  return data
}
