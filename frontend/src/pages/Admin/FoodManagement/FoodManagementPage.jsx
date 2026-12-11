import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Search,
  PlusCircle,
  Eye,
  Pencil,
  Trash2,
  Leaf,
  AlertCircle,
  CheckCircle2
} from 'lucide-react'
import { getAllFoods } from '../../../services/foodService'
import { deleteFood } from '../../../services/adminService'
import { getFoodFallbackImage, getFoodImage } from '../../../utils/foodImages'
import FoodDetailsModal from '../../../components/common/FoodDetailsModal'
import ConfirmDialog from '../../../components/common/ConfirmDialog'

export default function FoodManagementPage({ mode = 'overview' }) {
  const [foods, setFoods] = useState([])
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [typeFilter, setTypeFilter] = useState('All')
  const [loading, setLoading] = useState(true)
  const [selectedFood, setSelectedFood] = useState(null)
  const [foodToDelete, setFoodToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [toast, setToast] = useState('')
  const [error, setError] = useState('')

  const loadFoods = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await getAllFoods()
      setFoods(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load foods.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadFoods()
  }, [loadFoods])

  const categories = useMemo(() => {
    const set = new Set(foods.map((f) => f.category).filter(Boolean))
    return ['All', ...Array.from(set).sort()]
  }, [foods])

  const filteredFoods = useMemo(() => {
    const q = search.trim().toLowerCase()
    return foods.filter((f) => {
      const matchQuery =
        !q || f.name.toLowerCase().includes(q) || f.category.toLowerCase().includes(q)
      const matchCat = categoryFilter === 'All' || f.category === categoryFilter
      const matchType = typeFilter === 'All' || f.foodType === typeFilter
      return matchQuery && matchCat && matchType
    })
  }, [foods, search, categoryFilter, typeFilter])

  const handleConfirmDelete = async () => {
    if (!foodToDelete) return
    setDeleting(true)
    setError('')
    setToast('')
    try {
      await deleteFood(foodToDelete._id)
      setToast(`Deleted "${foodToDelete.name}" and logged DELETE event.`)
      setFoods((prev) => prev.filter((item) => item._id !== foodToDelete._id))
      setFoodToDelete(null)
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete food item.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {mode === 'manage' ? (
              <>
                Manage <span className="text-[#34d399]">Foods</span>
              </>
            ) : (
              <>
                Food <span className="text-[#34d399]">Management</span>
              </>
            )}
          </h1>
          <p className="mt-1 text-sm text-emerald-100/65">
            Inspect, search, edit, or remove foods in the Nutrify catalog ({foods.length} total).
          </p>
        </div>

        <Link
          to="/admin/foods/add"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#22c55e] to-[#16a34a] text-white text-sm font-semibold shadow-lg hover:brightness-110 transition"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add New Food</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="glass-card rounded-3xl p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-emerald-300/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by food name or category..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#06110b] border border-emerald-500/25 text-sm text-white placeholder:text-emerald-100/35 focus:outline-none focus:border-emerald-400"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl bg-[#06110b] border border-emerald-500/25 text-sm text-white focus:outline-none focus:border-emerald-400"
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat === 'All' ? 'All Categories' : cat}
            </option>
          ))}
        </select>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl bg-[#06110b] border border-emerald-500/25 text-sm text-white focus:outline-none focus:border-emerald-400"
        >
          <option value="All">All Types</option>
          <option value="Vegetarian">Vegetarian</option>
          <option value="Non-Vegetarian">Non-Vegetarian</option>
        </select>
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

      {/* Professional Data Table */}
      <div className="glass-card rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-emerald-500/15 bg-[#07140d] text-[11px] font-bold uppercase tracking-wider text-emerald-200/65">
                <th className="py-3.5 px-5">Food Item</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Type</th>
                <th className="py-3.5 px-4">Serving</th>
                <th className="py-3.5 px-4">Calories</th>
                <th className="py-3.5 px-4">P / C / F (g)</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-500/10 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-emerald-200/60">
                    Loading food catalog...
                  </td>
                </tr>
              ) : filteredFoods.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-emerald-200/60">
                    No food items match your filters.
                  </td>
                </tr>
              ) : (
                filteredFoods.map((food) => (
                  <tr key={food._id} className="hover:bg-emerald-500/5 transition">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <img
                          src={getFoodImage(food)}
                          alt={food.name}
                          onError={(e) => {
                            const fb = getFoodFallbackImage(food)
                            if (e.currentTarget.src !== fb) e.currentTarget.src = fb
                          }}
                          className="w-10 h-10 rounded-lg object-cover bg-[#06110b] shrink-0"
                        />
                        <span className="font-semibold text-white">{food.name}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-emerald-100/80">{food.category}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                          food.foodType === 'Vegetarian'
                            ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300'
                            : 'bg-amber-500/15 border-amber-400/30 text-amber-300'
                        }`}
                      >
                        <Leaf className="w-3 h-3" />
                        {food.foodType === 'Vegetarian' ? 'Veg' : 'Non-Veg'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-emerald-100/75">
                      {food.servingSize} {food.servingUnit}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-white">{food.calories} kcal</td>
                    <td className="py-3.5 px-4 text-xs text-emerald-200/80">
                      {food.protein} / {food.carbs} / {food.fats}
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedFood(food)}
                          className="p-2 rounded-lg bg-[#06110b] border border-emerald-500/20 text-emerald-200 hover:border-emerald-400 hover:text-white transition cursor-pointer"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <Link
                          to={`/admin/foods/edit/${food._id}`}
                          className="p-2 rounded-lg bg-[#06110b] border border-amber-500/25 text-amber-300 hover:bg-amber-500/15 transition"
                          title="Edit Food"
                        >
                          <Pencil className="w-4 h-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setFoodToDelete(food)}
                          className="p-2 rounded-lg bg-[#06110b] border border-rose-500/25 text-rose-300 hover:bg-rose-500/15 transition cursor-pointer"
                          title="Delete Food"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <FoodDetailsModal food={selectedFood} onClose={() => setSelectedFood(null)} />

      <ConfirmDialog
        open={Boolean(foodToDelete)}
        title="Delete Food Item"
        message={`Are you sure you want to permanently delete "${foodToDelete?.name}"? This action cannot be undone and will be recorded in the Admin Activity Logs.`}
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setFoodToDelete(null)}
      />
    </div>
  )
}
