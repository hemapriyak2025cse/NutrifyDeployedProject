import { createPortal } from 'react-dom'
import { X, Scale, Trophy } from 'lucide-react'
import { getFoodFallbackImage, getFoodImage } from '../../utils/foodImages'

const COMPARE_METRICS = [
  { key: 'calories', label: 'Calories', unit: 'kcal', better: 'lower' },
  { key: 'protein', label: 'Protein', unit: 'g', better: 'higher' },
  { key: 'carbs', label: 'Carbohydrates', unit: 'g', better: 'neutral' },
  { key: 'fats', label: 'Fats', unit: 'g', better: 'lower' },
  { key: 'fiber', label: 'Fiber', unit: 'g', better: 'higher' },
  { key: 'sugar', label: 'Sugar', unit: 'g', better: 'lower' },
  { key: 'sodium', label: 'Sodium', unit: 'mg', better: 'lower' },
  { key: 'potassium', label: 'Potassium', unit: 'mg', better: 'higher' },
  { key: 'vitaminC', label: 'Vitamin C', unit: 'mg', better: 'higher' },
  { key: 'calcium', label: 'Calcium', unit: 'mg', better: 'higher' },
  { key: 'iron', label: 'Iron', unit: 'mg', better: 'higher' }
]

export default function FoodCompareModal({ foods = [], onClose }) {
  if (!foods || foods.length < 2) return null
  const [foodA, foodB] = foods

  const getWinner = (metric) => {
    const a = Number(foodA[metric.key]) || 0
    const b = Number(foodB[metric.key]) || 0
    if (metric.better === 'neutral' || a === b) return null
    if (metric.better === 'higher') return a > b ? 'A' : 'B'
    return a < b ? 'A' : 'B'
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-3xl glass-card overflow-hidden max-h-[90vh] flex flex-col animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Scale className="w-5 h-5 text-[#4ade80]" />
            <h2 className="text-lg font-bold text-white">Side-by-Side Nutrition Comparison</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          {/* Food Headers */}
          <div className="grid grid-cols-3 gap-4 items-center">
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-200/60">
              Nutrient (per serving)
            </div>
            {[foodA, foodB].map((f) => (
              <div key={f._id} className="glass-subcard rounded-2xl p-3 flex items-center gap-3">
                <img
                  src={getFoodImage(f)}
                  alt={f.name}
                  onError={(e) => {
                    const fb = getFoodFallbackImage(f)
                    if (e.currentTarget.src !== fb) e.currentTarget.src = fb
                  }}
                  className="w-12 h-12 rounded-xl object-cover shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-white truncate">{f.name}</p>
                  <p className="text-[11px] text-emerald-200/70">
                    {f.servingSize} {f.servingUnit}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Comparison Table */}
          <div className="rounded-2xl glass-subcard overflow-hidden divide-y divide-white/10">
            {COMPARE_METRICS.map((m) => {
              const winner = getWinner(m)
              return (
                <div
                  key={m.key}
                  className="grid grid-cols-3 gap-4 px-4 py-3 items-center text-sm"
                >
                  <span className="text-emerald-100/80 font-medium">{m.label}</span>
                  <span
                    className={`font-bold flex items-center gap-1.5 ${
                      winner === 'A' ? 'text-[#4ade80]' : 'text-white'
                    }`}
                  >
                    {foodA[m.key]} {m.unit}
                    {winner === 'A' && <Trophy className="w-3.5 h-3.5 text-[#4ade80]" />}
                  </span>
                  <span
                    className={`font-bold flex items-center gap-1.5 ${
                      winner === 'B' ? 'text-[#4ade80]' : 'text-white'
                    }`}
                  >
                    {foodB[m.key]} {m.unit}
                    {winner === 'B' && <Trophy className="w-3.5 h-3.5 text-[#4ade80]" />}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>,
    document.body
  )
}
