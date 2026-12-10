import { useEffect, useState } from 'react'
import { Save, AlertCircle, Image as ImageIcon } from 'lucide-react'

const INITIAL_FOOD = {
  name: '',
  category: '',
  image: '',
  servingSize: '100',
  servingUnit: 'g',
  foodType: 'Vegetarian',
  calories: '',
  protein: '',
  carbs: '',
  fats: '',
  fiber: '',
  sugar: '',
  saturatedFat: '',
  cholesterol: '',
  sodium: '',
  potassium: '',
  vitaminC: '',
  calcium: '',
  iron: ''
}

const SUGGESTED_CATEGORIES = [
  'Fruits',
  'Vegetables',
  'Grains',
  'Proteins',
  'Dairy',
  'Legumes',
  'Nuts & Seeds',
  'Beverages',
  'Meals'
]

const NUMERIC_FIELDS = [
  { key: 'calories', label: 'Calories (kcal)', step: 'any' },
  { key: 'protein', label: 'Protein (g)', step: '0.1' },
  { key: 'carbs', label: 'Carbs (g)', step: '0.1' },
  { key: 'fats', label: 'Fats (g)', step: '0.1' },
  { key: 'fiber', label: 'Fiber (g)', step: '0.1' },
  { key: 'sugar', label: 'Sugar (g)', step: '0.1' },
  { key: 'saturatedFat', label: 'Saturated Fat (g)', step: '0.1' },
  { key: 'cholesterol', label: 'Cholesterol (mg)', step: '0.1' },
  { key: 'sodium', label: 'Sodium (mg)', step: '0.1' },
  { key: 'potassium', label: 'Potassium (mg)', step: '0.1' },
  { key: 'vitaminC', label: 'Vitamin C (mg)', step: '0.1' },
  { key: 'calcium', label: 'Calcium (mg)', step: '0.1' },
  { key: 'iron', label: 'Iron (mg)', step: '0.01' }
]

