import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Flame,
  Drumstick,
  Wheat,
  Droplets,
  Search,
  Plus,
  CalendarDays,
  ArrowRight,
  Clock,
  Sparkles,
  CheckCircle2,
  AlertCircle
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { getAllFoods, searchFoodsByName } from '../../services/foodService'
import {
  addFoodToTrack,
  getMyTrackByDate,
  getMyTrackHistory
} from '../../services/trackService'
import { formatDateTime, getTodayIso, round1, sumNutrition } from '../../utils/nutrition'
import StatCard from '../../components/common/StatCard'
import FoodDetailsModal from '../../components/common/FoodDetailsModal'
import {
  MacroBreakdownChart,
  TrackedCaloriesBarChart
} from '../../components/charts/NutritionCharts'

export default function UserDashboardPage() {
  const { user } = useAuth()
  const todayIso = getTodayIso()

  const [todayTracks, setTodayTracks] = useState([])
  const [recentTracks, setRecentTracks] = useState([])
  const [quickQuery, setQuickQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [loadingDashboard, setLoadingDashboard] = useState(true)
  const [searching, setSearching] = useState(false)
  const [addingId, setAddingId] = useState(null)
  const [selectedFood, setSelectedFood] = useState(null)
  const [toast, setToast] = useState(null)
  const [error, setError] = useState('')

  const loadDashboard = useCallback(async () => {
    if (!user?.id) return
    setLoadingDashboard(true)
    setError('')
    try {
      const [todayData, historyData, foodsData] = await Promise.all([
        getMyTrackByDate(user.id, todayIso),
        getMyTrackHistory(user.id),
        getAllFoods()
      ])
      setTodayTracks(Array.isArray(todayData) ? todayData : [])
      setRecentTracks(Array.isArray(historyData) ? historyData.slice(0, 6) : [])
      setSearchResults(Array.isArray(foodsData) ? foodsData.slice(0, 6) : [])
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to load dashboard nutrition data.')
    } finally {
      setLoadingDashboard(false)
    }
  }, [user?.id, todayIso])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  const handleQuickSearch = async (e) => {
    e.preventDefault()
    setSearching(true)
    setError('')
    try {
      const data = quickQuery.trim()
        ? await searchFoodsByName(quickQuery)
        : await getAllFoods()
      setSearchResults(Array.isArray(data) ? data.slice(0, 8) : [])
    } catch (err) {
      setError(err?.response?.data?.message || 'Food search failed.')
    } finally {
      setSearching(false)
    }
  }

  const handleAddToTracker = async (food) => {
    setAddingId(food._id)
    setToast(null)
    try {
      await addFoodToTrack({ foodId: food._id, date: todayIso })
      setToast(`Added "${food.name}" to today's tracker!`)
      setSelectedFood(null)
      const [todayData, historyData] = await Promise.all([
        getMyTrackByDate(user.id, todayIso),
        getMyTrackHistory(user.id)
      ])
      setTodayTracks(Array.isArray(todayData) ? todayData : [])
      setRecentTracks(Array.isArray(historyData) ? historyData.slice(0, 6) : [])
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not add food to tracker.')
    } finally {
      setAddingId(null)
    }
  }

  const totals = sumNutrition(todayTracks)

  return (
    <div className="space-y-7">
      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0e2618] via-[#091a10] to-[#06110b] border border-emerald-500/20 p-6 sm:p-8 shadow-xl">
        <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/25 text-xs font-semibold text-emerald-300 mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Daily Nutrition Overview</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Welcome back, <span className="text-[#34d399]">{user?.name || 'Healthy Tracker'}</span>
            </h1>
            <p className="mt-1.5 text-sm text-emerald-100/70 max-w-2xl">
              Review your real-time calorie and macronutrient intake for today ({todayIso}), search foods, and log meals in one click.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {user?.height && user?.weight && (
              <div className="px-4 py-2.5 rounded-2xl bg-[#07140d] border border-emerald-500/20 text-xs">
                <p className="text-emerald-200/60">Profile Metrics</p>
                <p className="font-semibold text-white mt-0.5">
                  {user.age ? `${user.age} yrs • ` : ''}
                  {user.height} cm • {user.weight} kg
                </p>
              </div>
            )}
            <Link
              to="/tracker"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#22c55e] to-[#16a34a] text-white font-semibold text-sm shadow-[0_8px_24px_rgba(34,197,94,0.3)] hover:brightness-110 transition"
            >
              <CalendarDays className="w-4 h-4" />
              <span>View Daily History</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Notifications */}
      {toast && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/35 px-4 py-3 text-sm text-emerald-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{toast}</span>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-xs text-emerald-300 hover:text-white cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-rose-500/10 border border-rose-500/35 px-4 py-3 text-sm text-rose-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Today's Macro Stat Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Today's Calories"
          value={loadingDashboard ? '—' : round1(totals.calories)}
          unit="kcal"
          subtitle={`${totals.items} food ${totals.items === 1 ? 'item' : 'items'} logged today`}
          icon={Flame}
          accent="emerald"
        />
        <StatCard
          title="Protein Intake"
          value={loadingDashboard ? '—' : round1(totals.protein)}
          unit="g"
          subtitle={`Fiber: ${round1(totals.fiber)} g`}
          icon={Drumstick}
          accent="teal"
        />
        <StatCard
          title="Carbohydrates"
          value={loadingDashboard ? '—' : round1(totals.carbs)}
          unit="g"
          subtitle={`Sugar: ${round1(totals.sugar)} g`}
          icon={Wheat}
          accent="lime"
        />
        <StatCard
          title="Fat Intake"
          value={loadingDashboard ? '—' : round1(totals.fats)}
          unit="g"
          subtitle={`Sodium: ${round1(totals.sodium)} mg`}
          icon={Droplets}
          accent="amber"
        />
      </section>

      {/* Daily Nutrition Charts */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-[#0b1b12]/90 border border-emerald-500/15 p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-white">Today&apos;s Macro Breakdown</h2>
              <p className="text-xs text-emerald-200/60">Protein, Carbs, and Fats in grams</p>
            </div>
          </div>
          <MacroBreakdownChart totals={totals} />
        </div>

        <div className="rounded-2xl bg-[#0b1b12]/90 border border-emerald-500/15 p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-white">Calories by Logged Food</h2>
              <p className="text-xs text-emerald-200/60">Breakdown of today&apos;s tracked meals</p>
            </div>
          </div>
          <TrackedCaloriesBarChart tracks={todayTracks} />
        </div>
      </section>

      {/* Quick Food Search & Recent Food Activities */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Quick Food Search + Add */}
        <div className="lg:col-span-7 rounded-2xl bg-[#0b1b12]/90 border border-emerald-500/15 p-6 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-lg font-bold text-white">Quick Food Search</h2>
              <p className="text-xs text-emerald-200/60">Search your nutrition catalog and log immediately</p>
            </div>
            <Link
              to="/foods"
              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1"
            >
              <span>Browse All Foods</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <form onSubmit={handleQuickSearch} className="flex gap-2 mb-5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-emerald-300/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Search food name (e.g. Banana, Oats, Paneer)..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#06110b] border border-emerald-500/25 text-sm text-white placeholder:text-emerald-100/35 focus:outline-none focus:border-emerald-400"
              />
            </div>
            <button
              type="submit"
              disabled={searching}
              className="px-4 py-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/35 text-sm font-semibold text-emerald-300 hover:bg-emerald-500/30 transition cursor-pointer"
            >
              {searching ? 'Searching...' : 'Search'}
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {searchResults.length === 0 ? (
              <p className="col-span-full text-sm text-emerald-200/50 py-8 text-center">
                No foods matched your search query.
              </p>
            ) : (
              searchResults.map((food) => (
                <div
                  key={food._id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#07130c] border border-emerald-500/15 hover:border-emerald-400/35 transition"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedFood(food)}
                    className="flex items-center gap-3 text-left min-w-0 flex-1 cursor-pointer"
                  >
                    <img
                      src={food.image}
                      alt={food.name}
                      className="w-12 h-12 rounded-xl object-cover bg-[#0d2216] shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{food.name}</p>
                      <p className="text-xs text-emerald-200/60">
                        {food.calories} kcal • {food.protein}g P
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    disabled={addingId === food._id}
                    onClick={() => handleAddToTracker(food)}
                    className="p-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white shrink-0 transition cursor-pointer disabled:opacity-50"
                    title="Add to Today's Tracker"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Food Activities */}
        <div className="lg:col-span-5 rounded-2xl bg-[#0b1b12]/90 border border-emerald-500/15 p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-white">Recent Food Activities</h2>
              <p className="text-xs text-emerald-200/60">Your latest tracked meals across dates</p>
            </div>
            <Clock className="w-4 h-4 text-emerald-400" />
          </div>

          <div className="space-y-3 flex-1">
            {recentTracks.length === 0 ? (
              <div className="h-full min-h-[180px] flex flex-col items-center justify-center text-center text-sm text-emerald-200/50 border border-dashed border-emerald-500/20 rounded-xl p-4">
                <p>No food activities logged yet.</p>
                <p className="text-xs mt-1">Use Quick Food Search to track your first meal.</p>
              </div>
            ) : (
              recentTracks.map((entry) => (
                <div
                  key={entry._id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#07130c] border border-emerald-500/15"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {entry.foodId?.image && (
                      <img
                        src={entry.foodId.image}
                        alt={entry.foodId?.name}
                        className="w-10 h-10 rounded-lg object-cover shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">
                        {entry.foodId?.name || 'Food item'}
                      </p>
                      <p className="text-[11px] text-emerald-200/55">
                        {entry.date} • {formatDateTime(entry.createdAt)}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-emerald-300 shrink-0">
                    {entry.foodId?.calories ?? 0} kcal
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      <FoodDetailsModal
        food={selectedFood}
        onClose={() => setSelectedFood(null)}
        onAddTrack={handleAddToTracker}
        adding={Boolean(addingId)}
      />
    </div>
  )
}
