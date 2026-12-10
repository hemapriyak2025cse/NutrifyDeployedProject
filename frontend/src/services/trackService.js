import api from './api'

export const addFoodToTrack = async ({ foodId, date }) => {
  const { data } = await api.post('/addfoodTrack', { foodId, date })
  return data
}

export const getMyTrackHistory = async (userId) => {
  const { data } = await api.get(`/mytrack/${userId}`)
  return data
}

export const getMyTrackByDate = async (userId, date) => {
  const { data } = await api.get(`/mytrack/${userId}/${encodeURIComponent(date)}`)
  return data
}

export const deleteTrackEntry = async (trackId) => {
  const { data } = await api.delete(`/mytrack/${trackId}`)
  return data
}
