import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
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
  X
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { NutrifyLogo } from '../components/common/NutrifyLogo'

const ADMIN_NAV = [
  { to: '/admin/dashboard', label: 'Admin Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/foods', label: 'Food Management', icon: Utensils, end: true },
  { to: '/admin/foods/add', label: 'Add New Food', icon: PlusCircle },
  { to: '/admin/foods/manage', label: 'Manage Foods', icon: SlidersHorizontal },
  { to: '/admin/activity-logs', label: 'Activity Logs', icon: ClipboardList },
  { to: '/admin/settings', label: 'Settings', icon: Settings }
]

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#07150d] border-r border-emerald-500/20">
      <div className="p-6 border-b border-emerald-500/15">
        <NutrifyLogo size="sm" showTagline />
        <div className="mt-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Admin Console</span>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition ${
                  isActive
                    ? 'bg-gradient-to-r from-[#22c55e] to-[#16a34a] text-white shadow-[0_6px_20px_rgba(34,197,94,0.28)]'
                    : 'text-emerald-100/75 hover:text-white hover:bg-emerald-500/10'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          )
        })}
      </nav>

      <div className="p-4 border-t border-emerald-500/15 space-y-3">
        <div className="px-3.5 py-2.5 rounded-xl bg-[#0b1f14] border border-emerald-500/15">
          <p className="text-xs font-semibold text-white truncate">
            {user?.name || 'Administrator'}
          </p>
          <p className="text-[11px] text-emerald-300/65 truncate">{user?.email}</p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl border border-rose-500/25 bg-rose-500/10 text-sm font-semibold text-rose-200 hover:bg-rose-500/20 transition cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#050d08] text-white flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-68 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg bg-emerald-950 text-emerald-200 cursor-pointer"
              aria-label="Close sidebar"
            >
              <X className="w-4 h-4" />
            </button>
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Main Admin Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 border-b border-emerald-500/15 bg-[#07130c]/90 backdrop-blur-md px-4 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-emerald-500/25 text-emerald-200 hover:bg-emerald-500/10 cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <p className="text-xs uppercase tracking-wider font-semibold text-emerald-400">
                Nutrify Administration
              </p>
              <p className="text-sm font-semibold text-white">
                Nutrition Catalog &amp; Audit Control
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-emerald-200/75 bg-[#0b1c12] border border-emerald-500/20 px-3 py-1.5 rounded-full">
            <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
            <span>JWT Verified: Admin</span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
