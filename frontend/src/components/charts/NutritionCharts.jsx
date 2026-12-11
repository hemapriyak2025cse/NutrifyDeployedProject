import {
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts'
import { round1 } from '../../utils/nutrition'

const MACRO_COLORS = ['#38bdf8', '#4ade80', '#fbbf24']

export function CalorieMiniAreaChart({ data = [] }) {
  const hasAny = data.some((d) => d.calories > 0)
  const displayData = hasAny
    ? data
    : data.map((d) => ({ ...d, calories: 0 }))

  return (
    <div className="h-24 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={displayData} margin={{ top: 8, right: 6, left: 6, bottom: 0 }}>
          <defs>
            <linearGradient id="miniCalorieFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4ade80" stopOpacity={0.55} />
              <stop offset="100%" stopColor="#22c55e" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <Tooltip
            contentStyle={{
              backgroundColor: 'rgba(9, 24, 15, 0.92)',
              border: '1px solid rgba(74, 222, 128, 0.35)',
              borderRadius: '10px',
              color: '#ffffff',
              fontSize: '11px'
            }}
            formatter={(value) => [`${value} kcal`, 'Calories']}
            labelFormatter={(label) => `${label}`}
          />
          <Area
            type="monotone"
            dataKey="calories"
            stroke="#4ade80"
            strokeWidth={2.4}
            fill="url(#miniCalorieFill)"
            dot={{ r: 3, fill: '#86efac', strokeWidth: 0 }}
            activeDot={{ r: 5, fill: '#ffffff', stroke: '#4ade80', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

export function WeeklyActivityAreaChart({ data = [], height = 140 }) {
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="weeklyActivityFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4ade80" stopOpacity={0.45} />
              <stop offset="100%" stopColor="#16a34a" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: '#d1fae5', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#a7f3d0', fontSize: 10 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'rgba(9, 24, 15, 0.94)',
              border: '1px solid rgba(74, 222, 128, 0.35)',
              borderRadius: '12px',
              color: '#ffffff',
              fontSize: '12px'
            }}
            formatter={(val, name) => [
              name === 'calories' ? `${val} kcal` : `${val} meals`,
              name === 'calories' ? 'Calories' : 'Meals Logged'
            ]}
          />
          <Area
            type="monotone"
            dataKey="calories"
            stroke="#4ade80"
            strokeWidth={2.5}
            fill="url(#weeklyActivityFill)"
            dot={{ r: 3.5, fill: '#4ade80', stroke: '#ecfdf5', strokeWidth: 1 }}
            activeDot={{ r: 5.5, fill: '#ffffff', stroke: '#22c55e', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

export function MacroBreakdownChart({ totals }) {
  const macroData = [
    { name: 'Protein', value: round1(totals.protein) },
    { name: 'Carbs', value: round1(totals.carbs) },
    { name: 'Fats', value: round1(totals.fats) }
  ]

  const totalGrams = macroData.reduce((s, d) => s + d.value, 0)

  if (totalGrams <= 0) {
    return (
      <div className="h-56 flex flex-col items-center justify-center text-center text-sm text-emerald-100/60 border border-dashed border-white/15 rounded-2xl">
        <p>No macronutrient data for this period yet.</p>
        <p className="text-xs mt-1 text-emerald-200/50">Track meals to see Protein, Carbs &amp; Fats %.</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="h-52 w-52 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={macroData}
              cx="50%"
              cy="50%"
              innerRadius={52}
              outerRadius={80}
              paddingAngle={4}
              dataKey="value"
            >
              {macroData.map((entry, idx) => (
                <Cell key={entry.name} fill={MACRO_COLORS[idx % MACRO_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(9, 24, 15, 0.94)',
                border: '1px solid rgba(74, 222, 128, 0.35)',
                borderRadius: '12px',
                color: '#ffffff',
                fontSize: '12px'
              }}
              formatter={(value) => [`${value} g`, '']}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="flex-1 w-full space-y-3">
        {macroData.map((m, i) => {
          const pct = Math.round((m.value / totalGrams) * 100)
          return (
            <div key={m.name} className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2.5 text-emerald-50/90">
                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: MACRO_COLORS[i] }}
                />
                <span>{m.name}</span>
              </div>
              <div className="text-right">
                <span className="font-bold text-white">{pct}%</span>
                <span className="text-xs text-emerald-200/60 ml-2">({m.value}g)</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function TrackedCaloriesBarChart({ tracks = [] }) {
  const chartData = tracks
    .filter((t) => t?.foodId)
    .slice(0, 8)
    .map((t) => ({
      name: t.foodId.name.length > 12 ? `${t.foodId.name.slice(0, 11)}…` : t.foodId.name,
      calories: Number(t.foodId.calories) || 0
    }))

  if (chartData.length === 0) {
    return (
      <div className="h-56 flex flex-col items-center justify-center text-center text-sm text-emerald-100/60 border border-dashed border-white/15 rounded-2xl">
        <p>No food items logged yet.</p>
      </div>
    )
  }

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 10, right: 10, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.08)" />
          <XAxis dataKey="name" tick={{ fill: '#d1fae5', fontSize: 11 }} axisLine={false} />
          <YAxis tick={{ fill: '#a7f3d0', fontSize: 11 }} axisLine={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: 'rgba(9, 24, 15, 0.94)',
              border: '1px solid rgba(74, 222, 128, 0.35)',
              borderRadius: '12px',
              color: '#ffffff',
              fontSize: '12px'
            }}
          />
          <Bar dataKey="calories" name="Calories (kcal)" fill="#4ade80" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
