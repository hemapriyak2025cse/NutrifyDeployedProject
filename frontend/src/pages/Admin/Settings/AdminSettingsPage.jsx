import { ShieldCheck, Lock, Database, LogOut, UserCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../../hooks/useAuth'

export default function AdminSettingsPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Admin <span className="text-[#34d399]">Settings</span>
        </h1>
        <p className="mt-1 text-sm text-emerald-100/65">
          Administrator session details and Nutrify platform security controls.
        </p>
      </div>

      {/* Profile Card */}
      <div className="rounded-2xl bg-[#0b1b12]/90 border border-emerald-500/20 p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
            <UserCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">{user?.name || 'Administrator'}</h2>
            <p className="text-sm text-emerald-200/70">{user?.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <div className="rounded-xl bg-[#06110b] border border-emerald-500/15 p-3.5">
            <p className="text-[11px] uppercase tracking-wider text-emerald-200/55">Verified Role</p>
            <p className="mt-1 text-sm font-bold text-emerald-400 uppercase">{user?.role}</p>
          </div>
          <div className="rounded-xl bg-[#06110b] border border-emerald-500/15 p-3.5">
            <p className="text-[11px] uppercase tracking-wider text-emerald-200/55">Auth Mechanism</p>
            <p className="mt-1 text-sm font-bold text-white">JWT Bearer (24h)</p>
          </div>
          <div className="rounded-xl bg-[#06110b] border border-emerald-500/15 p-3.5">
            <p className="text-[11px] uppercase tracking-wider text-emerald-200/55">API Endpoint</p>
            <p className="mt-1 text-sm font-bold text-white truncate">
              {import.meta.env.VITE_API_URL || 'http://localhost:7878'}
            </p>
          </div>
        </div>
      </div>

      {/* Security Enforcement Summary */}
      <div className="rounded-2xl bg-[#0b1b12]/90 border border-emerald-500/20 p-6 space-y-4">
        <h2 className="text-base font-bold text-white">Active Security Guarantees</h2>
        <div className="space-y-3 text-sm">
          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#06110b] border border-emerald-500/15">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-white">Server-Side Role Authorization</p>
              <p className="text-xs text-emerald-200/65 mt-0.5">
                All admin endpoints verify your signed JWT and enforce <code className="text-emerald-300">req.user.role === &quot;admin&quot;</code> on the backend.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#06110b] border border-emerald-500/15">
            <Lock className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-white">Locked Public Registration</p>
              <p className="text-xs text-emerald-200/65 mt-0.5">
                Public registration forces <code className="text-emerald-300">role: &quot;user&quot;</code>; no admin signup routes or role selectors exist.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#06110b] border border-emerald-500/15">
            <Database className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-white">Persistent MongoDB Audit Logging</p>
              <p className="text-xs text-emerald-200/65 mt-0.5">
                Every food ADD, UPDATE (with field diffs), and DELETE operation is stored permanently in the <code className="text-emerald-300">activitylogs</code> collection.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleLogout}
          className="px-5 py-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-200 text-sm font-semibold hover:bg-rose-500/20 flex items-center gap-2 transition cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out of Admin Console</span>
        </button>
      </div>
    </div>
  )
}
