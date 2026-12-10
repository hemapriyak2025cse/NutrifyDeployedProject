import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarDays,
  Flame,
  Drumstick,
  Wheat,
  Droplets,
  Trash2,
  Plus,
  AlertCircle,
  CheckCircle2
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { deleteTrackEntry, getMyTrackByDate } from '../../services/trackService'
import {
  formatDateTime,
  formatDisplayDate,
  getTodayIso,
  round1,
  sumNutrition
} from '../../utils/nutrition'
import StatCard from '../../components/common/StatCard'
import FoodDetailsModal from '../../components/common/FoodDetailsModal'

export default function TrackerPage() {
  const { user } = useAuth()
  const [selectedDate, setSelectedDate] = useState(getTodayIso())
  const [tracks, setTracks] = useState([])
  const [loading, setLoading] = useState(true)
  const [removingId, setRemovingId] = useState(null)
  const [selectedFood, setSelectedFood] = useState(null)
  const [toast, setToast] = useState('')
  const [error, setError] = useState('')

  const loadTracks = useCallback(async () => {
    if (!user?.id || !selectedDate) return
    setLoading(true)
    setError('')
    try {
      const data = await getMyTrackByDate(user.id, selectedDate)
      setTracks(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load daily food history.')
    } finally {
      setLoading(false)
    }
  }, [user?.id, selectedDate])

  useEffect(() => {
    loadTracks()
  }, [loadTracks])

  const handleDeleteEntry = async (trackId, foodName) => {
    setRemovingId(trackId)
    setToast('')
    setError('')
    try {
      await deleteTrackEntry(trackId)
      setTracks((prev) => prev.filter((item) => item._id !== trackId))
      setToast(`Removed "${foodName || 'entry'}" from ${selectedDate}.`)
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not remove tracked entry.')
    } finally {
      setRemovingId(null)
    }
  }

  const totals = sumNutrition(tracks)

  const shiftDate = (offsetDays) => {
    const [y, m, d] = selectedDate.split('-').map(Number)
    const dt = new Date(y, m - 1, d + offsetDays)
    const ny = dt.getFullYear()
    const nm = String(dt.getMonth() + 1).padStart(2, '0')
    const nd = String(dt.getDate()).padStart(2, '0')
    setSelectedDate(`${ny}-${nm}-${nd}`)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Daily <span className="text-[#34d399]">Food Tracker</span>
          </h1>
          <p className="mt-1 text-sm text-emerald-100/65">
            Viewing nutrition log for <strong className="text-white">{formatDisplayDate(selectedDate)}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => shiftDate(-1)}
            className="px-3.5 py-2 rounded-xl bg-[#0b1b12] border border-emerald-500/20 text-xs font-semibold text-emerald-100 hover:border-emerald-400/40 cursor-pointer"
          >
            Previous Day
          </button>
          <div className="flex items-center gap-2 bg-[#0b1b12] border border-emerald-500/30 rounded-xl px-3.5 py-2">
            <CalendarDays className="w-4 h-4 text-emerald-400" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent text-sm font-semibold text-white focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setSelectedDate(getTodayIso())}
            className="px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 cursor-pointer"
          >
            Today
          </button>
          <Link
            to="/foods"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#22c55e] to-[#16a34a] text-white text-xs font-semibold shadow-md hover:brightness-110 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add Food</span>
          </Link>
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

      {/* Totals from actual tracked items */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Calories"
          value={round1(totals.calories)}
          unit="kcal"
          subtitle={`${totals.items} logged ${totals.items === 1 ? 'meal' : 'meals'}`}
          icon={Flame}
          accent="emerald"
        />
        <StatCard
          title="Protein"
          value={round1(totals.protein)}
          unit="g"
          subtitle={`Iron: ${round1(totals.iron)} mg • Calcium: ${round1(totals.calcium)} mg`}
          icon={Drumstick}
          accent="teal"
        />
        <StatCard
          title="Carbohydrates"
          value={round1(totals.carbs)}
          unit="g"
          subtitle={`Fiber: ${round1(totals.fiber)} g • Sugar: ${round1(totals.sugar)} g`}
          icon={Wheat}
          accent="lime"
        />
        <StatCard
          title="Fats"
          value={round1(totals.fats)}
          unit="g"
          subtitle={`Potassium: ${round1(totals.potassium)} mg • Vit C: ${round1(totals.vitaminC)} mg`}
          icon={Droplets}
          accent="amber"
        />
      </div>

      {/* Logged Foods List */}
      <div className="rounded-2xl bg-[#0b1b12]/90 border border-emerald-500/15 overflow-hidden">
        <div className="px-6 py-4 border-b border-emerald-500/15 flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">Logged Meals</h2>
          <span className="text-xs font-medium text-emerald-200/65">
            {tracks.length} {tracks.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-emerald-200/60">Loading daily tracker...</div>
        ) : tracks.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <p className="text-base font-semibold text-white">No meals recorded for this date</p>
            <p className="text-sm text-emerald-200/60">
              Browse the food catalog to log your meals and compute nutrition totals.
            </p>
            <Link
              to="/foods"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#22c55e] to-[#16a34a] text-white text-sm font-semibold"
            >
              <Plus className="w-4 h-4" />
              <span>Browse Foods</span>
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-emerald-500/10">
            {tracks.map((entry) => {
              const food = entry.foodId
              if (!food) return null
              return (
                <div
                  key={entry._id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-emerald-500/5 transition"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedFood(food)}
                    className="flex items-center gap-4 text-left cursor-pointer"
                  >
                    <img
                      src={food.image}
                      alt={food.name}
                      className="w-14 h-14 rounded-xl object-cover shrink-0 border border-emerald-500/20"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-base font-bold text-white">{food.name}</p>
                        <span className="px-2 py-0.5 rounded-full text-[11px] bg-emerald-500/15 text-emerald-300">
                          {food.category}
                        </span>
                      </div>
                      <p className="text-xs text-emerald-200/60 mt-1">
                        {food.servingSize} {food.servingUnit} • Logged at {formatDateTime(entry.createdAt)}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center justify-between sm:justify-end gap-5">
                    <div className="flex items-center gap-4 text-xs">
                      <div className="text-right">
                        <p className="text-emerald-200/55">Calories</p>
                        <p className="font-bold text-white">{food.calories} kcal</p>
                      </div>
                      <div className="text-right">
                        <p className="text-emerald-200/55">P / C / F</p>
                        <p className="font-semibold text-emerald-300">
                          {food.protein}g / {food.carbs}g / {food.fats}g
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={removingId === entry._id}
                      onClick={() => handleDeleteEntry(entry._id, food.name)}
                      className="p-2.5 rounded-xl border border-rose-500/25 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 disabled:opacity-50 transition cursor-pointer"
                      title="Remove from tracker"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <FoodDetailsModal food={selectedFood} onClose={() => setSelectedFood(null)} />
    </div>
  )
}
