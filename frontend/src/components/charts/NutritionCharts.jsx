import {
  ResponsiveContainer,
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

const MACRO_COLORS = ['#34d399', '#84cc16', '#f59e0b']

export function MacroBreakdownChart({ totals }) {
  const macroData = [
    { name: 'Protein (g)', value: round1(totals.protein) },
    { name: 'Carbs (g)', value: round1(totals.carbs) },
    { name: 'Fats (g)', value: round1(totals.fats) }
  ]

  const hasData = macroData.some((d) => d.value > 0)

  if (!hasData) {
    return (
      <div className="h-64 flex flex-col items-center justify-center text-center text-sm text-emerald-200/50 border border-dashed border-emerald-500/20 rounded-2xl">
        <p>No meals tracked for this date yet.</p>
        <p className="text-xs mt-1">Add a food item to visualize your macro distribution.</p>
      </div>
    )
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={macroData}
            cx="50%"
            cy="50%"
            innerRadius={58}
            outerRadius={88}
            paddingAngle={4}
            dataKey="value"
          >
            {macroData.map((entry, idx) => (
              <Cell key={entry.name} fill={MACRO_COLORS[idx % MACRO_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: '#0b1b12',
              border: '1px solid rgba(52, 211, 153, 0.35)',
              borderRadius: '12px',
              color: '#ffffff',
              fontSize: '12px'
            }}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="flex items-center justify-center gap-5 -mt-3 text-xs">
        {macroData.map((m, i) => (
          <div key={m.name} className="flex items-center gap-1.5 text-emerald-100/80">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: MACRO_COLORS[i] }}
            />
            <span>
              {m.name.split(' ')[0]}: <strong className="text-white">{m.value}g</strong>
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function TrackedCaloriesBarChart({ tracks = [] }) {
  const chartData = tracks
    .filter((t) => t?.foodId)
    .slice(0, 8)
    .map((t) => ({
      name:
        t.foodId.name.length > 12 ? `${t.foodId.name.slice(0, 11)}…` : t.foodId.name,
      calories: Number(t.foodId.calories) || 0,
      protein: Number(t.foodId.protein) || 0
    }))

  if (chartData.length === 0) {
    return (
      <div className="h-64 flex flex-col items-center justify-center text-center text-sm text-emerald-200/50 border border-dashed border-emerald-500/20 rounded-2xl">
        <p>No food items logged yet.</p>
        <p className="text-xs mt-1">Calories per meal will appear here once tracked.</p>
      </div>
    )
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 10, right: 10, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(52, 211, 153, 0.1)" />
          <XAxis
            dataKey="name"
            tick={{ fill: '#a7f3d0', fontSize: 11 }}
            axisLine={{ stroke: 'rgba(52, 211, 153, 0.2)' }}
          />
          <YAxis
            tick={{ fill: '#a7f3d0', fontSize: 11 }}
            axisLine={{ stroke: 'rgba(52, 211, 153, 0.2)' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#0b1b12',
              border: '1px solid rgba(52, 211, 153, 0.35)',
              borderRadius: '12px',
              color: '#ffffff',
              fontSize: '12px'
            }}
          />
          <Bar dataKey="calories" name="Calories (kcal)" fill="#22c55e" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
