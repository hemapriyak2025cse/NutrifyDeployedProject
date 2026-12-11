import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Flame,
  Footprints,
  Utensils,
  Droplets,
  ArrowRight,
  Plus,
  Minus,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  ChevronRight,
  Search,
  Award,
  Sparkles
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { getAllFoods } from '../../services/foodService'
import { addFoodToTrack, getMyTrackByDate, getMyTrackHistory } from '../../services/trackService'
import { getTodayIso, round1, sumNutrition } from '../../utils/nutrition'
import { getFoodFallbackImage, getFoodImage } from '../../utils/foodImages'
import {
  USER_PURPOSES,
  calculateNutritionScore,
  getPersonalizedFoodSuggestions,
  getUserPurpose,
  saveUserPurpose
} from '../../utils/nutritionInsights'
import {
  MEAL_SLOTS,
  buildDailyTrendFromHistory,
  getDailyActivity,
  getDailyHydrationMl,
  getDefaultMealSlotByTime,
  getGreetingByTime,
  getTrackQuantity,
  getUserGoals,
  groupTracksByMealSlot,
  saveDailyActivity,
  saveDailyHydrationMl,
  saveTrackMealSlot,
  saveTrackQuantity
} from '../../utils/userGoals'
import CircularProgress from '../../components/common/CircularProgress'
import FoodDetailsModal from '../../components/common/FoodDetailsModal'
import {
  CalorieMiniAreaChart,
  WeeklyActivityAreaChart
} from '../../components/charts/NutritionCharts'

const HERO_BOWL_IMG =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=85'
const ZEN_STONES_IMG =
  'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=500&q=80'
const WATER_GLASS_IMG =
  'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?auto=format&fit=crop&w=400&q=80'

