import { useState, useRef, useEffect } from 'react'
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom'
import {
  LayoutDashboard,
  Utensils,
  PlusCircle,
  SlidersHorizontal,
  ClipboardList,
  Settings,
  LogOut,
  ShieldCheck,
  Menu,
  X,
  ChevronDown
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { NutrifyLogo } from '../components/common/NutrifyLogo'
import NatureBackdrop from '../components/layout/NatureBackdrop'

const ADMIN_NAV = [
  { to: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/foods', label: 'Food Library', icon: Utensils, end: true },
  { to: '/admin/foods/add', label: 'Add Food', icon: PlusCircle },
  { to: '/admin/foods/manage', label: 'Manage Foods', icon: SlidersHorizontal },
  { to: '/admin/activity-logs', label: 'Activity Logs', icon: ClipboardList },
  { to: '/admin/settings', label: 'Settings', icon: Settings }
]

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const profileRef = useRef(null)

  useEffect(() => {
    const onOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', onOutside)
    return () => document.removeEventListener('mousedown', onOutside)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen text-white flex flex-col relative">
      <NatureBackdrop />

      {/* Top Floating Glassmorphism Admin Navigation (NO left sidebar) */}
      <header className="sticky top-0 z-40 px-4 sm:px-6 lg:px-8 pt-4 pb-2">
        <div className="max-w-[1400px] mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <Link to="/admin/dashboard">
              <NutrifyLogo size="sm" showTagline={false} />
            </Link>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full glass-nav text-[11px] font-bold uppercase tracking-wider text-emerald-300">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Admin</span>
            </span>
          </div>

          <nav
            aria-label="Admin Navigation"
            className="hidden xl:flex items-center gap-1 glass-nav rounded-full p-1.5"
          >
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-[#4ade80] to-[#22c55e] text-[#052310] shadow-[0_0_20px_rgba(74,222,128,0.4)]'
                        : 'text-emerald-50/80 hover:text-white hover:bg-white/10'
                    }`
                  }
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </NavLink>
              )
            })}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((v) => !v)}
                className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full glass-nav hover:border-emerald-400/40 transition cursor-pointer"
              >
                <span className="w-2 h-2 rounded-full bg-[#4ade80] shadow-[0_0_8px_#4ade80] animate-pulse-glow" />
                <span className="text-xs font-semibold text-white max-w-[120px] truncate">
                  {user?.name || 'Admin'}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-emerald-200/70" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2.5 w-60 rounded-2xl glass-card p-2 shadow-2xl z-50 animate-scale-in">
                  <div className="px-3 py-2 border-b border-white/10 mb-1">
                    <p className="text-xs font-bold text-white truncate">
                      {user?.name || 'Administrator'}
                    </p>
                    <p className="text-[11px] text-emerald-200/70 truncate">{user?.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false)
                      navigate('/admin/settings')
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-emerald-50 hover:bg-white/10 transition cursor-pointer"
                  >
                    <Settings className="w-4 h-4 text-emerald-400" />
                    <span>Admin Settings</span>
                  </button>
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

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="xl:hidden w-10 h-10 rounded-full glass-nav flex items-center justify-center text-emerald-100 cursor-pointer"
              aria-label="Toggle admin menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="xl:hidden max-w-[1400px] mx-auto mt-3 rounded-3xl glass-card p-3">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {ADMIN_NAV.map((item) => {
                const Icon = item.icon
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2 px-3 py-2.5 rounded-2xl text-xs font-semibold transition ${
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

      <main className="flex-1 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Outlet />
      </main>
    </div>
  )
}
