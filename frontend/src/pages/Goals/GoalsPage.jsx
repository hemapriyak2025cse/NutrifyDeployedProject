import { useEffect, useState } from 'react'
import { Flame, Drumstick, Droplets, Footprints, Trophy, CheckCircle2, Calculator } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { getMyTrackByDate } from '../../services/trackService'
import { getTodayIso, round1, sumNutrition } from '../../utils/nutrition'
import {
  getDailyActivity,
  getDailyHydrationMl,
  getUserGoals,
  saveUserGoals
} from '../../utils/userGoals'
import {
  ACTIVITY_LEVELS,
  FITNESS_GOALS,
  calculateSmartTargets
} from '../../utils/nutritionInsights'

const GOAL_TABS = [
  { key: 'calorieGoal', label: 'Calories', unit: 'kcal per day', min: 800, max: 6000 },
  { key: 'proteinGoal', label: 'Protein', unit: 'grams per day', min: 20, max: 350 },
  { key: 'waterGoalMl', label: 'Water', unit: 'ml per day', min: 500, max: 6000 },
  { key: 'stepsGoal', label: 'Steps', unit: 'steps per day', min: 1000, max: 30000 }
]

export default function GoalsPage() {
  const { user } = useAuth()
  const todayIso = getTodayIso()

  const [goals, setGoals] = useState(() => getUserGoals(user?.id))
  const [todayTracks, setTodayTracks] = useState([])
  const [activeTab, setActiveTab] = useState('calorieGoal')
  const [inputValue, setInputValue] = useState(String(goals.calorieGoal))
  const [savedMsg, setSavedMsg] = useState('')
  const [calcInput, setCalcInput] = useState({
    weightKg: user?.weight || 65,
    heightCm: user?.height || 170,
    age: user?.age || 25,
    activityId: 'moderate',
    goalId: 'maintain'
  })

  const waterMl = getDailyHydrationMl(user?.id, todayIso)
  const activity = getDailyActivity(user?.id, todayIso)

  useEffect(() => {
    const loaded = getUserGoals(user?.id)
    setGoals(loaded)
    setInputValue(String(loaded[activeTab]))
  }, [user?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!user?.id) return
    getMyTrackByDate(user.id, todayIso)
      .then((data) => setTodayTracks(Array.isArray(data) ? data : []))
      .catch(() => {})
  }, [user?.id, todayIso])

  const totals = sumNutrition(todayTracks)

  const handleTabSelect = (key) => {
    setActiveTab(key)
    setInputValue(String(goals[key]))
    setSavedMsg('')
  }

  const handleSaveGoal = (e) => {
    e.preventDefault()
    const tabMeta = GOAL_TABS.find((t) => t.key === activeTab)
    const numeric = Number(inputValue)
    if (!Number.isFinite(numeric) || numeric < tabMeta.min || numeric > tabMeta.max) {
      setSavedMsg(`Please enter a value between ${tabMeta.min} and ${tabMeta.max}.`)
      return
    }
    const updated = saveUserGoals(user?.id, { [activeTab]: numeric })
    setGoals(updated)
    setSavedMsg(`${tabMeta.label} goal updated to ${numeric.toLocaleString()}!`)
  }

  const progressItems = [
    {
      label: 'Daily Calories',
      target: `${goals.calorieGoal.toLocaleString()} kcal`,
      current: `${Math.round(totals.calories)} kcal`,
      pct: Math.min(100, Math.round((totals.calories / Math.max(1, goals.calorieGoal)) * 100)),
      icon: Flame,
      bar: 'from-amber-400 to-emerald-400'
    },
    {
      label: 'Protein Intake',
      target: `${goals.proteinGoal} g`,
      current: `${round1(totals.protein)} g`,
      pct: Math.min(100, Math.round((totals.protein / Math.max(1, goals.proteinGoal)) * 100)),
      icon: Drumstick,
      bar: 'from-violet-400 to-emerald-400'
    },
    {
      label: 'Water Intake',
      target: `${(goals.waterGoalMl / 1000).toFixed(1)} L`,
      current: `${(waterMl / 1000).toFixed(2)} L`,
      pct: Math.min(100, Math.round((waterMl / Math.max(1, goals.waterGoalMl)) * 100)),
      icon: Droplets,
      bar: 'from-sky-400 to-[#4ade80]'
    },
    {
      label: 'Daily Steps',
      target: `${goals.stepsGoal.toLocaleString()}`,
      current: `${activity.steps.toLocaleString()}`,
      pct: Math.min(100, Math.round((activity.steps / Math.max(1, goals.stepsGoal)) * 100)),
      icon: Footprints,
      bar: 'from-[#4ade80] to-lime-300'
    }
  ]

  const overallPct = Math.round(
    progressItems.reduce((acc, item) => acc + item.pct, 0) / progressItems.length
  )

  const currentTabMeta = GOAL_TABS.find((t) => t.key === activeTab)
  const smartTargets = calculateSmartTargets(calcInput)

  const handleApplySmartTargets = () => {
    const updated = saveUserGoals(user?.id, {
      calorieGoal: smartTargets.calorieGoal,
      proteinGoal: smartTargets.proteinGoal,
      carbsGoal: smartTargets.carbsGoal,
      fatsGoal: smartTargets.fatsGoal
    })
    setGoals(updated)
    if (activeTab === 'calorieGoal') setInputValue(String(smartTargets.calorieGoal))
    if (activeTab === 'proteinGoal') setInputValue(String(smartTargets.proteinGoal))
    setSavedMsg(
      `Applied smart targets: ${smartTargets.calorieGoal} kcal • ${smartTargets.proteinGoal}g P • ${smartTargets.carbsGoal}g C • ${smartTargets.fatsGoal}g F`
    )
  }

  return (
    <div className="space-y-6 pb-8 animate-fade-up">
      <div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Your <span className="text-[#4ade80]">Goals</span>
        </h1>
        <p className="mt-1 text-sm text-emerald-100/75">
          Set goals. Track progress. Achieve more.
        </p>
      </div>

      {/* 3-Column Layout matching Bottom-Left Panel in Reference Image */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left: Progress Bars Card */}
        <div className="lg:col-span-5 glass-card rounded-3xl p-6 space-y-5">
          <h2 className="text-base font-bold text-white">Today&apos;s Completion</h2>

          <div className="space-y-4">
            {progressItems.map((item) => {
              const Icon = item.icon
              return (
                <div key={item.label} className="glass-subcard rounded-2xl p-4 space-y-2.5">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 text-[#4ade80]" />
                      <div>
                        <p className="font-bold text-white">{item.label}</p>
                        <p className="text-[11px] text-emerald-100/65">
                          {item.current} / {item.target}
                        </p>
                      </div>
                    </div>
                    <span className="font-extrabold text-[#4ade80]">{item.pct}%</span>
                  </div>

                  <div className="w-full h-2.5 rounded-full bg-white/12 overflow-hidden">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${item.bar} transition-all duration-500`}
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Center: Glowing Trophy Milestone Badge */}
        <div className="lg:col-span-3 flex flex-col items-center justify-center py-6 text-center">
          <div className="relative w-56 h-56 rounded-full glass-card flex flex-col items-center justify-center p-6 border-emerald-400/35 shadow-[0_0_50px_rgba(74,222,128,0.22)] animate-float-slow">
            <div className="w-16 h-16 rounded-full bg-amber-400/20 border border-amber-300/40 flex items-center justify-center text-amber-300 mb-3 shadow-[0_0_24px_rgba(251,191,36,0.3)] animate-pulse-glow">
              <Trophy className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-extrabold text-white">
              {overallPct >= 50 ? "You're on track!" : 'Keep building!'}
            </h3>
            <p className="text-xs text-emerald-100/80 mt-1">
              {overallPct}% average daily completion
            </p>
          </div>
        </div>

        {/* Right: Set New Goal Card */}
        <div className="lg:col-span-4 glass-card rounded-3xl p-6 space-y-5">
          <h2 className="text-lg font-bold text-white">Set New Goal</h2>

          <div className="flex flex-wrap gap-1.5 glass-subcard rounded-full p-1">
            {GOAL_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => handleTabSelect(tab.key)}
                className={`flex-1 py-1.5 px-2.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                  activeTab === tab.key
                    ? 'bg-gradient-to-r from-[#4ade80] to-[#22c55e] text-[#052310]'
                    : 'text-emerald-100/75 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSaveGoal} className="space-y-4">
            <div className="glass-subcard rounded-2xl p-4 flex items-center justify-between gap-3">
              <input
                type="number"
                min={currentTabMeta.min}
                max={currentTabMeta.max}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                className="w-32 bg-transparent text-3xl font-extrabold text-white focus:outline-none"
              />
              <span className="text-xs font-medium text-emerald-100/70">
                {currentTabMeta.unit}
              </span>
            </div>

            {savedMsg && (
              <div className="rounded-xl bg-emerald-400/15 border border-emerald-400/35 px-3 py-2 text-xs text-emerald-100 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#4ade80] shrink-0" />
                <span>{savedMsg}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-full bg-gradient-to-r from-[#4ade80] to-[#22c55e] text-[#052310] font-bold text-sm shadow-[0_0_24px_rgba(74,222,128,0.35)] hover:brightness-110 transition cursor-pointer"
            >
              Update Goal
            </button>
          </form>
        </div>
      </div>

      {/* Smart BMR / TDEE & Macro Calculator */}
      <div className="glass-card rounded-3xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <Calculator className="w-5 h-5 text-[#4ade80]" />
            <div>
              <h2 className="text-lg font-bold text-white">
                Smart BMR &amp; TDEE Nutrition Calculator
              </h2>
              <p className="text-xs text-emerald-100/70">
                Mifflin-St Jeor metabolic calculation tailored to your body metrics &amp; activity
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleApplySmartTargets}
            className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#4ade80] to-[#22c55e] text-[#052310] text-xs font-bold shadow-[0_0_20px_rgba(74,222,128,0.35)] hover:brightness-110 transition cursor-pointer self-start sm:self-auto"
          >
            Apply Recommended Goals
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div>
            <label className="block text-[11px] text-emerald-100/70 mb-1">Age (yrs)</label>
            <input
              type="number"
              min="12"
              max="110"
              value={calcInput.age}
              onChange={(e) => setCalcInput((p) => ({ ...p, age: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-sm text-white focus:outline-none focus:border-[#4ade80]"
            />
          </div>
          <div>
            <label className="block text-[11px] text-emerald-100/70 mb-1">Height (cm)</label>
            <input
              type="number"
              min="100"
              max="250"
              value={calcInput.heightCm}
              onChange={(e) => setCalcInput((p) => ({ ...p, heightCm: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-sm text-white focus:outline-none focus:border-[#4ade80]"
            />
          </div>
          <div>
            <label className="block text-[11px] text-emerald-100/70 mb-1">Weight (kg)</label>
            <input
              type="number"
              min="30"
              max="300"
              value={calcInput.weightKg}
              onChange={(e) => setCalcInput((p) => ({ ...p, weightKg: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-sm text-white focus:outline-none focus:border-[#4ade80]"
            />
          </div>
          <div>
            <label className="block text-[11px] text-emerald-100/70 mb-1">Activity</label>
            <select
              value={calcInput.activityId}
              onChange={(e) => setCalcInput((p) => ({ ...p, activityId: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl bg-[#0b1f14] border border-white/15 text-xs text-white focus:outline-none focus:border-[#4ade80]"
            >
              {ACTIVITY_LEVELS.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] text-emerald-100/70 mb-1">Goal</label>
            <select
              value={calcInput.goalId}
              onChange={(e) => setCalcInput((p) => ({ ...p, goalId: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl bg-[#0b1f14] border border-white/15 text-xs text-white focus:outline-none focus:border-[#4ade80]"
            >
              {FITNESS_GOALS.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="glass-subcard rounded-2xl p-3.5 text-center">
            <p className="text-[11px] text-emerald-100/65">BMR</p>
            <p className="text-lg font-extrabold text-white mt-0.5">{smartTargets.bmr} kcal</p>
          </div>
          <div className="glass-subcard rounded-2xl p-3.5 text-center">
            <p className="text-[11px] text-emerald-100/65">Maintenance (TDEE)</p>
            <p className="text-lg font-extrabold text-white mt-0.5">{smartTargets.tdee} kcal</p>
          </div>
          <div className="glass-subcard rounded-2xl p-3.5 text-center border border-emerald-400/30">
            <p className="text-[11px] text-[#4ade80]">Target Calories</p>
            <p className="text-lg font-extrabold text-[#4ade80] mt-0.5">
              {smartTargets.calorieGoal} kcal
            </p>
          </div>
          <div className="glass-subcard rounded-2xl p-3.5 text-center">
            <p className="text-[11px] text-emerald-100/65">Protein / Carbs</p>
            <p className="text-sm font-bold text-white mt-1">
              {smartTargets.proteinGoal}g / {smartTargets.carbsGoal}g
            </p>
          </div>
          <div className="glass-subcard rounded-2xl p-3.5 text-center">
            <p className="text-[11px] text-emerald-100/65">Healthy Fats</p>
            <p className="text-sm font-bold text-white mt-1">{smartTargets.fatsGoal}g / day</p>
          </div>
        </div>
      </div>
    </div>
  )
}
