import { getTodayIso } from './nutrition'

const DEFAULT_GOALS = {
  calorieGoal: 2000,
  proteinGoal: 100,
  carbsGoal: 250,
  fatsGoal: 65,
  waterGoalMl: 2000,
  stepsGoal: 8500
}

const DEFAULT_ACTIVITY = {
  steps: 0,
  caloriesBurned: 0
}

export const getUserGoals = (userId) => {
  if (!userId) return DEFAULT_GOALS
  try {
    const raw = localStorage.getItem(`nutrify_goals_${userId}`)
    if (!raw) return DEFAULT_GOALS
    return { ...DEFAULT_GOALS, ...JSON.parse(raw) }
  } catch {
    return DEFAULT_GOALS
  }
}

export const saveUserGoals = (userId, nextGoals) => {
  if (!userId) return DEFAULT_GOALS
  const merged = { ...getUserGoals(userId), ...nextGoals }
  localStorage.setItem(`nutrify_goals_${userId}`, JSON.stringify(merged))
  return merged
}

export const getDailyHydrationMl = (userId, dateIso = getTodayIso()) => {
  if (!userId) return 0
  try {
    const raw = localStorage.getItem(`nutrify_water_${userId}_${dateIso}`)
    return raw ? Math.max(0, Number(raw) || 0) : 0
  } catch {
    return 0
  }
}

export const saveDailyHydrationMl = (userId, ml, dateIso = getTodayIso()) => {
  if (!userId) return 0
  const safeMl = Math.max(0, Math.min(8000, Number(ml) || 0))
  localStorage.setItem(`nutrify_water_${userId}_${dateIso}`, String(safeMl))
  return safeMl
}

export const getDailyActivity = (userId, dateIso = getTodayIso()) => {
  if (!userId) return DEFAULT_ACTIVITY
  try {
    const raw = localStorage.getItem(`nutrify_activity_${userId}_${dateIso}`)
    if (!raw) return DEFAULT_ACTIVITY
    return { ...DEFAULT_ACTIVITY, ...JSON.parse(raw) }
  } catch {
    return DEFAULT_ACTIVITY
  }
}

export const saveDailyActivity = (userId, activity, dateIso = getTodayIso()) => {
  if (!userId) return DEFAULT_ACTIVITY
  const merged = { ...getDailyActivity(userId, dateIso), ...activity }
  localStorage.setItem(`nutrify_activity_${userId}_${dateIso}`, JSON.stringify(merged))
  return merged
}

export const getGreetingByTime = () => {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good Morning'
  if (hour < 17) return 'Good Afternoon'
  return 'Good Evening'
}

export const MEAL_SLOTS = ['Breakfast', 'Lunch', 'Evening Snack', 'Dinner']

export const groupTracksByMealSlot = (tracks = []) => {
  const slots = {
    Breakfast: [],
    Lunch: [],
    'Evening Snack': [],
    Dinner: []
  }

  tracks.forEach((entry) => {
    if (!entry?.foodId) return
    const savedSlot = getTrackMealSlot(entry._id)
    if (savedSlot && slots[savedSlot]) {
      slots[savedSlot].push(entry)
      return
    }
    const dt = entry.createdAt ? new Date(entry.createdAt) : null
    const hour = dt && !Number.isNaN(dt.getTime()) ? dt.getHours() : 12
    if (hour >= 5 && hour < 11) {
      slots.Breakfast.push(entry)
    } else if (hour >= 11 && hour < 16) {
      slots.Lunch.push(entry)
    } else if (hour >= 16 && hour < 19) {
      slots['Evening Snack'].push(entry)
    } else {
      slots.Dinner.push(entry)
    }
  })

  return slots
}

export const buildDailyTrendFromHistory = (history = [], daysCount = 7) => {
  const map = new Map()
  const now = new Date()
  const orderedKeys = []

  for (let i = daysCount - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)
    const key = `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`
    const label = d.toLocaleDateString(undefined, { weekday: 'short' })
    const shortDate = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    orderedKeys.push({ key, label, shortDate })
    map.set(key, { key, label, shortDate, calories: 0, protein: 0, carbs: 0, fats: 0, meals: 0 })
  }

  history.forEach((entry) => {
    const food = entry?.foodId
    if (!food || !entry?.date) return
    const bucket = map.get(entry.date)
    if (!bucket) return
    const mult = getTrackQuantity(entry._id).multiplier
    bucket.calories += (Number(food.calories) || 0) * mult
    bucket.protein += (Number(food.protein) || 0) * mult
    bucket.carbs += (Number(food.carbs) || 0) * mult
    bucket.fats += (Number(food.fats) || 0) * mult
    bucket.meals += 1
  })

  return orderedKeys.map((item) => map.get(item.key))
}

export const getTrackQuantity = (trackId) => {
  if (!trackId) return { multiplier: 1, servings: 1 }
  try {
    const raw = localStorage.getItem(`nutrify_track_qty_${trackId}`)
    if (!raw) return { multiplier: 1, servings: 1 }
    const parsed = JSON.parse(raw)
    const multiplier = Math.max(0.1, Number(parsed.multiplier) || 1)
    return { multiplier, servings: multiplier }
  } catch {
    return { multiplier: 1, servings: 1 }
  }
}

export const saveTrackQuantity = (trackId, multiplier) => {
  if (!trackId) return 1
  const safe = Math.max(0.1, Math.min(50, Math.round((Number(multiplier) || 1) * 100) / 100))
  localStorage.setItem(
    `nutrify_track_qty_${trackId}`,
    JSON.stringify({ multiplier: safe, servings: safe })
  )
  return safe
}

export const removeTrackQuantity = (trackId) => {
  if (!trackId) return
  localStorage.removeItem(`nutrify_track_qty_${trackId}`)
  localStorage.removeItem(`nutrify_track_meal_${trackId}`)
}

export const getDefaultMealSlotByTime = () => {
  const hour = new Date().getHours()
  if (hour >= 5 && hour < 11) return 'Breakfast'
  if (hour >= 11 && hour < 16) return 'Lunch'
  if (hour >= 16 && hour < 19) return 'Evening Snack'
  return 'Dinner'
}

export const getTrackMealSlot = (trackId) => {
  if (!trackId) return null
  try {
    const val = localStorage.getItem(`nutrify_track_meal_${trackId}`)
    if (MEAL_SLOTS.includes(val)) return val
    return null
  } catch {
    return null
  }
}

export const saveTrackMealSlot = (trackId, mealSlot) => {
  if (!trackId) return
  if (MEAL_SLOTS.includes(mealSlot)) {
    localStorage.setItem(`nutrify_track_meal_${trackId}`, mealSlot)
  }
}
