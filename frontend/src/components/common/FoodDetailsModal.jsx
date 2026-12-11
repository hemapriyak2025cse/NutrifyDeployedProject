import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { X, Flame, Drumstick, Wheat, Droplets, Plus, Minus, Leaf } from 'lucide-react'
import { round1 } from '../../utils/nutrition'
import { getFoodFallbackImage, getFoodImage } from '../../utils/foodImages'
import { MEAL_SLOTS, getDefaultMealSlotByTime } from '../../utils/userGoals'

const QUICK_MULTIPLIERS = [0.5, 1, 1.5, 2, 3]

export default function FoodDetailsModal({
  food,
  onClose,
  onAddTrack,
  adding = false,
  defaultMealSlot
}) {
  const [multiplier, setMultiplier] = useState(1)
  const [mealSlot, setMealSlot] = useState(defaultMealSlot || getDefaultMealSlotByTime())

  useEffect(() => {
    setMultiplier(1)
    setMealSlot(defaultMealSlot || getDefaultMealSlotByTime())
  }, [food?._id, defaultMealSlot])

  if (!food) return null

  const baseServing = Number(food.servingSize) || 100
  const scaledAmount = round1(baseServing * multiplier)

  const handleAmountChange = (rawAmount) => {
    const num = Number(rawAmount)
    if (!Number.isFinite(num) || num <= 0) return
    setMultiplier(Math.max(0.1, Math.min(50, Math.round((num / baseServing) * 100) / 100)))
  }

  const nutrients = [
    { label: 'Fiber', value: `${round1(food.fiber * multiplier)} g` },
    { label: 'Sugar', value: `${round1(food.sugar * multiplier)} g` },
    { label: 'Saturated Fat', value: `${round1(food.saturatedFat * multiplier)} g` },
    { label: 'Cholesterol', value: `${round1(food.cholesterol * multiplier)} mg` },
    { label: 'Sodium', value: `${round1(food.sodium * multiplier)} mg` },
    { label: 'Potassium', value: `${round1(food.potassium * multiplier)} mg` },
    { label: 'Vitamin C', value: `${round1(food.vitaminC * multiplier)} mg` },
    { label: 'Calcium', value: `${round1(food.calcium * multiplier)} mg` },
    { label: 'Iron', value: `${round1(food.iron * multiplier)} mg` }
  ]

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-3xl glass-card overflow-hidden max-h-[90vh] flex flex-col animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header image */}
        <div className="relative h-48 bg-[#06100a] shrink-0">
          <img
            src={getFoodImage(food)}
            alt={food.name}
            className="w-full h-full object-cover opacity-85"
            onError={(e) => {
              const fb = getFoodFallbackImage(food)
              if (e.currentTarget.src !== fb) e.currentTarget.src = fb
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
              <p className="text-xs text-emerald-200/70">Selected Portion</p>
              <p className="text-base font-semibold text-[#4ade80]">
                {scaledAmount} {food.servingUnit} ({multiplier}x)
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* Quantity Selector (shown when tracking) */}
          {onAddTrack && (
            <div className="rounded-2xl glass-subcard p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-200/80">
                  Customize Quantity (Base: {baseServing} {food.servingUnit})
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_MULTIPLIERS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setMultiplier(q)}
                      className={`px-2.5 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
                        multiplier === q
                          ? 'bg-gradient-to-r from-[#4ade80] to-[#22c55e] text-[#052310]'
                          : 'bg-white/10 text-emerald-100 hover:bg-white/20'
                      }`}
                    >
                      {q}x
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex items-center justify-between bg-[#07140d] border border-emerald-500/25 rounded-xl px-3 py-2">
                  <span className="text-xs text-emerald-200/70">Servings</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setMultiplier((m) => Math.max(0.25, round1(m - 0.25)))}
                      className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <input
                      type="number"
                      min="0.1"
                      max="50"
                      step="0.25"
                      value={multiplier}
                      onChange={(e) => {
                        const v = Number(e.target.value)
                        if (Number.isFinite(v) && v > 0) setMultiplier(Math.min(50, v))
                      }}
                      className="w-16 text-center bg-transparent text-sm font-bold text-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setMultiplier((m) => Math.min(50, round1(m + 0.25)))}
                      className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between bg-[#07140d] border border-emerald-500/25 rounded-xl px-3 py-2">
                  <span className="text-xs text-emerald-200/70">
                    Exact Amount ({food.servingUnit})
                  </span>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    value={scaledAmount}
                    onChange={(e) => handleAmountChange(e.target.value)}
                    className="w-24 text-right bg-transparent text-sm font-bold text-[#4ade80] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-xs font-semibold text-emerald-200/75">Meal Slot</span>
                <div className="flex gap-1.5">
                  {MEAL_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setMealSlot(slot)}
                      className={`px-3 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
                        mealSlot === slot
                          ? 'bg-gradient-to-r from-[#4ade80] to-[#22c55e] text-[#052310]'
                          : 'bg-white/10 text-emerald-100 hover:bg-white/20'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Scaled Macro Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-[#0e2317] border border-emerald-500/20 p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-emerald-300/80 font-medium">
                <Flame className="w-3.5 h-3.5 text-emerald-400" /> Calories
              </div>
              <p className="mt-1 text-xl font-bold text-white">
                {round1(food.calories * multiplier)} kcal
              </p>
            </div>
            <div className="rounded-xl bg-[#0e2317] border border-emerald-500/20 p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-emerald-300/80 font-medium">
                <Drumstick className="w-3.5 h-3.5 text-teal-400" /> Protein
              </div>
              <p className="mt-1 text-xl font-bold text-white">
                {round1(food.protein * multiplier)} g
              </p>
            </div>
            <div className="rounded-xl bg-[#0e2317] border border-emerald-500/20 p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-emerald-300/80 font-medium">
                <Wheat className="w-3.5 h-3.5 text-lime-400" /> Carbs
              </div>
              <p className="mt-1 text-xl font-bold text-white">
                {round1(food.carbs * multiplier)} g
              </p>
            </div>
            <div className="rounded-xl bg-[#0e2317] border border-emerald-500/20 p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-emerald-300/80 font-medium">
                <Droplets className="w-3.5 h-3.5 text-amber-400" /> Fats
              </div>
              <p className="mt-1 text-xl font-bold text-white">
                {round1(food.fats * multiplier)} g
              </p>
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
              onClick={() => onAddTrack(food, multiplier, mealSlot)}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#4ade80] to-[#22c55e] text-[#052310] font-bold text-sm shadow-[0_8px_20px_rgba(34,197,94,0.3)] hover:brightness-110 disabled:opacity-60 flex items-center gap-2 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {adding
                ? 'Adding...'
                : `Add ${scaledAmount}${food.servingUnit} (${round1(food.calories * multiplier)} kcal)`}
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body
  )
}
