import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  CalendarDays,
  Search,
  Plus,
  Minus,
  Trash2,
  Flame,
  Footprints,
  ShoppingBasket,
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { getAllFoods, searchFoodsByName } from '../../services/foodService'
import { addFoodToTrack, deleteTrackEntry, getMyTrackByDate } from '../../services/trackService'
import { formatDisplayDate, getTodayIso, round1, sumNutrition } from '../../utils/nutrition'
import { getFoodFallbackImage, getFoodImage } from '../../utils/foodImages'
import {
  MEAL_SLOTS,
  getDailyActivity,
  getDefaultMealSlotByTime,
  getTrackMealSlot,
  getTrackQuantity,
  getUserGoals,
  removeTrackQuantity,
  saveDailyActivity,
  saveTrackMealSlot,
  saveTrackQuantity
} from '../../utils/userGoals'
import FoodDetailsModal from '../../components/common/FoodDetailsModal'

export default function TrackerPage() {
  const { user } = useAuth()
  const [selectedDate, setSelectedDate] = useState(getTodayIso())
  const [tracks, setTracks] = useState([])
  const [foods, setFoods] = useState([])
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [loadingTracks, setLoadingTracks] = useState(true)
  const [loadingFoods, setLoadingFoods] = useState(true)
  const [addingId, setAddingId] = useState(null)
  const [removingId, setRemovingId] = useState(null)
  const [selectedFood, setSelectedFood] = useState(null)
  const [searchParams] = useSearchParams()
  const mealParam = searchParams.get('meal')
  const [toast, setToast] = useState('')
  const [error, setError] = useState('')
  const [mealSlot, setMealSlot] = useState(() =>
    MEAL_SLOTS.includes(mealParam) ? mealParam : getDefaultMealSlotByTime()
  )

  useEffect(() => {
    if (MEAL_SLOTS.includes(mealParam)) {
      setMealSlot(mealParam)
    }
  }, [mealParam])

  const goals = getUserGoals(user?.id)
  const [activity, setActivity] = useState(() => getDailyActivity(user?.id, selectedDate))

  useEffect(() => {
    setActivity(getDailyActivity(user?.id, selectedDate))
  }, [user?.id, selectedDate])

  const loadTracks = useCallback(async () => {
    if (!user?.id || !selectedDate) return
    setLoadingTracks(true)
    setError('')
    try {
      const data = await getMyTrackByDate(user.id, selectedDate)
      setTracks(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load daily food history.')
    } finally {
      setLoadingTracks(false)
    }
  }, [user?.id, selectedDate])

  const loadFoods = async (searchText = '') => {
    setLoadingFoods(true)
    try {
      const data = searchText.trim()
        ? await searchFoodsByName(searchText)
        : await getAllFoods()
      setFoods(Array.isArray(data) ? data : [])
    } catch {
      // handled cleanly by empty state
    } finally {
      setLoadingFoods(false)
    }
  }

  useEffect(() => {
    loadTracks()
  }, [loadTracks])

  useEffect(() => {
    loadFoods()
  }, [])

  const categories = useMemo(() => {
    const set = new Set(foods.map((f) => f.category).filter(Boolean))
    return ['All', ...Array.from(set).sort()]
  }, [foods])

  const filteredFoods = useMemo(() => {
    return foods.filter((f) => categoryFilter === 'All' || f.category === categoryFilter)
  }, [foods, categoryFilter])

  const handleQuickSearch = (e) => {
    e.preventDefault()
    loadFoods(query)
  }

  const [, setQtyTick] = useState(0)

  const handleTrackFood = async (food, multiplier = 1, chosenSlot = mealSlot) => {
    setAddingId(food._id)
    setToast('')
    setError('')
    try {
      const res = await addFoodToTrack({ foodId: food._id, date: selectedDate })
      if (res?.data?._id) {
        saveTrackQuantity(res.data._id, multiplier)
        saveTrackMealSlot(res.data._id, chosenSlot)
      }
      const scaledCals = round1((Number(food.calories) || 0) * multiplier)
      setToast(`Added "${food.name}" (${multiplier}x • ${scaledCals} kcal) to ${chosenSlot} on ${selectedDate}.`)
      setSelectedFood(null)
      await loadTracks()
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not add food to tracker.')
    } finally {
      setAddingId(null)
    }
  }

  const handleChangeEntryMeal = (trackId, nextSlot) => {
    saveTrackMealSlot(trackId, nextSlot)
    setQtyTick((v) => v + 1)
  }

  const handleChangeEntryQty = (trackId, nextMultiplier) => {
    saveTrackQuantity(trackId, nextMultiplier)
    setQtyTick((v) => v + 1)
  }

  const handleDeleteEntry = async (trackId, foodName) => {
    setRemovingId(trackId)
    setToast('')
    setError('')
    try {
      await deleteTrackEntry(trackId)
      removeTrackQuantity(trackId)
      setTracks((prev) => prev.filter((item) => item._id !== trackId))
      setToast(`Removed "${foodName || 'entry'}" from ${selectedDate}.`)
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not remove tracked entry.')
    } finally {
      setRemovingId(null)
    }
  }

  const shiftDate = (offsetDays) => {
    const [y, m, d] = selectedDate.split('-').map(Number)
    const dt = new Date(y, m - 1, d + offsetDays)
    const ny = dt.getFullYear()
    const nm = String(dt.getMonth() + 1).padStart(2, '0')
    const nd = String(dt.getDate()).padStart(2, '0')
    setSelectedDate(`${ny}-${nm}-${nd}`)
  }

  const handleUpdateActivity = (deltaSteps, deltaBurned) => {
    const next = saveDailyActivity(
      user?.id,
      {
        steps: Math.max(0, activity.steps + deltaSteps),
        caloriesBurned: Math.max(0, activity.caloriesBurned + deltaBurned)
      },
      selectedDate
    )
    setActivity(next)
  }

  const totals = sumNutrition(tracks)

  return (
    <div className="space-y-6 pb-8 animate-fade-up">
      {/* Header + Date Selector */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Track Your <span className="text-[#4ade80]">Food &amp; Activity</span>
          </h1>
          <p className="mt-1 text-sm text-emerald-100/75">
            Know what you eat, achieve your goals •{' '}
            <strong className="text-white">{formatDisplayDate(selectedDate)}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 glass-nav rounded-full p-1">
            {MEAL_SLOTS.map((slot) => (
              <button
                key={slot}
                type="button"
                onClick={() => setMealSlot(slot)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                  mealSlot === slot
                    ? 'bg-[#4ade80] text-[#052310]'
                    : 'text-emerald-100/75 hover:text-white'
                }`}
              >
                {slot}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => shiftDate(-1)}
            className="p-2.5 rounded-full glass-nav text-emerald-100 hover:text-white cursor-pointer"
            title="Previous day"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2 glass-nav rounded-full px-4 py-2">
            <CalendarDays className="w-4 h-4 text-[#4ade80]" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent text-xs font-bold text-white focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => shiftDate(1)}
            className="p-2.5 rounded-full glass-nav text-emerald-100 hover:text-white cursor-pointer"
            title="Next day"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setSelectedDate(getTodayIso())}
            className="px-4 py-2 rounded-full bg-emerald-400/20 border border-emerald-300/35 text-xs font-bold text-[#86efac] hover:bg-emerald-400/30 cursor-pointer"
          >
            Today
          </button>
        </div>
      </div>

      {toast && (
        <div className="glass-card rounded-2xl border-emerald-400/40 px-4 py-3 text-sm text-emerald-100 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#4ade80]" />
          <span>{toast}</span>
        </div>
      )}

      {error && (
        <div className="glass-card rounded-2xl border-rose-400/40 px-4 py-3 text-sm text-rose-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Reference Top-Right Layout: Food Picker Grid (8 cols) + Meal Cart & Activity (4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left: Searchable Quick-Add Food Grid */}
        <div className="xl:col-span-8 space-y-4">
          <form onSubmit={handleQuickSearch} className="glass-card rounded-full p-1.5 flex items-center gap-2">
            <Search className="w-4 h-4 text-emerald-200/70 ml-4 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search food (e.g. apple, rice, chicken)..."
              className="flex-1 bg-transparent py-2 text-sm text-white placeholder:text-emerald-100/50 focus:outline-none"
            />
            <button
              type="submit"
              className="w-10 h-10 rounded-full bg-gradient-to-r from-[#4ade80] to-[#22c55e] text-[#052310] flex items-center justify-center hover:brightness-110 transition cursor-pointer shrink-0"
              aria-label="Search foods"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          {/* Category Pills */}
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-gradient-to-r from-[#4ade80] to-[#22c55e] text-[#052310]'
                    : 'glass-nav text-emerald-100/80 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {loadingFoods ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-44 rounded-3xl glass-card animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
              {filteredFoods.slice(0, 16).map((food) => (
                <div
                  key={food._id}
                  className="glass-card glass-card-hover rounded-3xl p-3 flex flex-col justify-between gap-2.5"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedFood(food)}
                    className="relative h-24 rounded-2xl overflow-hidden bg-black/30 cursor-pointer"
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
                      className="w-full h-full object-cover hover:scale-105 transition"
                    />
                  </button>

                  <div className="flex items-end justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{food.name}</p>
                      <p className="text-[11px] font-semibold text-emerald-200/75">
                        {food.calories} kcal
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={addingId === food._id}
                      onClick={() => handleTrackFood(food)}
                      className="w-7 h-7 rounded-full bg-gradient-to-r from-[#4ade80] to-[#22c55e] text-[#052310] flex items-center justify-center shrink-0 hover:scale-110 transition cursor-pointer disabled:opacity-50"
                      title={`Add ${food.name} to tracker`}
                    >
                      <Plus className="w-4 h-4 stroke-[2.5]" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Your Meal Cart (Daily Tracked Foods + Totals) & Daily Activity */}
        <aside className="xl:col-span-4 space-y-5 xl:sticky xl:top-24">
          <div className="glass-card rounded-3xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <ShoppingBasket className="w-5 h-5 text-[#4ade80]" />
                <h2 className="text-base font-bold text-white">Your Meal Cart</h2>
              </div>
              <span className="text-xs font-bold text-[#4ade80]">
                {round1(totals.calories)} kcal
              </span>
            </div>

            {/* Compact Totals Strip */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="glass-subcard rounded-2xl py-2">
                <p className="text-[10px] text-emerald-100/60">Protein</p>
                <p className="text-xs font-bold text-white">{round1(totals.protein)}g</p>
              </div>
              <div className="glass-subcard rounded-2xl py-2">
                <p className="text-[10px] text-emerald-100/60">Carbs</p>
                <p className="text-xs font-bold text-white">{round1(totals.carbs)}g</p>
              </div>
              <div className="glass-subcard rounded-2xl py-2">
                <p className="text-[10px] text-emerald-100/60">Fats</p>
                <p className="text-xs font-bold text-white">{round1(totals.fats)}g</p>
              </div>
            </div>

            {/* Tracked Entries */}
            {loadingTracks ? (
              <p className="text-xs text-center text-emerald-100/60 py-6">
                Loading your tracked meals...
              </p>
            ) : tracks.length === 0 ? (
              <div className="py-8 text-center space-y-2 border border-dashed border-white/15 rounded-2xl px-4">
                <Flame className="w-7 h-7 text-[#4ade80] mx-auto opacity-80" />
                <p className="text-sm font-semibold text-white">No meals logged for this date</p>
                <p className="text-xs text-emerald-100/65">
                  Tap <strong className="text-white">+</strong> on any food item to log your meal nutrition.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                {tracks.map((entry) => {
                  const food = entry.foodId
                  if (!food) return null
                  const mult = getTrackQuantity(entry._id).multiplier
                  const activeSlot = getTrackMealSlot(entry._id) || mealSlot
                  const scaledCals = round1((Number(food.calories) || 0) * mult)
                  const scaledAmount = round1((Number(food.servingSize) || 100) * mult)
                  return (
                    <div
                      key={entry._id}
                      className="glass-subcard rounded-2xl p-2.5 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2.5">
                        <button
                          type="button"
                          onClick={() => setSelectedFood(food)}
                          className="flex items-center gap-2.5 text-left min-w-0 flex-1 cursor-pointer"
                        >
                          <img
                            src={getFoodImage(food)}
                            alt={food.name}
                            onError={(e) => {
                              const fb = getFoodFallbackImage(food)
                              if (e.currentTarget.src !== fb) e.currentTarget.src = fb
                            }}
                            className="w-10 h-10 rounded-xl object-cover shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-white truncate">{food.name}</p>
                            <p className="text-[10px] text-emerald-200/75 truncate">
                              <strong className="text-[#4ade80]">{scaledCals} kcal</strong> • {scaledAmount} {food.servingUnit}
                            </p>
                          </div>
                        </button>

                        <button
                          type="button"
                          disabled={removingId === entry._id}
                          onClick={() => handleDeleteEntry(entry._id, food.name)}
                          className="p-1.5 rounded-xl bg-rose-500/15 text-rose-300 hover:bg-rose-500/25 disabled:opacity-50 cursor-pointer shrink-0"
                          title="Remove entry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-white/10 text-[10px]">
                        <select
                          value={activeSlot}
                          onChange={(e) => handleChangeEntryMeal(entry._id, e.target.value)}
                          className="bg-[#07140d] border border-white/15 rounded-lg px-1.5 py-0.5 text-[10px] font-semibold text-emerald-200 focus:outline-none"
                          title="Change meal slot"
                        >
                          {MEAL_SLOTS.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleChangeEntryQty(entry._id, Math.max(0.25, round1(mult - 0.25)))}
                            className="w-5 h-5 rounded-md bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
                            title="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-1.5 font-bold text-white">{mult}x</span>
                          <button
                            type="button"
                            onClick={() => handleChangeEntryQty(entry._id, Math.min(50, round1(mult + 0.25)))}
                            className="w-5 h-5 rounded-md bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
                            title="Increase quantity"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Daily Activity Quick Logger */}
          <div className="glass-card rounded-3xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Footprints className="w-4 h-4 text-[#4ade80]" />
                <h3 className="text-sm font-bold text-white">Daily Steps &amp; Burn</h3>
              </div>
              <span className="text-xs text-emerald-200/70">
                Goal: {goals.stepsGoal.toLocaleString()}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="glass-subcard rounded-2xl p-3">
                <p className="text-[11px] text-emerald-100/65">Steps</p>
                <p className="text-lg font-extrabold text-white">
                  {activity.steps.toLocaleString()}
                </p>
              </div>
              <div className="glass-subcard rounded-2xl p-3">
                <p className="text-[11px] text-emerald-100/65">Cals Burned</p>
                <p className="text-lg font-extrabold text-[#4ade80]">
                  {activity.caloriesBurned} kcal
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleUpdateActivity(1000, 45)}
                className="flex-1 py-2 rounded-full bg-gradient-to-r from-[#4ade80] to-[#22c55e] text-[#052310] text-xs font-bold hover:brightness-110 transition cursor-pointer"
              >
                +1,000 Steps
              </button>
              <button
                type="button"
                onClick={() => handleUpdateActivity(-1000, -45)}
                className="px-3.5 py-2 rounded-full bg-white/10 text-xs font-semibold text-white hover:bg-white/15 transition cursor-pointer"
              >
                -1k
              </button>
            </div>
          </div>
        </aside>
      </div>

      <FoodDetailsModal
        food={selectedFood}
        onClose={() => setSelectedFood(null)}
        onAddTrack={handleTrackFood}
        adding={Boolean(addingId)}
        defaultMealSlot={mealSlot}
      />
    </div>
  )
}
