import { useEffect, useMemo, useState } from 'react'
import { Search, Plus, Leaf, Flame, Calendar, CheckCircle2, AlertCircle, Eye } from 'lucide-react'
import { getAllFoods, searchFoodsByName } from '../../services/foodService'
import { addFoodToTrack } from '../../services/trackService'
import { getTodayIso } from '../../utils/nutrition'
import FoodDetailsModal from '../../components/common/FoodDetailsModal'

export default function FoodsPage() {
  const [foods, setFoods] = useState([])
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [typeFilter, setTypeFilter] = useState('All')
  const [trackDate, setTrackDate] = useState(getTodayIso())
  const [loading, setLoading] = useState(true)
  const [addingId, setAddingId] = useState(null)
  const [selectedFood, setSelectedFood] = useState(null)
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
    return foods.filter((food) => {
      const matchesCategory = categoryFilter === 'All' || food.category === categoryFilter
      const matchesType = typeFilter === 'All' || food.foodType === typeFilter
      return matchesCategory && matchesType
    })
  }, [foods, categoryFilter, typeFilter])

  const handleSearch = (e) => {
    e.preventDefault()
    fetchFoods(query)
  }

  const handleAddFood = async (food) => {
    setAddingId(food._id)
    setToast('')
    setError('')
    try {
      await addFoodToTrack({ foodId: food._id, date: trackDate })
      setToast(`Added "${food.name}" to tracker for ${trackDate}.`)
      setSelectedFood(null)
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to add food to tracker.')
    } finally {
      setAddingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Nutrition <span className="text-[#34d399]">Food Explorer</span>
          </h1>
          <p className="mt-1 text-sm text-emerald-100/65">
            Browse verified foods, inspect full micronutrients, and log servings to your daily tracker.
          </p>
        </div>

        <div className="flex items-center gap-2.5 bg-[#0b1b12] border border-emerald-500/25 rounded-xl px-3.5 py-2">
          <Calendar className="w-4 h-4 text-emerald-400" />
          <span className="text-xs text-emerald-200/70 font-medium">Log Date:</span>
          <input
            type="date"
            value={trackDate}
            onChange={(e) => setTrackDate(e.target.value)}
            className="bg-transparent text-sm font-semibold text-white focus:outline-none"
          />
        </div>
      </div>

      {/* Search + Filters */}
      <div className="rounded-2xl bg-[#0b1b12]/90 border border-emerald-500/15 p-4 space-y-4">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-emerald-300/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search foods by name..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#06110b] border border-emerald-500/25 text-sm text-white placeholder:text-emerald-100/35 focus:outline-none focus:border-emerald-400"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#22c55e] to-[#16a34a] text-white text-sm font-semibold hover:brightness-110 transition cursor-pointer"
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
                className="px-4 py-2.5 rounded-xl border border-emerald-500/25 text-sm font-medium text-emerald-100 hover:bg-emerald-500/10 cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-emerald-500 text-white'
                    : 'bg-[#07130c] border border-emerald-500/15 text-emerald-100/70 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {['All', 'Vegetarian', 'Non-Vegetarian'].map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setTypeFilter(type)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                  typeFilter === type
                    ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                    : 'bg-[#07130c] border-emerald-500/15 text-emerald-100/65 hover:text-white'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>
      </div>

      {toast && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/35 px-4 py-3 text-sm text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-rose-500/10 border border-rose-500/35 px-4 py-3 text-sm text-rose-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Food Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-72 rounded-2xl bg-[#0b1b12]/60 border border-emerald-500/10 animate-pulse"
            />
          ))}
        </div>
      ) : filteredFoods.length === 0 ? (
        <div className="rounded-2xl bg-[#0b1b12] border border-emerald-500/15 p-12 text-center">
          <p className="text-base font-semibold text-white">No foods found</p>
          <p className="text-sm text-emerald-200/60 mt-1">
            Try clearing your filters or searching with another term.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredFoods.map((food) => (
            <div
              key={food._id}
              className="group rounded-2xl bg-[#0b1b12]/90 border border-emerald-500/15 overflow-hidden hover:border-emerald-400/40 transition-all flex flex-col shadow-lg"
            >
              <div className="relative h-44 bg-[#07130c] overflow-hidden">
                <img
                  src={food.image}
                  alt={food.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b1b12] via-transparent to-black/30" />
                <div className="absolute top-3 left-3 flex items-center gap-1.5">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-black/60 backdrop-blur-sm border border-white/15 text-emerald-200">
                    {food.category}
                  </span>
                </div>
                <span
                  className={`absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-[11px] font-semibold backdrop-blur-sm border flex items-center gap-1 ${
                    food.foodType === 'Vegetarian'
                      ? 'bg-emerald-950/80 border-emerald-400/40 text-emerald-300'
                      : 'bg-amber-950/80 border-amber-400/40 text-amber-300'
                  }`}
                >
                  <Leaf className="w-3 h-3" />
                  {food.foodType === 'Vegetarian' ? 'Veg' : 'Non-Veg'}
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-lg font-bold text-white leading-snug">{food.name}</h3>
                    <span className="text-xs font-medium text-emerald-200/70 shrink-0">
                      {food.servingSize} {food.servingUnit}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-4 gap-2 text-center">
                    <div className="rounded-xl bg-[#07130c] border border-emerald-500/15 py-2">
                      <p className="text-[10px] text-emerald-200/55 flex items-center justify-center gap-0.5">
                        <Flame className="w-3 h-3 text-emerald-400" /> kcal
                      </p>
                      <p className="text-sm font-bold text-white mt-0.5">{food.calories}</p>
                    </div>
                    <div className="rounded-xl bg-[#07130c] border border-emerald-500/15 py-2">
                      <p className="text-[10px] text-emerald-200/55">Protein</p>
                      <p className="text-sm font-bold text-teal-300 mt-0.5">{food.protein}g</p>
                    </div>
                    <div className="rounded-xl bg-[#07130c] border border-emerald-500/15 py-2">
                      <p className="text-[10px] text-emerald-200/55">Carbs</p>
                      <p className="text-sm font-bold text-lime-300 mt-0.5">{food.carbs}g</p>
                    </div>
                    <div className="rounded-xl bg-[#07130c] border border-emerald-500/15 py-2">
                      <p className="text-[10px] text-emerald-200/55">Fats</p>
                      <p className="text-sm font-bold text-amber-300 mt-0.5">{food.fats}g</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedFood(food)}
                    className="flex-1 py-2.5 rounded-xl border border-emerald-500/25 text-xs font-semibold text-emerald-100 hover:bg-emerald-500/10 flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Details</span>
                  </button>
                  <button
                    type="button"
                    disabled={addingId === food._id}
                    onClick={() => handleAddFood(food)}
                    className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#22c55e] to-[#16a34a] text-white text-xs font-semibold hover:brightness-110 disabled:opacity-60 flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{addingId === food._id ? 'Adding...' : 'Track Food'}</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <FoodDetailsModal
        food={selectedFood}
        onClose={() => setSelectedFood(null)}
        onAddTrack={handleAddFood}
        adding={Boolean(addingId)}
      />
    </div>
  )
}