export default function UserDashboardPage() {
  const { user } = useAuth()
  const todayIso = getTodayIso()

  const [todayTracks, setTodayTracks] = useState([])
  const [historyTracks, setHistoryTracks] = useState([])
  const [catalogFoods, setCatalogFoods] = useState([])
  const [overviewPeriod, setOverviewPeriod] = useState('today') // 'today' | 'week'
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')
  const [selectedFood, setSelectedFood] = useState(null)
  const [addingId, setAddingId] = useState(null)

  const [goals, setGoals] = useState(() => getUserGoals(user?.id))
  const [waterMl, setWaterMl] = useState(() => getDailyHydrationMl(user?.id, todayIso))
  const [activity, setActivity] = useState(() => getDailyActivity(user?.id, todayIso))
  const [purposeId, setPurposeId] = useState(() => getUserPurpose(user))

  useEffect(() => {
    setGoals(getUserGoals(user?.id))
    setWaterMl(getDailyHydrationMl(user?.id, todayIso))
    setActivity(getDailyActivity(user?.id, todayIso))
    setPurposeId(getUserPurpose(user))
  }, [user?.id, user?.email, todayIso])

  const loadDashboard = useCallback(async () => {
    if (!user?.id) return
    setLoading(true)
    setError('')
    try {
      const [todayData, historyData, foodsData] = await Promise.all([
        getMyTrackByDate(user.id, todayIso),
        getMyTrackHistory(user.id),
        getAllFoods()
      ])
      setTodayTracks(Array.isArray(todayData) ? todayData : [])
      setHistoryTracks(Array.isArray(historyData) ? historyData : [])
      setCatalogFoods(Array.isArray(foodsData) ? foodsData : [])
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to load dashboard nutrition data.')
    } finally {
      setLoading(false)
    }
  }, [user?.id, todayIso])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  const todayTotals = useMemo(() => sumNutrition(todayTracks), [todayTracks])
  const weeklyTrend = useMemo(() => buildDailyTrendFromHistory(historyTracks, 7), [historyTracks])

  const weekTotals = useMemo(() => {
    const now = Date.now()
    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000
    const recent = historyTracks.filter((entry) => {
      const t = entry?.createdAt ? new Date(entry.createdAt).getTime() : 0
      return now - t <= sevenDaysMs
    })
    return sumNutrition(recent)
  }, [historyTracks])

  const activeTotals = overviewPeriod === 'today' ? todayTotals : weekTotals
  const proteinTarget = overviewPeriod === 'today' ? goals.proteinGoal : goals.proteinGoal * 7
  const carbsTarget = overviewPeriod === 'today' ? goals.carbsGoal : goals.carbsGoal * 7
  const fatsTarget = overviewPeriod === 'today' ? goals.fatsGoal : goals.fatsGoal * 7

  const caloriePct = Math.round((todayTotals.calories / Math.max(1, goals.calorieGoal)) * 100)
  const waterPct = Math.round((waterMl / Math.max(1, goals.waterGoalMl)) * 100)

  const yesterdayCalories = weeklyTrend.length >= 2 ? weeklyTrend[weeklyTrend.length - 2].calories : 0
  const calDeltaPct =
    yesterdayCalories > 0
      ? Math.round(((todayTotals.calories - yesterdayCalories) / yesterdayCalories) * 100)
      : null

  const mealSlots = useMemo(() => groupTracksByMealSlot(todayTracks), [todayTracks])

  const handleAdjustWater = (delta) => {
    const next = saveDailyHydrationMl(user?.id, waterMl + delta, todayIso)
    setWaterMl(next)
  }

  const handleAddSteps = (deltaSteps, deltaBurned) => {
    const next = saveDailyActivity(
      user?.id,
      {
        steps: Math.max(0, activity.steps + deltaSteps),
        caloriesBurned: Math.max(0, activity.caloriesBurned + deltaBurned)
      },
      todayIso
    )
    setActivity(next)
  }

  const handleQuickAddFood = async (
    food,
    multiplier = 1,
    mealSlot = getDefaultMealSlotByTime()
  ) => {
    setAddingId(food._id)
    setToast('')
    try {
      const res = await addFoodToTrack({ foodId: food._id, date: todayIso })
      if (res?.data?._id) {
        saveTrackQuantity(res.data._id, multiplier)
        saveTrackMealSlot(res.data._id, mealSlot)
      }
      const scaledCals = round1((Number(food.calories) || 0) * multiplier)
      setToast(`Added "${food.name}" (${multiplier}x • ${scaledCals} kcal) to ${mealSlot}.`)
      setSelectedFood(null)
      await loadDashboard()
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not add food to tracker.')
    } finally {
      setAddingId(null)
    }
  }

  const firstName =
    user?.name?.trim()?.split(' ')[0] || user?.email?.split('@')[0] || 'Friend'
  const nutritionScore = useMemo(
    () => calculateNutritionScore(todayTotals, goals, waterMl),
    [todayTotals, goals, waterMl]
  )
  const activePurpose = USER_PURPOSES.find((p) => p.id === purposeId) || USER_PURPOSES[2]
  const suggestedFoods = useMemo(
    () => getPersonalizedFoodSuggestions(catalogFoods, purposeId, 6),
    [catalogFoods, purposeId]
  )

  const handleSwitchPurpose = (nextId) => {
    setPurposeId(nextId)
    saveUserPurpose(user || {}, nextId)
  }

  return (
    <div className="space-y-5 pb-8">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 animate-fade-up">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            {getGreetingByTime()}, <span className="text-[#4ade80]">{firstName}!</span>{' '}
            <span aria-hidden="true">👋</span>
          </h1>
          <p className="mt-1 text-sm sm:text-base text-emerald-100/80">
            Fuel your body with the right nutrition
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full glass-nav border border-emerald-400/30 text-xs">
            <Award className="w-4 h-4 text-[#4ade80]" />
            <span className="text-emerald-100/80">Nutrition Score:</span>
            <strong className="text-[#4ade80]">{nutritionScore.score}/100</strong>
          </div>
          <Link
            to="/foods"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-nav text-xs font-semibold text-emerald-50 hover:border-emerald-400/40 transition"
          >
            <Search className="w-3.5 h-3.5 text-[#4ade80]" />
            <span>Explore {catalogFoods.length || ''} Foods</span>
          </Link>
          <Link
            to="/tracker"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#4ade80] to-[#22c55e] text-[#052310] text-xs font-bold shadow-[0_0_20px_rgba(74,222,128,0.4)] hover:brightness-110 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Track Meal</span>
          </Link>
        </div>
      </div>

      {toast && (
        <div className="glass-card rounded-2xl border-emerald-400/40 px-4 py-3 text-sm text-emerald-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#4ade80]" />
            <span>{toast}</span>
          </div>
          <button
            type="button"
            onClick={() => setToast('')}
            className="text-xs text-emerald-300 hover:text-white cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div className="glass-card rounded-2xl border-rose-400/40 px-4 py-3 text-sm text-rose-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* ROW 1: Today's Calories + Center Hero Bowl + Nutrition Overview & Quote */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Today's Calories Card */}
        <div className="lg:col-span-4 glass-card glass-card-hover rounded-3xl p-6 flex flex-col justify-between gap-4 animate-fade-up stagger-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-full bg-amber-400/20 border border-amber-300/30 flex items-center justify-center text-amber-300">
                <Flame className="w-4 h-4" />
              </span>
              <h2 className="text-base font-bold text-white">Today&apos;s Calories</h2>
            </div>
            <span className="text-[11px] font-medium text-emerald-200/70">
              {todayTotals.items} {todayTotals.items === 1 ? 'meal' : 'meals'}
            </span>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-4xl font-extrabold text-white tracking-tight">
                  {loading ? '—' : Math.round(todayTotals.calories).toLocaleString()}
                </span>
                <span className="text-sm font-semibold text-emerald-100/80">kcal</span>
              </div>
              <p className="text-xs text-emerald-100/65 mt-1">
                of {goals.calorieGoal.toLocaleString()} kcal goal
              </p>
            </div>

            <CircularProgress
              percentage={caloriePct}
              size={92}
              strokeWidth={9}
              color="emerald"
              label={`${Math.min(999, caloriePct)}%`}
            />
          </div>

          <CalorieMiniAreaChart data={weeklyTrend} />

          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-400/15 border border-emerald-300/25 text-[11px] font-semibold text-emerald-200">
              <TrendingUp className="w-3.5 h-3.5 text-[#4ade80]" />
              {calDeltaPct === null
                ? `${Math.max(0, goals.calorieGoal - Math.round(todayTotals.calories))} kcal remaining`
                : `${calDeltaPct >= 0 ? '+' : ''}${calDeltaPct}% vs yesterday`}
            </span>
            <Link
              to="/tracker"
              className="text-xs font-semibold text-[#4ade80] hover:text-emerald-200 transition"
            >
              Details →
            </Link>
          </div>
        </div>

        {/* Center: Floating Nature Bowl Showcase */}
        <div className="lg:col-span-4 relative flex flex-col items-center justify-center py-4 px-2 min-h-[280px] animate-fade-up stagger-2">
          <div className="absolute w-72 h-72 rounded-full bg-emerald-400/20 blur-3xl pointer-events-none animate-pulse-glow" />
          {/* Rotating dashed orbital ring */}
          <div className="absolute w-72 h-72 sm:w-80 sm:h-80 rounded-full border border-dashed border-emerald-300/25 pointer-events-none animate-orbit-spin" />
          <div className="relative group animate-float-slow">
            <div className="w-60 h-60 sm:w-68 sm:h-68 rounded-full p-2 bg-gradient-to-br from-emerald-300/35 via-white/10 to-green-500/20 shadow-[0_24px_60px_rgba(0,0,0,0.6),0_0_40px_rgba(74,222,128,0.22)]">
              <img
                src={HERO_BOWL_IMG}
                alt="Fresh grilled bowl with avocado, greens, and grains"
                className="w-full h-full object-cover rounded-full group-hover:scale-[1.03] transition duration-500"
              />
            </div>

            <Link
              to="/foods"
              className="absolute -bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap px-4 py-2 rounded-full glass-nav border border-emerald-300/40 text-xs font-bold text-white hover:bg-emerald-500/30 flex items-center gap-1.5 shadow-xl transition"
            >
              <Plus className="w-3.5 h-3.5 text-[#4ade80]" />
              <span>Quick Log Food</span>
            </Link>
          </div>
        </div>

        {/* Right Stack: Nutrition Overview + Motivational Quote Card */}
        <div className="lg:col-span-4 flex flex-col gap-5">
          {/* Nutrition Overview */}
          <div className="glass-card glass-card-hover rounded-3xl p-5 flex-1 animate-fade-up stagger-2">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="text-base font-bold text-white">Nutrition Overview</h2>
              <div className="flex items-center rounded-full bg-white/10 p-0.5 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setOverviewPeriod('today')}
                  className={`px-2.5 py-1 rounded-full transition cursor-pointer ${
                    overviewPeriod === 'today'
                      ? 'bg-[#4ade80] text-[#052310]'
                      : 'text-emerald-100/75 hover:text-white'
                  }`}
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => setOverviewPeriod('week')}
                  className={`px-2.5 py-1 rounded-full transition cursor-pointer ${
                    overviewPeriod === 'week'
                      ? 'bg-[#4ade80] text-[#052310]'
                      : 'text-emerald-100/75 hover:text-white'
                  }`}
                >
                  This Week
                </button>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2 text-center">
              <div className="flex flex-col items-center gap-1.5">
                <CircularProgress
                  percentage={(activeTotals.protein / Math.max(1, proteinTarget)) * 100}
                  size={66}
                  strokeWidth={6}
                  color="emerald"
                  label={`${round1(activeTotals.protein)}g`}
                />
                <span className="text-[11px] font-medium text-emerald-100/80">Protein</span>
              </div>

              <div className="flex flex-col items-center gap-1.5">
                <CircularProgress
                  percentage={(activeTotals.carbs / Math.max(1, carbsTarget)) * 100}
                  size={66}
                  strokeWidth={6}
                  color="amber"
                  label={`${round1(activeTotals.carbs)}g`}
                />
                <span className="text-[11px] font-medium text-emerald-100/80">Carbs</span>
              </div>

              <div className="flex flex-col items-center gap-1.5">
                <CircularProgress
                  percentage={(activeTotals.fats / Math.max(1, fatsTarget)) * 100}
                  size={66}
                  strokeWidth={6}
                  color="violet"
                  label={`${round1(activeTotals.fats)}g`}
                />
                <span className="text-[11px] font-medium text-emerald-100/80">Fats</span>
              </div>

              <div className="flex flex-col items-center gap-1.5">
                <CircularProgress
                  percentage={(activity.caloriesBurned / 500) * 100}
                  size={66}
                  strokeWidth={6}
                  color="cyan"
                  label={`${activity.caloriesBurned}`}
                />
                <span className="text-[11px] font-medium text-emerald-100/80">Cals Burned</span>
              </div>
            </div>
          </div>

          {/* Motivational Quote Card */}
          <div className="glass-card glass-card-hover rounded-3xl p-5 flex items-center justify-between gap-4 overflow-hidden animate-fade-up stagger-3">
            <div className="space-y-3">
              <p className="text-lg font-bold text-white leading-snug">
                Small steps to <br />
                big changes... <span aria-hidden="true">❤️</span>
              </p>
              <Link
                to="/goals"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#4ade80] to-[#22c55e] text-[#052310] text-xs font-bold shadow-[0_0_16px_rgba(74,222,128,0.35)] hover:brightness-110 transition"
              >
                <span>Keep Going</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <img
              src={ZEN_STONES_IMG}
              alt="Mindful balance in nature"
              className="w-24 h-24 rounded-2xl object-cover border border-white/15 shrink-0"
            />
          </div>
        </div>
      </div>

      {/* ROW 2: Your Activity + Meal Logs + Hydration */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Your Activity */}
        <div className="lg:col-span-4 glass-card glass-card-hover rounded-3xl p-5 flex flex-col justify-between gap-3 animate-fade-up stagger-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-full bg-emerald-400/20 border border-emerald-300/30 flex items-center justify-center text-[#4ade80]">
                <Footprints className="w-4 h-4" />
              </span>
              <h2 className="text-base font-bold text-white">Your Activity</h2>
            </div>

            <Link
              to="/reports"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 text-[11px] font-semibold text-emerald-100 hover:bg-white/15 transition"
            >
              <span>View All</span>
              <ChevronRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-2xl glass-subcard">
            <div>
              <p className="text-[11px] text-emerald-100/65">Today&apos;s Steps</p>
              <p className="text-lg font-extrabold text-white">
                {activity.steps.toLocaleString()}{' '}
                <span className="text-xs font-normal text-emerald-200/70">
                  / {goals.stepsGoal.toLocaleString()}
                </span>
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleAddSteps(1000, 45)}
                className="px-2.5 py-1 rounded-full bg-[#4ade80]/20 border border-[#4ade80]/40 text-[11px] font-bold text-[#86efac] hover:bg-[#4ade80]/30 transition cursor-pointer"
              >
                +1k steps
              </button>
            </div>
          </div>

          <WeeklyActivityAreaChart data={weeklyTrend} height={135} />
        </div>

        {/* Meal Logs */}
        <div className="lg:col-span-4 glass-card glass-card-hover rounded-3xl p-5 flex flex-col justify-between gap-4 animate-fade-up stagger-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-full bg-emerald-400/20 border border-emerald-300/30 flex items-center justify-center text-[#4ade80]">
                <Utensils className="w-4 h-4" />
              </span>
              <h2 className="text-base font-bold text-white">Meal Logs</h2>
            </div>

            <Link
              to="/tracker"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-100/80 hover:text-white transition"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {MEAL_SLOTS.map((slot) => {
              const items = mealSlots[slot] || []
              const slotCalories = round1(
                items.reduce(
                  (sum, t) =>
                    sum + (Number(t?.foodId?.calories) || 0) * getTrackQuantity(t._id).multiplier,
                  0
                )
              )
              const primaryFood = items[0]?.foodId
              const addSlotUrl = `/foods?meal=${encodeURIComponent(slot)}`

              return (
                <div
                  key={slot}
                  className="glass-subcard rounded-2xl p-2.5 flex flex-col justify-between gap-2 min-h-[150px]"
                >
                  {primaryFood ? (
                    <div className="flex flex-col justify-between h-full gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedFood(primaryFood)}
                        className="text-left group cursor-pointer"
                      >
                        <div className="relative h-20 rounded-xl overflow-hidden bg-black/30">
                          <img
                            src={getFoodImage(primaryFood)}
                            alt={primaryFood.name}
                            onError={(e) => {
                              const fb = getFoodFallbackImage(primaryFood)
                              if (e.currentTarget.src !== fb) e.currentTarget.src = fb
                            }}
                            className="w-full h-full object-cover group-hover:scale-105 transition"
                          />
                          <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#4ade80] text-[#052310] flex items-center justify-center text-[10px] font-bold">
                            ✓
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs font-bold text-white truncate">{slot}</p>
                        <p className="text-[11px] text-emerald-200/80 font-semibold">
                          {slotCalories} kcal
                        </p>
                      </button>

                      <Link
                        to={addSlotUrl}
                        className="inline-flex items-center justify-center gap-1 py-1 rounded-lg bg-white/10 hover:bg-emerald-400/25 text-[10px] font-bold text-[#4ade80] transition"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add {slot === 'Evening Snack' ? 'Snack' : slot}</span>
                      </Link>
                    </div>
                  ) : (
                    <Link
                      to={addSlotUrl}
                      className="h-full flex flex-col items-center justify-center text-center gap-1.5 py-3 hover:bg-white/5 rounded-xl transition"
                    >
                      <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-[#4ade80]">
                        <Plus className="w-4 h-4" />
                      </span>
                      <p className="text-xs font-semibold text-white">{slot}</p>
                      <p className="text-[10px] text-emerald-200/60">Log meal</p>
                    </Link>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Hydration Card */}
        <div className="lg:col-span-4 glass-card glass-card-hover rounded-3xl p-5 flex items-center justify-between gap-4 animate-fade-up stagger-6">
          <div className="flex-1 space-y-3">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-full bg-sky-400/20 border border-sky-300/30 flex items-center justify-center text-sky-300">
                <Droplets className="w-4 h-4" />
              </span>
              <h2 className="text-base font-bold text-white">Hydration</h2>
            </div>

            <div>
              <p className="text-4xl font-extrabold text-white tracking-tight">
                {Math.min(100, waterPct)}%
              </p>
              <p className="text-xs text-emerald-100/70 mt-1">
                {(waterMl / 1000).toFixed(2)}L / {(goals.waterGoalMl / 1000).toFixed(1)}L target
              </p>
            </div>

            {/* Gradient Progress Bar */}
            <div className="w-full h-2.5 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#38bdf8] to-[#4ade80] transition-all duration-500"
                style={{ width: `${Math.min(100, waterPct)}%` }}
              />
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleAdjustWater(-250)}
                className="px-2.5 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-xs font-semibold text-white flex items-center gap-1 transition cursor-pointer"
                title="Remove 250ml"
              >
                <Minus className="w-3 h-3" />
                <span>250ml</span>
              </button>
              <button
                type="button"
                onClick={() => handleAdjustWater(250)}
                className="px-3 py-1.5 rounded-full bg-gradient-to-r from-[#4ade80] to-[#22c55e] text-[#052310] text-xs font-bold flex items-center gap-1 shadow-md hover:brightness-110 transition cursor-pointer"
                title="Add 250ml glass"
              >
                <Plus className="w-3 h-3" />
                <span>250ml</span>
              </button>
            </div>
          </div>

            <div className="w-28 h-40 rounded-2xl overflow-hidden border border-white/15 shrink-0 relative">
            <img
              src={WATER_GLASS_IMG}
              alt="Fresh glass of water"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#06180e]/60 to-transparent" />
          </div>
        </div>
      </div>

      {/* ROW 3: Personalized Food Intake Suggestions Based on User Purpose */}
      {suggestedFoods.length > 0 && (
        <section className="glass-card rounded-3xl p-6 space-y-4 animate-fade-up stagger-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full bg-emerald-400/20 border border-emerald-300/30 flex items-center justify-center text-[#4ade80]">
                <Sparkles className="w-4 h-4" />
              </span>
              <div>
                <h2 className="text-base font-bold text-white">
                  Recommended Food Intake for{' '}
                  <span className="text-[#4ade80]">{activePurpose.label}</span>
                </h2>
                <p className="text-xs text-emerald-100/70">{activePurpose.description}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 glass-subcard rounded-full p-1">
              {USER_PURPOSES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSwitchPurpose(p.id)}
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold transition cursor-pointer ${
                    purposeId === p.id
                      ? 'bg-gradient-to-r from-[#4ade80] to-[#22c55e] text-[#052310]'
                      : 'text-emerald-100/75 hover:text-white'
                  }`}
                >
                  {p.shortLabel}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {suggestedFoods.map((food) => (
              <div
                key={food._id}
                className="glass-subcard rounded-2xl p-3 flex items-center justify-between gap-3 hover:border-emerald-400/35 transition"
              >
                <button
                  type="button"
                  onClick={() => setSelectedFood(food)}
                  className="flex items-center gap-3 text-left min-w-0 flex-1 cursor-pointer"
                >
                  <img
                    src={getFoodImage(food)}
                    alt={food.name}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      const fb = getFoodFallbackImage(food)
                      if (e.currentTarget.src !== fb) e.currentTarget.src = fb
                    }}
                    className="w-12 h-12 rounded-xl object-cover shrink-0 border border-white/10"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">{food.name}</p>
                    <p className="text-[11px] text-[#4ade80] font-semibold truncate">
                      {food._reason}
                    </p>
                    <p className="text-[10px] text-emerald-100/60">
                      {food.calories} kcal • {food.servingSize} {food.servingUnit}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  disabled={addingId === food._id}
                  onClick={() => handleQuickAddFood(food, 1)}
                  className="w-8 h-8 rounded-full bg-gradient-to-r from-[#4ade80] to-[#22c55e] text-[#052310] flex items-center justify-center shrink-0 hover:scale-110 transition cursor-pointer disabled:opacity-50"
                  title={`Log ${food.name}`}
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      <FoodDetailsModal
        food={selectedFood}
        onClose={() => setSelectedFood(null)}
        onAddTrack={handleQuickAddFood}
        adding={Boolean(addingId)}
      />
    </div>
  )
}
