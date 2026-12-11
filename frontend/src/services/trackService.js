import api from './api'
import { fetchWithCache, invalidateCache } from '../utils/dataCache'

export const addFoodToTrack = async ({ foodId, date }) => {
  const { data } = await api.post('/addfoodTrack', { foodId, date })
  invalidateCache('track:')
  return data
}

export const getMyTrackHistory = async (userId) => {
  return fetchWithCache(`track:history:${userId}`, async () => {
    const { data } = await api.get(`/mytrack/${userId}`)
    return data
  }, 60_000)
}

export const getMyTrackByDate = async (userId, date) => {
  return fetchWithCache(`track:date:${userId}:${date}`, async () => {
    const { data } = await api.get(`/mytrack/${userId}/${encodeURIComponent(date)}`)
    return data
  }, 60_000)
}

export const deleteTrackEntry = async (trackId) => {
  const { data } = await api.delete(`/mytrack/${trackId}`)
  invalidateCache('track:')
  return data
}
