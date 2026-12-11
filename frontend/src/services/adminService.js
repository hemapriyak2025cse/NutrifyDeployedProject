import api from './api'
import { invalidateCache } from '../utils/dataCache'

export const getAdminStats = async () => {
  const { data } = await api.get('/admin/stats')
  return data
}

export const addNewFood = async (foodPayload) => {
  const { data } = await api.post('/addNewDish', foodPayload)
  invalidateCache('foods:')
  return data
}

export const updateFood = async (id, foodPayload) => {
  const { data } = await api.put(`/admin/foods/${id}`, foodPayload)
  invalidateCache('foods:')
  return data
}

export const deleteFood = async (id) => {
  const { data } = await api.delete(`/admin/foods/${id}`)
  invalidateCache('foods:')
  return data
}

export const getAdminActivityLogs = async ({ action, search } = {}) => {
  const params = {}
  if (action && action !== 'ALL') params.action = action
  if (search && search.trim()) params.search = search.trim()
  const { data } = await api.get('/admin/activity-logs', { params })
  return data
}

export const getAdminUsers = async () => {
  const { data } = await api.get('/admin/users')
  return data
}

export const getAdminTracks = async () => {
  const { data } = await api.get('/admin/tracks')
  return data
}
