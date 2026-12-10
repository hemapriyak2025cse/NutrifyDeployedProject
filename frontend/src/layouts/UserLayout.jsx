import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  UtensilsCrossed,
  CalendarCheck2,
  LogOut,
  Menu,
  X,
  UserCircle2
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { NutrifyLogo } from '../components/common/NutrifyLogo'

const USER_NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/foods', label: 'Food Explorer', icon: UtensilsCrossed },
  { to: '/tracker', label: 'Daily Tracker', icon: CalendarCheck2 }
]

export default function UserLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-[#06100a] text-white flex flex-col">
      {/* Top Wellness SaaS Header */}
      <header className="sticky top-0 z-30 border-b border-emerald-500/15 bg-[#07140d]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <NavLink to="/dashboard">
              <NutrifyLogo size="sm" showTagline />
            </NavLink>

            <nav className="hidden md:flex items-center gap-1.5 bg-[#0b1d13] border border-emerald-500/20 rounded-2xl p-1">
              {USER_NAV.map((item) => {
                const Icon = item.icon
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${
                        isActive
                          ? 'bg-gradient-to-r from-[#22c55e] to-[#16a34a] text-white shadow-[0_4px_16px_rgba(34,197,94,0.3)]'
                          : 'text-emerald-100/70 hover:text-white hover:bg-emerald-500/10'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </NavLink>
                )
              })}
            </nav>
          </div>

          <div className="hidden md:flex items-center gap-3">
            <div className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-2xl bg-[#0b1d13] border border-emerald-500/20">
              <UserCircle2 className="w-5 h-5 text-emerald-400" />
              <div className="text-left leading-tight">
                <p className="text-xs font-semibold text-white">
                  {user?.name || user?.email?.split('@')[0] || 'Member'}
                </p>
                <p className="text-[11px] text-emerald-300/65">{user?.email}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-emerald-500/25 bg-[#0b1b12] text-sm font-medium text-emerald-100 hover:border-rose-400/40 hover:text-rose-200 hover:bg-rose-500/10 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-2 rounded-xl border border-emerald-500/25 text-emerald-200 hover:bg-emerald-500/10 cursor-pointer"
            aria-label="Toggle navigation"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-emerald-500/15 bg-[#08160e] px-4 py-4 space-y-2">
            {USER_NAV.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition ${
                      isActive
                        ? 'bg-emerald-500 text-white'
                        : 'text-emerald-100/80 hover:bg-emerald-500/10'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </NavLink>
              )
            })}
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-rose-300 hover:bg-rose-500/10 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-7">
        <Outlet />
      </main>
    </div>
  )
}
