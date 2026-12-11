import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useSearchParams } from 'react-router-dom'
import {
  Search,
  Plus,
  Leaf,
  Flame,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Eye,
  ArrowRight,
  Scale,
  Sparkles
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { getAllFoods, searchFoodsByName } from '../../services/foodService'
import { addFoodToTrack } from '../../services/trackService'
import { getTodayIso, round1 } from '../../utils/nutrition'
import { getFoodFallbackImage, getFoodImage } from '../../utils/foodImages'
import {
  MEAL_SLOTS,
  getDefaultMealSlotByTime,
  saveTrackMealSlot,
  saveTrackQuantity
} from '../../utils/userGoals'
import {
  USER_PURPOSES,
  getPersonalizedFoodSuggestions,
  getUserPurpose
} from '../../utils/nutritionInsights'
import FoodDetailsModal from '../../components/common/FoodDetailsModal'
import FoodCompareModal from '../../components/common/FoodCompareModal'

const PROMO_BOWL_IMG =
  'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=700&q=80'

export default function FoodsPage() {
  const { user } = useAuth()
  const [foods, setFoods] = useState([])
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [typeFilter, setTypeFilter] = useState('All')
  const [onlyRecommended, setOnlyRecommended] = useState(false)
  const purposeId = getUserPurpose(user)
  const activePurpose = USER_PURPOSES.find((p) => p.id === purposeId) || USER_PURPOSES[2]
  const [searchParams] = useSearchParams()
  const mealParam = searchParams.get('meal')
  const [trackDate, setTrackDate] = useState(getTodayIso())
  const [mealSlot, setMealSlot] = useState(() =>
    MEAL_SLOTS.includes(mealParam) ? mealParam : getDefaultMealSlotByTime()
  )

  useEffect(() => {
    if (MEAL_SLOTS.includes(mealParam)) {
      setMealSlot(mealParam)
    }
  }, [mealParam])
  const [loading, setLoading] = useState(true)
  const [addingId, setAddingId] = useState(null)
  const [selectedFood, setSelectedFood] = useState(null)
  const [compareList, setCompareList] = useState([])
  const [showCompareModal, setShowCompareModal] = useState(false)
  const [toast, setToast] = useState('')
  const [error, setError] = useState('')

  const fetchFoods = async (searchText = '') => {
    setLoading(true)
    setError('')
    try {
      const data = searchText.trim()
        ? await searchFoodsByName(searchText)
        : await getAllFoods()
      setFoods(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load foods.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchFoods()
  }, [])

  const categories = useMemo(() => {
    const set = new Set(foods.map((f) => f.category).filter(Boolean))
    return ['All', ...Array.from(set).sort()]
  }, [foods])

  const filteredFoods = useMemo(() => {
    const base = onlyRecommended
      ? getPersonalizedFoodSuggestions(foods, purposeId, 18)
      : foods
    return base.filter((food) => {
      const matchesCategory = categoryFilter === 'All' || food.category === categoryFilter
      const matchesType = typeFilter === 'All' || food.foodType === typeFilter
      return matchesCategory && matchesType
    })
  }, [foods, categoryFilter, typeFilter, onlyRecommended, purposeId])

  const handleSearch = (e) => {
    e.preventDefault()
    fetchFoods(query)
  }

  const handleToggleCompare = (food) => {
    setCompareList((prev) => {
      const exists = prev.some((item) => item._id === food._id)
      if (exists) return prev.filter((item) => item._id !== food._id)
      const next = prev.length >= 2 ? [prev[1], food] : [...prev, food]
      if (next.length === 2) {
        setShowCompareModal(true)
      }
      return next
    })
  }

  const handleAddFood = async (food, multiplier = 1, chosenSlot = mealSlot) => {
    setAddingId(food._id)
    setToast('')
    setError('')
    try {
      const res = await addFoodToTrack({ foodId: food._id, date: trackDate })
      if (res?.data?._id) {
        saveTrackQuantity(res.data._id, multiplier)
        saveTrackMealSlot(res.data._id, chosenSlot)
      }
      const scaledCals = round1((Number(food.calories) || 0) * multiplier)
      setToast(
        `Added "${food.name}" (${multiplier}x • ${scaledCals} kcal) to ${chosenSlot} on ${trackDate}.`
      )
      setSelectedFood(null)
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to add food to tracker.')
    } finally {
      setAddingId(null)
    }
  }

  return (
    <div className="space-y-6 pb-8 animate-fade-up">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Explore <span className="text-[#4ade80]">Food Library</span>
          </h1>
          <p className="mt-1 text-sm text-emerald-100/75">
            Healthy choices for a balanced life — inspect micronutrients or log meals in one click.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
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

          <div className="flex items-center gap-2.5 glass-nav rounded-full px-4 py-2">
            <Calendar className="w-4 h-4 text-[#4ade80]" />
            <span className="text-xs text-emerald-100/75 font-medium">Log Date:</span>
            <input
              type="date"
              value={trackDate}
              onChange={(e) => setTrackDate(e.target.value)}
              className="bg-transparent text-xs font-bold text-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Category & Diet Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-gradient-to-r from-[#4ade80] to-[#22c55e] text-[#052310] shadow-[0_0_16px_rgba(74,222,128,0.35)]'
                  : 'glass-nav text-emerald-50/80 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOnlyRecommended((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
              onlyRecommended
                ? 'bg-gradient-to-r from-[#4ade80] to-[#22c55e] text-[#052310] shadow-[0_0_16px_rgba(74,222,128,0.35)]'
                : 'glass-nav text-emerald-200 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>For {activePurpose.shortLabel}</span>
          </button>

          <div className="flex items-center gap-1.5 glass-nav rounded-full p-1">
            {['All', 'Vegetarian', 'Non-Vegetarian'].map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setTypeFilter(type)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                  typeFilter === type
                    ? 'bg-[#4ade80] text-[#052310]'
                    : 'text-emerald-100/75 hover:text-white'
                }`}
              >
                {type === 'Non-Vegetarian' ? 'Non-Veg' : type}
              </button>
            ))}
          </div>
        </div>
      </div>

      {toast && (
        <div className="glass-card rounded-2xl border-emerald-400/40 px-4 py-3 text-sm text-emerald-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#4ade80]" />
            <span>{toast}</span>
          </div>
          <Link to="/tracker" className="text-xs font-bold text-[#4ade80] hover:underline">
            View Tracker →
          </Link>
        </div>
      )}

      {error && (
        <div className="glass-card rounded-2xl border-rose-400/40 px-4 py-3 text-sm text-rose-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Layout: 9 cols Food Grid + 3 cols Search & Promo Card matching reference */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-9">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="h-64 rounded-3xl glass-card animate-pulse" />
              ))}
            </div>
          ) : filteredFoods.length === 0 ? (
            <div className="glass-card rounded-3xl p-12 text-center">
              <p className="text-base font-semibold text-white">No foods found</p>
              <p className="text-sm text-emerald-100/65 mt-1">
                Try clearing your filters or searching with another keyword.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredFoods.map((food) => (
                <div
                  key={food._id}
                  className="group glass-card glass-card-hover rounded-3xl overflow-hidden flex flex-col"
                >
                  <div className="relative h-40 overflow-hidden bg-black/30">
                    <img
                      src={getFoodImage(food)}
                      alt={food.name}
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        const fb = getFoodFallbackImage(food)
                        if (e.currentTarget.src !== fb) e.currentTarget.src = fb
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#081a0f] via-transparent to-black/30" />

                    <span
                      className={`absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[11px] font-semibold backdrop-blur-md border flex items-center gap-1 ${
                        food.foodType === 'Vegetarian'
                          ? 'bg-emerald-950/75 border-emerald-400/40 text-emerald-300'
                          : 'bg-amber-950/75 border-amber-400/40 text-amber-300'
                      }`}
                    >
                      <Leaf className="w-3 h-3" />
                      {food.foodType === 'Vegetarian' ? 'Veg' : 'Non-Veg'}
                    </span>

                    <button
                      type="button"
                      disabled={addingId === food._id}
                      onClick={() => handleAddFood(food)}
                      className="absolute top-3 right-3 w-8 h-8 rounded-full bg-gradient-to-r from-[#4ade80] to-[#22c55e] text-[#052310] flex items-center justify-center shadow-lg hover:scale-110 transition cursor-pointer disabled:opacity-60"
                      title="Quick add to tracker"
                    >
                      <Plus className="w-4 h-4 stroke-[2.5]" />
                    </button>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-base font-bold text-white leading-snug">
                          {food.name}
                        </h3>
                        <span className="text-xs font-bold text-[#4ade80] shrink-0 flex items-center gap-0.5">
                          <Flame className="w-3.5 h-3.5" />
                          {food.calories} kcal
                        </span>
                      </div>
                      <p className="text-xs text-emerald-100/65 mt-0.5">
                        {food.category} • {food.servingSize} {food.servingUnit}
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-emerald-100/80 pt-2 border-t border-white/10">
                      <span>P: {food.protein}g • C: {food.carbs}g • F: {food.fats}g</span>
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => handleToggleCompare(food)}
                          className={`font-semibold inline-flex items-center gap-1 cursor-pointer transition ${
                            compareList.some((c) => c._id === food._id)
                              ? 'text-amber-300'
                              : 'text-emerald-200/75 hover:text-white'
                          }`}
                          title="Compare with another food"
                        >
                          <Scale className="w-3 h-3" />
                          <span>Compare</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedFood(food)}
                          className="text-[#4ade80] font-semibold inline-flex items-center gap-1 hover:underline cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Details</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Side Panel: Search + Eat Healthy Live Better Promo */}
        <aside className="xl:col-span-3 space-y-5 xl:sticky xl:top-24">
          <div className="glass-card rounded-3xl p-5 space-y-3">
            <h2 className="text-sm font-bold text-white">Search Catalog</h2>
            <form onSubmit={handleSearch} className="space-y-2.5">
              <div className="relative">
                <Search className="w-4 h-4 text-emerald-200/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search foods..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white/10 border border-white/15 text-sm text-white placeholder:text-emerald-100/50 focus:outline-none focus:border-[#4ade80]"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-full bg-gradient-to-r from-[#4ade80] to-[#22c55e] text-[#052310] text-xs font-bold hover:brightness-110 transition cursor-pointer"
                >
                  Search
                </button>
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('')
                      fetchFoods('')
                    }}
                    className="px-4 py-2 rounded-full bg-white/10 text-xs font-semibold text-white hover:bg-white/15 cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="glass-card rounded-3xl p-6 text-center space-y-4 overflow-hidden">
            <div>
              <h3 className="text-2xl font-extrabold text-white leading-tight">
                Eat Healthy <br />
                <span className="text-[#4ade80]">Live Better</span>
              </h3>
              <p className="text-xs text-emerald-100/75 mt-2">
                Good food, Good mood <span aria-hidden="true">❤️</span>
              </p>
            </div>

            <img
              src={PROMO_BOWL_IMG}
              alt="Healthy bowl"
              className="w-40 h-40 mx-auto rounded-full object-cover border-2 border-emerald-400/35 shadow-[0_12px_30px_rgba(0,0,0,0.5)] animate-float-slow"
            />

            <Link
              to="/tracker"
              className="inline-flex items-center justify-center gap-2 w-full py-2.5 rounded-full bg-gradient-to-r from-[#4ade80] to-[#22c55e] text-[#052310] text-xs font-bold shadow-[0_0_20px_rgba(74,222,128,0.35)] hover:brightness-110 transition"
            >
              <span>Open Meal Cart</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </aside>
      </div>

      <FoodDetailsModal
        food={selectedFood}
        onClose={() => setSelectedFood(null)}
        onAddTrack={handleAddFood}
        adding={Boolean(addingId)}
        defaultMealSlot={mealSlot}
      />

      <FoodCompareModal
        foods={showCompareModal ? compareList : []}
        onClose={() => setShowCompareModal(false)}
      />

      {compareList.length > 0 &&
        createPortal(
          <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[90] glass-nav rounded-full px-5 py-2.5 flex items-center gap-4 shadow-2xl border border-emerald-400/35">
            <span className="text-xs font-semibold text-white">
              Compare ({compareList.length}/2):{' '}
              <span className="text-[#4ade80]">
                {compareList.map((f) => f.name).join(' vs ')}
              </span>
            </span>
            {compareList.length === 2 && (
              <button
                type="button"
                onClick={() => setShowCompareModal(true)}
                className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#4ade80] to-[#22c55e] text-[#052310] text-xs font-bold cursor-pointer"
              >
                Compare Now
              </button>
            )}
            <button
              type="button"
              onClick={() => setCompareList([])}
              className="text-xs text-rose-300 hover:text-rose-200 cursor-pointer"
            >
              Clear
            </button>
          </div>,
          document.body
        )}
    </div>
  )
}
