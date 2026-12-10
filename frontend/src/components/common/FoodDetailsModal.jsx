import { X, Flame, Drumstick, Wheat, Droplets, Plus, Leaf } from 'lucide-react'

export default function FoodDetailsModal({ food, onClose, onAddTrack, adding = false }) {
  if (!food) return null

  const nutrients = [
    { label: 'Fiber', value: `${food.fiber} g` },
    { label: 'Sugar', value: `${food.sugar} g` },
    { label: 'Saturated Fat', value: `${food.saturatedFat} g` },
    { label: 'Cholesterol', value: `${food.cholesterol} mg` },
    { label: 'Sodium', value: `${food.sodium} mg` },
    { label: 'Potassium', value: `${food.potassium} mg` },
    { label: 'Vitamin C', value: `${food.vitaminC} mg` },
    { label: 'Calcium', value: `${food.calcium} mg` },
    { label: 'Iron', value: `${food.iron} mg` }
  ]

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-3xl bg-[#0a1910] border border-emerald-500/25 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header image */}
        <div className="relative h-52 bg-[#06100a] shrink-0">
          <img
            src={food.image}
            alt={food.name}
            className="w-full h-full object-cover opacity-85"
            onError={(e) => {
              e.currentTarget.style.display = 'none'
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a1910] via-[#0a1910]/40 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/60 border border-white/15 flex items-center justify-center text-white hover:bg-emerald-500/30 transition cursor-pointer"
            aria-label="Close food details"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="absolute bottom-4 left-6 right-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 border border-emerald-400/35 text-emerald-300">
                  {food.category}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border flex items-center gap-1 ${
                    food.foodType === 'Vegetarian'
                      ? 'bg-green-500/20 border-green-400/35 text-green-300'
                      : 'bg-amber-500/20 border-amber-400/35 text-amber-300'
                  }`}
                >
                  <Leaf className="w-3 h-3" />
                  {food.foodType}
                </span>
              </div>
              <h2 className="text-2xl font-bold text-white">{food.name}</h2>
            </div>
            <div className="text-right">
              <p className="text-xs text-emerald-200/70">Serving Size</p>
              <p className="text-base font-semibold text-white">
                {food.servingSize} {food.servingUnit}
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-[#0e2317] border border-emerald-500/20 p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-emerald-300/80 font-medium">
                <Flame className="w-3.5 h-3.5 text-emerald-400" /> Calories
              </div>
              <p className="mt-1 text-xl font-bold text-white">{food.calories} kcal</p>
            </div>
            <div className="rounded-xl bg-[#0e2317] border border-emerald-500/20 p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-emerald-300/80 font-medium">
                <Drumstick className="w-3.5 h-3.5 text-teal-400" /> Protein
              </div>
              <p className="mt-1 text-xl font-bold text-white">{food.protein} g</p>
            </div>
            <div className="rounded-xl bg-[#0e2317] border border-emerald-500/20 p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-emerald-300/80 font-medium">
                <Wheat className="w-3.5 h-3.5 text-lime-400" /> Carbs
              </div>
              <p className="mt-1 text-xl font-bold text-white">{food.carbs} g</p>
            </div>
            <div className="rounded-xl bg-[#0e2317] border border-emerald-500/20 p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-emerald-300/80 font-medium">
                <Droplets className="w-3.5 h-3.5 text-amber-400" /> Fats
              </div>
              <p className="mt-1 text-xl font-bold text-white">{food.fats} g</p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-emerald-200/70 mb-3">
              Detailed Micronutrients &amp; Breakdown
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {nutrients.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#07130c] border border-emerald-500/15 text-sm"
                >
                  <span className="text-emerald-100/70">{item.label}</span>
                  <span className="font-semibold text-white">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        {onAddTrack && (
          <div className="p-5 border-t border-emerald-500/15 bg-[#08150d] flex items-center justify-end gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-emerald-500/25 text-sm font-medium text-emerald-100 hover:bg-emerald-500/10 transition cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              disabled={adding}
              onClick={() => onAddTrack(food)}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#22c55e] to-[#16a34a] text-white font-semibold text-sm shadow-[0_8px_20px_rgba(34,197,94,0.3)] hover:brightness-110 disabled:opacity-60 flex items-center gap-2 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {adding ? 'Adding...' : 'Add to Daily Tracker'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
