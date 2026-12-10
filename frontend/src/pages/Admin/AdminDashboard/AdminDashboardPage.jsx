import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Utensils,
  PlusCircle,
  PencilLine,
  Trash2,
  ClipboardList,
  ArrowRight,
  AlertCircle,
  Users
} from 'lucide-react'
import { getAdminStats } from '../../../services/adminService'
import { formatDateTime } from '../../../utils/nutrition'
import StatCard from '../../../components/common/StatCard'

const ACTION_BADGE = {
  ADD: 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300',
  UPDATE: 'bg-amber-500/15 border-amber-400/35 text-amber-300',
  DELETE: 'bg-rose-500/15 border-rose-400/35 text-rose-300'
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadStats = async () => {
      setLoading(true)
      setError('')
      try {
        const data = await getAdminStats()
        setStats(data)
      } catch (err) {
        setError(err?.response?.data?.message || 'Failed to load admin overview.')
      } finally {
        setLoading(false)
      }
    }
    loadStats()
  }, [])

  return (
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Admin <span className="text-[#34d399]">Overview</span>
          </h1>
          <p className="mt-1 text-sm text-emerald-100/65">
            Live food catalog metrics and permanent backend audit activity.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/admin/foods/add"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#22c55e] to-[#16a34a] text-white text-sm font-semibold shadow-lg hover:brightness-110 transition"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add New Food</span>
          </Link>
          <Link
            to="/admin/activity-logs"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-emerald-500/25 bg-[#0b1b12] text-sm font-semibold text-emerald-100 hover:bg-emerald-500/10 transition"
          >
            <ClipboardList className="w-4 h-4 text-emerald-400" />
            <span>Full Audit Log</span>
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-500/10 border border-rose-500/35 px-4 py-3 text-sm text-rose-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Overview Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Food Items"
          value={loading ? '—' : stats?.totalFoods ?? 0}
          subtitle={`${stats?.totalUsers ?? 0} registered regular users`}
          icon={Utensils}
          accent="emerald"
        />
        <StatCard
          title="Foods Added"
          value={loading ? '—' : stats?.foodsAdded ?? 0}
          subtitle="Recorded ADD audit logs"
          icon={PlusCircle}
          accent="teal"
        />
        <StatCard
          title="Foods Updated"
          value={loading ? '—' : stats?.foodsUpdated ?? 0}
          subtitle="Recorded UPDATE audit logs"
          icon={PencilLine}
          accent="amber"
        />
        <StatCard
          title="Foods Deleted"
          value={loading ? '—' : stats?.foodsDeleted ?? 0}
          subtitle="Recorded DELETE audit logs"
          icon={Trash2}
          accent="rose"
        />
      </section>

      {/* Recent Admin Activities */}
      <section className="rounded-2xl bg-[#0b1b12]/90 border border-emerald-500/15 overflow-hidden">
        <div className="px-6 py-4 border-b border-emerald-500/15 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">Recent Admin Activities</h2>
            <p className="text-xs text-emerald-200/60">
              Latest catalog mutations verified and stored in MongoDB
            </p>
          </div>
          <Link
            to="/admin/activity-logs"
            className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1"
          >
            <span>View All Logs</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-emerald-200/60">
            Loading recent admin activities...
          </div>
        ) : !stats?.recentActivities?.length ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-base font-semibold text-white">No admin activity logs yet</p>
            <p className="text-sm text-emerald-200/60">
              When you add, update, or delete any food item, every change will be permanently logged here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-emerald-500/10">
            {stats.recentActivities.map((log) => (
              <div
                key={log._id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-emerald-500/5 transition"
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border shrink-0 ${
                      ACTION_BADGE[log.action] || ACTION_BADGE.ADD
                    }`}
                  >
                    {log.action}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-white">{log.foodName}</p>
                    <p className="text-xs text-emerald-100/70 mt-0.5">{log.details}</p>
                    {log.action === 'UPDATE' && log.changes?.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {log.changes.map((c, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded-md bg-[#06110b] border border-amber-500/25 text-[11px] text-amber-200"
                          >
                            {c.field}: {String(c.previousValue)} → {String(c.newValue)}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="text-left sm:text-right shrink-0">
                  <p className="text-xs font-medium text-emerald-200/80">
                    {formatDateTime(log.createdAt)}
                  </p>
                  <p className="text-[11px] text-emerald-200/50 mt-0.5 flex items-center sm:justify-end gap-1">
                    <Users className="w-3 h-3" />
                    <span>{log.adminEmail}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
