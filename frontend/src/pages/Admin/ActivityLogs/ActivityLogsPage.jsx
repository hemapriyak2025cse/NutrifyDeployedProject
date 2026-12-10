import { useCallback, useEffect, useState } from 'react'
import {
  PlusCircle,
  PencilLine,
  Trash2,
  Search,
  Clock,
  ShieldCheck,
  AlertCircle,
  ArrowRight
} from 'lucide-react'
import { getAdminActivityLogs } from '../../../services/adminService'
import { formatDateTime } from '../../../utils/nutrition'

const ACTION_CONFIG = {
  ADD: {
    label: 'ADDED',
    icon: PlusCircle,
    badge: 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300',
    dot: 'bg-emerald-400'
  },
  UPDATE: {
    label: 'UPDATED',
    icon: PencilLine,
    badge: 'bg-amber-500/15 border-amber-400/40 text-amber-300',
    dot: 'bg-amber-400'
  },
  DELETE: {
    label: 'DELETED',
    icon: Trash2,
    badge: 'bg-rose-500/15 border-rose-400/40 text-rose-300',
    dot: 'bg-rose-400'
  }
}

export default function ActivityLogsPage() {
  const [logs, setLogs] = useState([])
  const [summary, setSummary] = useState({ total: 0, added: 0, updated: 0, deleted: 0 })
  const [actionFilter, setActionFilter] = useState('ALL')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadLogs = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await getAdminActivityLogs({ action: actionFilter, search })
      setLogs(Array.isArray(data?.logs) ? data.logs : [])
      if (data?.summary) setSummary(data.summary)
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load admin activity logs.')
    } finally {
      setLoading(false)
    }
  }, [actionFilter, search])

  useEffect(() => {
    loadLogs()
  }, [loadLogs])

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-xs font-semibold text-emerald-300 mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Permanent Backend Audit Trail</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Admin <span className="text-[#34d399]">Activity Logs</span>
          </h1>
          <p className="mt-1 text-sm text-emerald-100/65">
            Every food creation, field-level modification, and deletion persisted in MongoDB.
          </p>
        </div>

        {/* Summary Chips */}
        <div className="flex flex-wrap gap-2">
          <div className="px-3.5 py-2 rounded-xl bg-[#0b1b12] border border-emerald-500/20 text-xs">
            <span className="text-emerald-200/60">Total: </span>
            <strong className="text-white">{summary.total}</strong>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-xs text-emerald-300">
            Added: <strong>{summary.added}</strong>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-amber-500/10 border border-amber-400/30 text-xs text-amber-300">
            Updated: <strong>{summary.updated}</strong>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-rose-500/10 border border-rose-400/30 text-xs text-rose-300">
            Deleted: <strong>{summary.deleted}</strong>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="rounded-2xl bg-[#0b1b12]/90 border border-emerald-500/15 p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {['ALL', 'ADD', 'UPDATE', 'DELETE'].map((act) => (
            <button
              key={act}
              type="button"
              onClick={() => setActionFilter(act)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                actionFilter === act
                  ? 'bg-emerald-500 text-white'
                  : 'bg-[#06110b] border border-emerald-500/20 text-emerald-100/75 hover:text-white'
              }`}
            >
              {act}
            </button>
          ))}
        </div>

        <div className="relative md:w-72">
          <Search className="w-4 h-4 text-emerald-300/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by food name..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#06110b] border border-emerald-500/25 text-sm text-white placeholder:text-emerald-100/35 focus:outline-none focus:border-emerald-400"
          />
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-500/10 border border-rose-500/35 px-4 py-3 text-sm text-rose-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Logs Timeline */}
      <div className="space-y-4">
        {loading ? (
          <div className="rounded-2xl bg-[#0b1b12] border border-emerald-500/15 p-10 text-center text-sm text-emerald-200/60">
            Loading audit logs...
          </div>
        ) : logs.length === 0 ? (
          <div className="rounded-2xl bg-[#0b1b12] border border-emerald-500/15 p-12 text-center">
            <p className="text-base font-semibold text-white">No activity logs found</p>
            <p className="text-sm text-emerald-200/60 mt-1">
              Perform an Add, Update, or Delete food operation to see persistent audit records.
            </p>
          </div>
        ) : (
          logs.map((log) => {
            const cfg = ACTION_CONFIG[log.action] || ACTION_CONFIG.ADD
            const ActionIcon = cfg.icon
            return (
              <div
                key={log._id}
                className="rounded-2xl bg-[#0b1b12]/90 border border-emerald-500/15 p-5 shadow-md space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold border ${cfg.badge}`}
                    >
                      <ActionIcon className="w-3.5 h-3.5" />
                      <span>{cfg.label}</span>
                    </span>
                    <div>
                      <h3 className="text-base font-bold text-white">{log.foodName}</h3>
                      <p className="text-xs text-emerald-200/60">
                        Admin: {log.adminEmail} • Food ID: <span className="font-mono">{log.foodId}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-200/75 bg-[#06110b] border border-emerald-500/15 px-3 py-1.5 rounded-xl self-start sm:self-auto">
                    <Clock className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{formatDateTime(log.createdAt)}</span>
                  </div>
                </div>

                {log.details && (
                  <p className="text-sm text-emerald-100/80 bg-[#07140d] border border-emerald-500/10 rounded-xl px-4 py-2.5">
                    {log.details}
                  </p>
                )}

                {log.action === 'UPDATE' && log.changes?.length > 0 && (
                  <div className="rounded-xl bg-[#06110b] border border-amber-500/20 overflow-hidden">
                    <div className="px-4 py-2 bg-amber-500/10 border-b border-amber-500/20 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                      Field-Level Diff ({log.changes.length} changed)
                    </div>
                    <div className="divide-y divide-emerald-500/10">
                      {log.changes.map((c, idx) => (
                        <div
                          key={idx}
                          className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                        >
                          <span className="font-semibold text-white">{c.field}</span>
                          <div className="flex items-center gap-2 font-mono">
                            <span className="px-2 py-0.5 rounded bg-rose-500/15 text-rose-300 line-through">
                              {String(c.previousValue)}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
                            <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-semibold">
                              {String(c.newValue)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
