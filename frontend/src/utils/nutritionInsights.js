import { round1 } from './nutrition'
import { getTrackQuantity } from './userGoals'

export const ACTIVITY_LEVELS = [
  { id: 'sedentary', label: 'Sedentary (Desk job)', factor: 1.2 },
  { id: 'light', label: 'Light (1–3 days/wk)', factor: 1.375 },
  { id: 'moderate', label: 'Moderate (3–5 days/wk)', factor: 1.55 },
  { id: 'active', label: 'Active (6–7 days/wk)', factor: 1.725 }
]

export const FITNESS_GOALS = [
  { id: 'cut', label: 'Fat Loss (-400 kcal)', offset: -400 },
  { id: 'maintain', label: 'Maintain Weight', offset: 0 },
  { id: 'gain', label: 'Lean Muscle (+300 kcal)', offset: 300 }
]

export const USER_PURPOSES = [
  {
    id: 'weight_loss',
    label: 'Weight Loss',
    shortLabel: 'Weight Loss',
    description: 'Low-calorie, high-fiber & filling foods',
    goalId: 'cut'
  },
  {
    id: 'muscle_gain',
    label: 'Muscle Gain',
    shortLabel: 'Muscle Gain',
    description: 'High-protein & energy-rich foods',
    goalId: 'gain'
  },
  {
    id: 'balanced',
    label: 'Balanced Diet',
    shortLabel: 'Balanced Diet',
    description: 'Well-rounded macros & micronutrients',
    goalId: 'maintain'
  },
  {
    id: 'heart_sugar',
    label: 'Heart & Sugar Care',
    shortLabel: 'Heart & Sugar',
    description: 'Low sugar, low sodium & high fiber',
    goalId: 'maintain'
  }
]

export const getUserPurpose = (user) => {
  const emailKey = user?.email ? `nutrify_purpose_email_${String(user.email).toLowerCase()}` : null
  const idKey = user?.id ? `nutrify_purpose_id_${user.id}` : null
  try {
    const val =
      (idKey && localStorage.getItem(idKey)) ||
      (emailKey && localStorage.getItem(emailKey)) ||
      'balanced'
    return USER_PURPOSES.some((p) => p.id === val) ? val : 'balanced'
  } catch {
    return 'balanced'
  }
}

export const saveUserPurpose = ({ id, email }, purposeId) => {
  if (!USER_PURPOSES.some((p) => p.id === purposeId)) return 'balanced'
  if (id) localStorage.setItem(`nutrify_purpose_id_${id}`, purposeId)
  if (email) localStorage.setItem(`nutrify_purpose_email_${String(email).toLowerCase()}`, purposeId)
  return purposeId
}

export const getPersonalizedFoodSuggestions = (foods = [], purposeId = 'balanced', limit = 6) => {
  if (!Array.isArray(foods) || foods.length === 0) return []

  const scored = foods.map((food) => {
    const cal = Number(food.calories) || 1
    const protein = Number(food.protein) || 0
    const fiber = Number(food.fiber) || 0
    const sugar = Number(food.sugar) || 0
    const sodium = Number(food.sodium) || 0
    const potassium = Number(food.potassium) || 0
    const vitC = Number(food.vitaminC) || 0
    const iron = Number(food.iron) || 0

    let score = 0
    let reason = 'Nutrient Dense'

    if (purposeId === 'weight_loss') {
      // High satiety (protein + fiber) per calorie, lower calories preferred
      score = ((protein * 3 + fiber * 4) / Math.max(40, cal)) * 100 - (cal > 380 ? 25 : 0)
      reason = fiber >= 3 ? `Filling • ${fiber}g fiber` : `${cal} kcal • Light`
    } else if (purposeId === 'muscle_gain') {
      score = protein * 4 + (cal >= 150 ? 15 : 0) - sugar * 0.4
      reason = `${protein}g Protein • ${cal} kcal`
    } else if (purposeId === 'heart_sugar') {
      score = fiber * 4 + potassium * 0.02 - sugar * 2.5 - sodium * 0.05
      reason = sugar <= 5 ? `Low Sugar (${sugar}g)` : `High Potassium`
    } else {
      // Balanced diet: protein + fiber + micronutrients
      score = protein * 2 + fiber * 3 + vitC * 0.2 + iron * 2 - (sugar > 20 ? 10 : 0)
      reason = `${protein}g P • ${fiber}g Fiber`
    }

    return { ...food, _matchScore: score, _reason: reason }
  })

  return scored.sort((a, b) => b._matchScore - a._matchScore).slice(0, limit)
}

