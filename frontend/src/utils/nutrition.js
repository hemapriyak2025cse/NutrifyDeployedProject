import { getTrackQuantity } from './userGoals'

export const getTodayIso = () => {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export const formatDateTime = (value) => {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export const formatDisplayDate = (isoDate) => {
  if (!isoDate) return ''
  const [y, m, d] = isoDate.split('-').map(Number)
  if (!y || !m || !d) return isoDate
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}

export const sumNutrition = (tracks = []) => {
  return tracks.reduce(
    (acc, entry) => {
      const food = entry?.foodId
      if (!food) return acc
      const mult = getTrackQuantity(entry._id).multiplier
      acc.calories += (Number(food.calories) || 0) * mult
      acc.protein += (Number(food.protein) || 0) * mult
      acc.carbs += (Number(food.carbs) || 0) * mult
      acc.fats += (Number(food.fats) || 0) * mult
      acc.fiber += (Number(food.fiber) || 0) * mult
      acc.sugar += (Number(food.sugar) || 0) * mult
      acc.sodium += (Number(food.sodium) || 0) * mult
      acc.potassium += (Number(food.potassium) || 0) * mult
      acc.vitaminC += (Number(food.vitaminC) || 0) * mult
      acc.calcium += (Number(food.calcium) || 0) * mult
      acc.iron += (Number(food.iron) || 0) * mult
      acc.items += 1
      return acc
    },
    {
      calories: 0,
      protein: 0,
      carbs: 0,
      fats: 0,
      fiber: 0,
      sugar: 0,
      sodium: 0,
      potassium: 0,
      vitaminC: 0,
      calcium: 0,
      iron: 0,
      items: 0
    }
  )
}

export const round1 = (num) => Math.round((Number(num) || 0) * 10) / 10
