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

export const groupTracksByMealSlot = (tracks = []) => {
  const slots = {
    Breakfast: [],
    Lunch: [],
    Dinner: []
  }

  tracks.forEach((entry) => {
    if (!entry?.foodId) return
    const dt = entry.createdAt ? new Date(entry.createdAt) : null
    const hour = dt && !Number.isNaN(dt.getTime()) ? dt.getHours() : 12
    if (hour < 11) {
      slots.Breakfast.push(entry)
    } else if (hour < 16) {
      slots.Lunch.push(entry)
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
    bucket.calories += Number(food.calories) || 0
    bucket.protein += Number(food.protein) || 0
    bucket.carbs += Number(food.carbs) || 0
    bucket.fats += Number(food.fats) || 0
    bucket.meals += 1
  })

  return orderedKeys.map((item) => map.get(item.key))
}
