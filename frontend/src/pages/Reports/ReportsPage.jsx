import { useEffect, useMemo, useState } from 'react'
import { Scale, Target, Sparkles, AlertCircle, Download, Activity } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { getMyTrackHistory } from '../../services/trackService'
import { round1, sumNutrition } from '../../utils/nutrition'
import { buildDailyTrendFromHistory, getUserGoals } from '../../utils/userGoals'
import { MICRONUTRIENT_TARGETS, exportTracksToCsv } from '../../utils/nutritionInsights'
import {
  MacroBreakdownChart,
  WeeklyActivityAreaChart
} from '../../components/charts/NutritionCharts'

export default function ReportsPage() {
  const { user } = useAuth()
  const [daysRange, setDaysRange] = useState(7)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const goals = getUserGoals(user?.id)

  useEffect(() => {
    if (!user?.id) return
    setLoading(true)
    setError('')
    getMyTrackHistory(user.id)
      .then((data) => setHistory(Array.isArray(data) ? data : []))
      .catch((err) => setError(err?.response?.data?.message || 'Unable to load analytics data.'))
      .finally(() => setLoading(false))
  }, [user?.id])

  const filteredHistory = useMemo(() => {
    const cutoff = Date.now() - daysRange * 24 * 60 * 60 * 1000
    return history.filter((entry) => {
      const ts = entry?.createdAt ? new Date(entry.createdAt).getTime() : 0
      return ts >= cutoff
    })
  }, [history, daysRange])

  const trendData = useMemo(
    () => buildDailyTrendFromHistory(filteredHistory, daysRange),
    [filteredHistory, daysRange]
  )

  const periodTotals = useMemo(() => sumNutrition(filteredHistory), [filteredHistory])

  const avgDailyCalories = useMemo(() => {
    const activeDays = trendData.filter((d) => d.calories > 0).length
    if (activeDays === 0) return 0
    return Math.round(periodTotals.calories / activeDays)
  }, [trendData, periodTotals.calories])

  const goalAdherencePct = Math.min(
    100,
    Math.round((avgDailyCalories / Math.max(1, goals.calorieGoal)) * 100)
  )

  const bmi =
    user?.height && user?.weight
      ? (Number(user.weight) / Math.pow(Number(user.height) / 100, 2)).toFixed(1)
      : null

  return (
    <div className="space-y-6 pb-8 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Your Nutrition <span className="text-[#4ade80]">Analytics</span>
          </h1>
          <p className="mt-1 text-sm text-emerald-100/75">
            Track progress. Stay consistent. Computed from your real logged meals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <div className="flex items-center gap-1.5 glass-nav rounded-full p-1">
            {[
              { label: '7D', days: 7 },
              { label: '14D', days: 14 },
              { label: '30D', days: 30 }
            ].map((opt) => (
              <button
                key={opt.days}
                type="button"
                onClick={() => setDaysRange(opt.days)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                  daysRange === opt.days
                    ? 'bg-gradient-to-r from-[#4ade80] to-[#22c55e] text-[#052310]'
                    : 'text-emerald-100/75 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={filteredHistory.length === 0}
            onClick={() => exportTracksToCsv(filteredHistory, `nutrify-${daysRange}d-report.csv`)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full glass-nav text-xs font-bold text-[#4ade80] hover:border-emerald-400/45 disabled:opacity-40 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="glass-card rounded-2xl border-rose-400/40 px-4 py-3 text-sm text-rose-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Top Row: Calories Trend (7 cols) + Macronutrients (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white">Calories Trend</h2>
              <p className="text-xs text-emerald-100/65">
                Daily caloric intake over the past {daysRange} days
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-emerald-400/20 border border-emerald-300/30 text-xs font-bold text-[#86efac]">
              Avg: {avgDailyCalories} kcal/day
            </span>
          </div>

          {loading ? (
            <div className="h-56 flex items-center justify-center text-sm text-emerald-100/60">
              Loading analytics...
            </div>
          ) : (
            <WeeklyActivityAreaChart data={trendData} height={225} />
          )}
        </div>

        <div className="lg:col-span-5 glass-card rounded-3xl p-6 space-y-4">
          <div>
            <h2 className="text-lg font-bold text-white">Macronutrients</h2>
            <p className="text-xs text-emerald-100/65">
              Distribution across {periodTotals.items} logged meals
            </p>
          </div>

          <MacroBreakdownChart totals={periodTotals} />
        </div>
      </div>

      {/* Bottom Row: Weight/Body Metrics + Goal Progress + Quote */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="glass-card rounded-3xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Scale className="w-4 h-4 text-amber-300" />
            <span>Body Metrics</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white">
              {user?.weight ? `${user.weight} kg` : 'Not set'}
            </span>
            {bmi && (
              <span className="text-xs font-semibold text-[#4ade80]">BMI {bmi}</span>
            )}
          </div>
          <p className="text-xs text-emerald-100/65">
            {user?.height ? `Height: ${user.height} cm` : 'Add height & weight in your profile'}
            {user?.age ? ` • Age: ${user.age}` : ''}
          </p>
        </div>

        <div className="glass-card rounded-3xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Target className="w-4 h-4 text-rose-300" />
            <span>Goal Progress</span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-white">{goalAdherencePct}%</span>
            <span className="text-xs font-semibold text-[#4ade80]">
              Target: {goals.calorieGoal} kcal
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#4ade80] to-lime-300 transition-all"
              style={{ width: `${goalAdherencePct}%` }}
            />
          </div>
        </div>

        <div className="glass-card rounded-3xl p-6 flex flex-col justify-center gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#4ade80]">
            <Sparkles className="w-4 h-4" />
            <span>Daily Insight</span>
          </div>
          <p className="text-xl font-bold text-white leading-snug">
            Healthy outside, <br />
            Happy inside. <span aria-hidden="true">❤️</span>
          </p>
        </div>
      </div>

      {/* Micronutrient & Daily Value (RDA) Breakdown */}
      <div className="glass-card rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-[#4ade80]" />
            <div>
              <h2 className="text-lg font-bold text-white">
                Micronutrients &amp; Daily Reference Intake ({daysRange}-Day Avg)
              </h2>
              <p className="text-xs text-emerald-100/65">
                Calculated from your real tracked foods across {daysRange} days
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {MICRONUTRIENT_TARGETS.map((m) => {
            const activeDays = Math.max(1, trendData.filter((d) => d.calories > 0).length)
            const avgValue = round1(periodTotals[m.key] / activeDays)
            const pct = Math.min(100, Math.round((avgValue / m.target) * 100))
            const isWarning = m.mode === 'max' && avgValue > m.target
            return (
              <div key={m.key} className="glass-subcard rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">{m.label}</span>
                  <span className={isWarning ? 'font-bold text-rose-300' : 'font-bold text-[#4ade80]'}>
                    {pct}%
                  </span>
                </div>
                <p className="text-sm font-bold text-emerald-100/90">
                  {avgValue} / {m.target} {m.unit}
                </p>
                <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      isWarning
                        ? 'bg-gradient-to-r from-amber-400 to-rose-500'
                        : 'bg-gradient-to-r from-[#4ade80] to-[#22c55e]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