export default function FoodForm({
  initialValues = null,
  onSubmit,
  submitting = false,
  submitLabel = 'Save Food Item',
  serverError = ''
}) {
  const [form, setForm] = useState(INITIAL_FOOD)
  const [validationError, setValidationError] = useState('')

  useEffect(() => {
    if (initialValues) {
      const next = { ...INITIAL_FOOD }
      for (const key of Object.keys(INITIAL_FOOD)) {
        if (initialValues[key] !== undefined && initialValues[key] !== null) {
          next[key] = String(initialValues[key])
        }
      }
      setForm(next)
    }
  }, [initialValues])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const validate = () => {
    if (form.name.trim().length < 2) return 'Food name must contain at least 2 characters.'
    if (!form.category.trim()) return 'Category is required.'
    if (!form.image.trim()) return 'Image URL is required.'
    if (!form.servingUnit.trim()) return 'Serving unit is required.'
    if (!Number.isFinite(Number(form.servingSize)) || Number(form.servingSize) < 1) {
      return 'Serving size must be at least 1.'
    }
    if (!['Vegetarian', 'Non-Vegetarian'].includes(form.foodType)) {
      return 'Food type must be Vegetarian or Non-Vegetarian.'
    }
    for (const f of NUMERIC_FIELDS) {
      const raw = form[f.key]
      if (raw === '' || !Number.isFinite(Number(raw)) || Number(raw) < 0) {
        return `${f.label} is required and must be 0 or greater.`
      }
    }
    return ''
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const err = validate()
    setValidationError(err)
    if (err) return

    const payload = {
      name: form.name.trim(),
      category: form.category.trim(),
      image: form.image.trim(),
      servingSize: Number(form.servingSize),
      servingUnit: form.servingUnit.trim(),
      foodType: form.foodType
    }

    for (const f of NUMERIC_FIELDS) {
      payload[f.key] = Number(form[f.key])
    }

    onSubmit(payload)
  }

  const activeError = validationError || serverError

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {activeError && (
        <div className="rounded-xl bg-rose-500/10 border border-rose-500/35 px-4 py-3 text-sm text-rose-200 flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{activeError}</span>
        </div>
      )}

      {/* Basic Info */}
      <div className="rounded-2xl bg-[#0b1b12]/90 border border-emerald-500/15 p-6 space-y-5">
        <h2 className="text-base font-bold text-white border-b border-emerald-500/15 pb-3">
          Core Dish Information
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-emerald-100/80 mb-1.5">
              Food Name *
            </label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Grilled Salmon Bowl"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#06110b] border border-emerald-500/25 text-sm text-white focus:outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-emerald-100/80 mb-1.5">
              Category *
            </label>
            <input
              type="text"
              name="category"
              list="nutrify-categories"
              value={form.category}
              onChange={handleChange}
              placeholder="e.g. Fruits, Proteins, Grains..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#06110b] border border-emerald-500/25 text-sm text-white focus:outline-none focus:border-emerald-400"
            />
            <datalist id="nutrify-categories">
              {SUGGESTED_CATEGORIES.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="block text-xs font-semibold text-emerald-100/80 mb-1.5">
              Food Type *
            </label>
            <select
              name="foodType"
              value={form.foodType}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#06110b] border border-emerald-500/25 text-sm text-white focus:outline-none focus:border-emerald-400"
            >
              <option value="Vegetarian">Vegetarian</option>
              <option value="Non-Vegetarian">Non-Vegetarian</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-emerald-100/80 mb-1.5">
                Serving Size *
              </label>
              <input
                type="number"
                name="servingSize"
                min="1"
                step="any"
                value={form.servingSize}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#06110b] border border-emerald-500/25 text-sm text-white focus:outline-none focus:border-emerald-400"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-emerald-100/80 mb-1.5">
                Serving Unit *
              </label>
              <input
                type="text"
                name="servingUnit"
                value={form.servingUnit}
                onChange={handleChange}
                placeholder="g, ml, cup, piece"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#06110b] border border-emerald-500/25 text-sm text-white focus:outline-none focus:border-emerald-400"
              />
            </div>
          </div>

          <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className="md:col-span-9">
              <label className="block text-xs font-semibold text-emerald-100/80 mb-1.5">
                Image URL *
              </label>
              <input
                type="url"
                name="image"
                value={form.image}
                onChange={handleChange}
                placeholder="https://images.unsplash.com/..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#06110b] border border-emerald-500/25 text-sm text-white focus:outline-none focus:border-emerald-400"
              />
            </div>
            <div className="md:col-span-3 flex justify-center">
              <div className="w-full h-20 rounded-xl bg-[#06110b] border border-emerald-500/20 overflow-hidden flex items-center justify-center">
                {form.image ? (
                  <img
                    src={form.image}
                    alt="Preview"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none'
                    }}
                  />
                ) : (
                  <div className="flex items-center gap-1.5 text-xs text-emerald-200/40">
                    <ImageIcon className="w-4 h-4" />
                    <span>Preview</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Nutrition Facts */}
      <div className="rounded-2xl bg-[#0b1b12]/90 border border-emerald-500/15 p-6 space-y-5">
        <h2 className="text-base font-bold text-white border-b border-emerald-500/15 pb-3">
          Macronutrients &amp; Micronutrients (All Required by Schema)
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {NUMERIC_FIELDS.map((field) => (
            <div key={field.key}>
              <label className="block text-xs font-semibold text-emerald-100/80 mb-1.5">
                {field.label} *
              </label>
              <input
                type="number"
                name={field.key}
                min="0"
                step={field.step}
                value={form[field.key]}
                onChange={handleChange}
                placeholder="0"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#06110b] border border-emerald-500/25 text-sm text-white focus:outline-none focus:border-emerald-400"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={submitting}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#22c55e] to-[#16a34a] text-white font-semibold text-sm shadow-[0_8px_24px_rgba(34,197,94,0.3)] hover:brightness-110 disabled:opacity-60 flex items-center gap-2 transition cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>{submitting ? 'Saving...' : submitLabel}</span>
        </button>
      </div>
    </form>
  )
}
