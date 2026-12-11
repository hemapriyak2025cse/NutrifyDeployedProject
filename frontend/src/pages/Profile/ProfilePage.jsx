import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  User,
  Target,
  LogOut,
  Flame,
  Utensils,
  CalendarCheck2,
  Sparkles
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { getMyTrackHistory } from '../../services/trackService'
import { getUserGoals } from '../../utils/userGoals'

export default function ProfilePage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [history, setHistory] = useState([])

  const goals = getUserGoals(user?.id)

  useEffect(() => {
    if (!user?.id) return
    getMyTrackHistory(user.id)
      .then((data) => setHistory(Array.isArray(data) ? data : []))
      .catch(() => {})
  }, [user?.id])

  const uniqueDays = useMemo(() => {
    return new Set(history.map((h) => h.date).filter(Boolean)).size
  }, [history])

  const initials = (user?.name || user?.email || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="space-y-6 pb-8 animate-fade-up">
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">
          Your <span className="text-[#4ade80]">Profile</span>
        </h1>
        <p className="mt-1 text-sm text-emerald-100/75">
          Account details and personal tracking statistics.
        </p>
      </div>

      {/* 3-Column Layout matching Bottom-Right Reference Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Avatar Card */}
        <div className="lg:col-span-3 glass-card rounded-3xl p-6 space-y-5">
          <div className="text-center space-y-2">
            <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-[#4ade80] to-[#16a34a] text-[#052310] text-2xl font-extrabold flex items-center justify-center shadow-[0_0_24px_rgba(74,222,128,0.4)]">
              {initials}
            </div>
            <h2 className="text-lg font-bold text-white">{user?.name || 'Nutrify Member'}</h2>
            <p className="text-xs text-emerald-100/70 truncate">{user?.email}</p>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-white/10">
            <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-full bg-gradient-to-r from-[#4ade80] to-[#22c55e] text-[#052310] text-xs font-bold">
              <User className="w-4 h-4" />
              <span>Profile</span>
            </div>
            <Link
              to="/goals"
              className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-full text-xs font-semibold text-emerald-50/85 hover:bg-white/10 transition"
            >
              <Target className="w-4 h-4 text-[#4ade80]" />
              <span>Daily Goals</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-full text-xs font-semibold text-rose-300 hover:bg-rose-500/15 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Center Profile Details */}
        <div className="lg:col-span-5 glass-card rounded-3xl p-6 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-white">Profile Information</h2>
            <p className="text-xs text-emerald-100/65">Verified details from your Nutrify account</p>
          </div>

          <div className="space-y-3.5">
            <div className="glass-subcard rounded-2xl px-4 py-3">
              <p className="text-[11px] text-emerald-100/60">Full Name</p>
              <p className="text-sm font-bold text-white mt-0.5">{user?.name || '—'}</p>
            </div>
            <div className="glass-subcard rounded-2xl px-4 py-3">
              <p className="text-[11px] text-emerald-100/60">Email Address</p>
              <p className="text-sm font-bold text-white mt-0.5">{user?.email || '—'}</p>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="glass-subcard rounded-2xl px-3.5 py-3">
                <p className="text-[11px] text-emerald-100/60">Age</p>
                <p className="text-sm font-bold text-white mt-0.5">
                  {user?.age ? `${user.age} yrs` : '—'}
                </p>
              </div>
              <div className="glass-subcard rounded-2xl px-3.5 py-3">
                <p className="text-[11px] text-emerald-100/60">Height</p>
                <p className="text-sm font-bold text-white mt-0.5">
                  {user?.height ? `${user.height} cm` : '—'}
                </p>
              </div>
              <div className="glass-subcard rounded-2xl px-3.5 py-3">
                <p className="text-[11px] text-emerald-100/60">Weight</p>
                <p className="text-sm font-bold text-white mt-0.5">
                  {user?.weight ? `${user.weight} kg` : '—'}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="glass-subcard rounded-2xl px-3.5 py-3">
                <p className="text-[11px] text-emerald-100/60">External Medicine</p>
                <p className="text-sm font-bold text-white mt-0.5">
                  {user?.external_medicine || 'Not specified'}
                </p>
              </div>
              <div className="glass-subcard rounded-2xl px-3.5 py-3">
                <p className="text-[11px] text-emerald-100/60">Joined</p>
                <p className="text-sm font-bold text-white mt-0.5">
                  {user?.createdAt
                    ? new Date(user.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        year: 'numeric'
                      })
                    : '—'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Stats & Motivation */}
        <div className="lg:col-span-4 space-y-5">
          <div className="glass-card rounded-3xl p-6 space-y-4">
            <h2 className="text-base font-bold text-white">Your Stats</h2>
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="glass-subcard rounded-2xl p-3">
                <CalendarCheck2 className="w-5 h-5 text-amber-300 mx-auto mb-1" />
                <p className="text-xl font-extrabold text-white">{uniqueDays}</p>
                <p className="text-[10px] text-emerald-100/65">Days Logged</p>
              </div>
              <div className="glass-subcard rounded-2xl p-3">
                <Utensils className="w-5 h-5 text-[#4ade80] mx-auto mb-1" />
                <p className="text-xl font-extrabold text-white">{history.length}</p>
                <p className="text-[10px] text-emerald-100/65">Meals Tracked</p>
              </div>
              <div className="glass-subcard rounded-2xl p-3">
                <Flame className="w-5 h-5 text-sky-300 mx-auto mb-1" />
                <p className="text-xl font-extrabold text-white">{goals.calorieGoal}</p>
                <p className="text-[10px] text-emerald-100/65">Kcal Goal</p>
              </div>
            </div>
          </div>

          <div className="glass-card rounded-3xl p-6 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#4ade80]">
              <Sparkles className="w-4 h-4" />
              <span>Keep Going</span>
            </div>
            <h3 className="text-lg font-bold text-white">You are doing great! 🌟</h3>
            <p className="text-xs text-emerald-100/75">
              Keep going towards a healthier you — every tracked meal brings better clarity.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
