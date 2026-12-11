import api from './api'
import { fetchWithCache } from '../utils/dataCache'

export const getAllFoods = async () => {
  return fetchWithCache('foods:all', async () => {
    const { data } = await api.get('/foods')
    return data
  }, 180_000)
}

export const searchFoodsByName = async (name) => {
  const trimmed = name.trim()
  const query = encodeURIComponent(trimmed)
  return fetchWithCache(`foods:search:${trimmed.toLowerCase()}`, async () => {
    const { data } = await api.get(`/foods/${query}`)
    return data
  }, 60_000)
}

export const getFoodById = async (id) => {
  return fetchWithCache(`foods:id:${id}`, async () => {
    const { data } = await api.get(`/foods/id/${id}`)
    return data
  }, 180_000)
}