export const calculateSmartTargets = ({
  weightKg = 65,
  heightCm = 170,
  age = 25,
  gender = 'neutral',
  activityId = 'moderate',
  goalId = 'maintain'
}) => {
  const w = Math.max(30, Number(weightKg) || 65)
  const h = Math.max(100, Number(heightCm) || 170)
  const a = Math.max(12, Number(age) || 25)

  // Mifflin-St Jeor equation (neutral uses -78 midpoint between +5 and -161)
  const genderConstant = gender === 'male' ? 5 : gender === 'female' ? -161 : -78
  const bmr = Math.round(10 * w + 6.25 * h - 5 * a + genderConstant)

  const activity = ACTIVITY_LEVELS.find((x) => x.id === activityId) || ACTIVITY_LEVELS[2]
  const goal = FITNESS_GOALS.find((x) => x.id === goalId) || FITNESS_GOALS[1]

  const tdee = Math.round(bmr * activity.factor)
  const calorieGoal = Math.max(1200, Math.round((tdee + goal.offset) / 10) * 10)

  // Balanced macro split: ~25% protein, ~48% carbs, ~27% fats
  const proteinGoal = Math.round((calorieGoal * 0.25) / 4)
  const carbsGoal = Math.round((calorieGoal * 0.48) / 4)
  const fatsGoal = Math.round((calorieGoal * 0.27) / 9)

  return { bmr, tdee, calorieGoal, proteinGoal, carbsGoal, fatsGoal }
}

export const MICRONUTRIENT_TARGETS = [
  { key: 'fiber', label: 'Dietary Fiber', target: 28, unit: 'g', mode: 'min' },
  { key: 'vitaminC', label: 'Vitamin C', target: 90, unit: 'mg', mode: 'min' },
  { key: 'calcium', label: 'Calcium', target: 1000, unit: 'mg', mode: 'min' },
  { key: 'iron', label: 'Iron', target: 18, unit: 'mg', mode: 'min' },
  { key: 'potassium', label: 'Potassium', target: 3500, unit: 'mg', mode: 'min' },
  { key: 'sugar', label: 'Sugar Limit', target: 50, unit: 'g', mode: 'max' },
  { key: 'sodium', label: 'Sodium Limit', target: 2300, unit: 'mg', mode: 'max' }
]

export const calculateNutritionScore = (totals, goals, waterMl = 0) => {
  if (!totals || totals.items === 0) {
    return { score: 0, label: 'No Meals Yet' }
  }

  const calRatio = totals.calories / Math.max(1, goals.calorieGoal)
  const calScore = calRatio <= 1 ? calRatio * 35 : Math.max(0, 35 - (calRatio - 1) * 45)

  const proteinRatio = Math.min(1, totals.protein / Math.max(1, goals.proteinGoal))
  const proteinScore = proteinRatio * 30

  const fiberRatio = Math.min(1, totals.fiber / 25)
  const fiberScore = fiberRatio * 15

  const waterRatio = Math.min(1, waterMl / Math.max(1, goals.waterGoalMl))
  const waterScore = waterRatio * 10

  const sugarPenalty = totals.sugar > 50 ? Math.min(10, ((totals.sugar - 50) / 50) * 10) : 0
  const sugarScore = 10 - sugarPenalty

  const score = Math.max(0, Math.min(100, Math.round(calScore + proteinScore + fiberScore + waterScore + sugarScore)))

  let label = 'Getting Started'
  if (score >= 85) label = 'Optimal Balance'
  else if (score >= 65) label = 'On Track'
  else if (score >= 40) label = 'Building Momentum'

  return { score, label }
}

export const exportTracksToCsv = (tracks = [], filename = 'nutrify-report.csv') => {
  const headers = [
    'Date',
    'Food Name',
    'Category',
    'Food Type',
    'Portion Multiplier',
    'Calories (kcal)',
    'Protein (g)',
    'Carbs (g)',
    'Fats (g)',
    'Fiber (g)',
    'Sugar (g)',
    'Sodium (mg)'
  ]

  const rows = tracks
    .filter((t) => t?.foodId)
    .map((t) => {
      const f = t.foodId
      const mult = getTrackQuantity(t._id).multiplier
      const safeName = `"${String(f.name || '').replace(/"/g, '""')}"`
      return [
        t.date || '',
        safeName,
        f.category || '',
        f.foodType || '',
        `${mult}x`,
        round1((Number(f.calories) || 0) * mult),
        round1((Number(f.protein) || 0) * mult),
        round1((Number(f.carbs) || 0) * mult),
        round1((Number(f.fats) || 0) * mult),
        round1((Number(f.fiber) || 0) * mult),
        round1((Number(f.sugar) || 0) * mult),
        round1((Number(f.sodium) || 0) * mult)
      ].join(',')
    })

  const csv = [headers.join(','), ...rows].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
