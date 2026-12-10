import api from './api'

export const getAllFoods = async () => {
  const { data } = await api.get('/foods')
  return data
}

export const searchFoodsByName = async (name) => {
  const query = encodeURIComponent(name.trim())
  const { data } = await api.get(`/foods/${query}`)
  return data
}

export const getFoodById = async (id) => {
  const { data } = await api.get(`/foods/id/${id}`)
  return data
}
