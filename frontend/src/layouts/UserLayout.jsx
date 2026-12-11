import { useState, useRef, useEffect } from 'react'
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom'
import {
  LayoutGrid,
  Apple,
  Activity,
  Target,
  BarChart3,
  Search,
  Bell,
  User,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Sparkles
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { NutrifyLogo } from '../components/common/NutrifyLogo'
import NatureBackdrop from '../components/layout/NatureBackdrop'

const USER_NAV = [
  { to: '/dashboard', label: 'Overview', icon: LayoutGrid },
  { to: '/foods', label: 'Nutrition', icon: Apple },
  { to: '/tracker', label: 'Activity', icon: Activity },
  { to: '/goals', label: 'Goals', icon: Target },
  { to: '/reports', label: 'Reports', icon: BarChart3 }
]

export default function UserLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)

  const profileRef = useRef(null)
  const notifRef = useRef(null)

  useEffect(() => {
    const handleOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false)
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  const handleLogout = () => {
    setProfileOpen(false)
    logout()
    navigate('/login', { replace: true })
  }

  const initials = (user?.name || user?.email || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="min-h-screen text-white flex flex-col relative">
      <NatureBackdrop />

      {/* Top Floating Glassmorphism Navigation Header (NO left sidebar) */}
      <header className="sticky top-0 z-40 px-4 sm:px-6 lg:px-8 pt-4 pb-2">
        <div className="max-w-[1400px] mx-auto flex items-center justify-between gap-4">
          {/* Top-left: Nutrify Logo & Brand */}
          <Link to="/dashboard" className="shrink-0">
            <NutrifyLogo size="sm" showTagline={false} />
          </Link>

          {/* Top-middle: Floating Glassmorphism Pill Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-1 glass-nav rounded-full p-1.5"
          >
            {USER_NAV.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
                      isActive
                        ? 'bg-gradient-to-r from-[#4ade80] to-[#22c55e] text-[#052310] shadow-[0_0_22px_rgba(74,222,128,0.45)]'
                        : 'text-emerald-50/80 hover:text-white hover:bg-white/10'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </NavLink>
              )
            })}
          </nav>

          {/* Top-right: Search, Notifications, Profile Dropdown */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/foods')}
              title="Search Foods"
              className="hidden sm:flex w-10 h-10 rounded-full glass-nav items-center justify-center text-emerald-100/85 hover:text-white hover:border-emerald-400/40 transition cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Notifications Popover */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v)
                  setProfileOpen(false)
                }}
                title="Notifications"
                className="relative w-10 h-10 rounded-full glass-nav flex items-center justify-center text-emerald-100/85 hover:text-white hover:border-emerald-400/40 transition cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#4ade80] shadow-[0_0_8px_#4ade80] animate-pulse-glow" />
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2.5 w-72 rounded-2xl glass-card p-4 shadow-2xl z-50 space-y-3 animate-scale-in">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                      Wellness Reminders
                    </span>
                    <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                  <div className="space-y-2 text-xs text-emerald-50/85">
                    <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                      Log your meals in <strong className="text-white">Activity</strong> to keep your daily calorie ring updated.
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                      Stay hydrated! Track your water intake directly on your <strong className="text-white">Overview</strong> dashboard.
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Profile Avatar + Dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((v) => !v)
                  setNotifOpen(false)
                }}
                className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full glass-nav hover:border-emerald-400/40 transition cursor-pointer"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#4ade80] to-[#16a34a] text-[#052310] font-extrabold text-xs flex items-center justify-center shadow-md">
                  {initials}
                </div>
                <span className="hidden sm:inline text-xs font-semibold text-white max-w-[110px] truncate">
                  {user?.name?.split(' ')[0] || 'Profile'}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-emerald-200/75" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2.5 w-60 rounded-2xl glass-card p-2 shadow-2xl z-50 animate-scale-in">
                  <div className="px-3 py-2.5 border-b border-white/10 mb-1">
                    <p className="text-sm font-bold text-white truncate">
                      {user?.name || 'Nutrify Member'}
                    </p>
                    <p className="text-xs text-emerald-200/70 truncate">{user?.email}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false)
                      navigate('/profile')
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-emerald-50 hover:bg-white/10 transition cursor-pointer"
                  >
                    <User className="w-4 h-4 text-emerald-400" />
                    <span>My Profile &amp; Stats</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false)
                      navigate('/goals')
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-emerald-50 hover:bg-white/10 transition cursor-pointer"
                  >
                    <Target className="w-4 h-4 text-emerald-400" />
                    <span>Daily Goals</span>
                  </button>

                  <div className="my-1 border-t border-white/10" />

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-rose-300 hover:bg-rose-500/15 transition cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>

            {/* Mobile/Tablet Menu Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden w-10 h-10 rounded-full glass-nav flex items-center justify-center text-emerald-100 hover:text-white cursor-pointer"
              aria-label="Toggle navigation"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Tablet/Mobile Floating Top Glass Bar */}
        {mobileMenuOpen && (
          <div className="lg:hidden max-w-[1400px] mx-auto mt-3 rounded-3xl glass-card p-3 space-y-1.5">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
              {USER_NAV.map((item) => {
                const Icon = item.icon
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-center gap-2 px-3 py-2.5 rounded-2xl text-xs font-semibold transition ${
                        isActive
                          ? 'bg-gradient-to-r from-[#4ade80] to-[#22c55e] text-[#052310]'
                          : 'bg-white/5 text-emerald-50/85 hover:bg-white/10'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </NavLink>
                )
              })}
            </div>
          </div>
        )}
      </header>

      {/* Full-Width Dashboard Content */}
      <main className="flex-1 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-5">
        <Outlet />
      </main>
    </div>
  )
}
