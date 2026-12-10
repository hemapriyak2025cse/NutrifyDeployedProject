export default function StatCard({
  title,
  value,
  unit,
  subtitle,
  icon: Icon,
  accent = 'emerald',
  badge
}) {
  const accentMap = {
    emerald: 'from-emerald-500/20 to-green-500/5 border-emerald-500/25 text-emerald-400',
    lime: 'from-lime-500/20 to-emerald-500/5 border-lime-500/25 text-lime-400',
    teal: 'from-teal-500/20 to-emerald-500/5 border-teal-500/25 text-teal-400',
    amber: 'from-amber-500/20 to-orange-500/5 border-amber-500/25 text-amber-400',
    rose: 'from-rose-500/20 to-red-500/5 border-rose-500/25 text-rose-400'
  }

  return (
    <div className="rounded-2xl bg-[#0b1b12]/90 border border-emerald-500/15 p-5 shadow-[0_12px_32px_rgba(0,0,0,0.3)] hover:border-emerald-400/35 transition-all">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-200/60">
            {title}
          </p>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {value}
            </span>
            {unit && <span className="text-xs font-medium text-emerald-300/70">{unit}</span>}
          </div>
          {subtitle && (
            <p className="mt-1.5 text-xs text-emerald-100/55">{subtitle}</p>
          )}
        </div>

        {Icon && (
          <div
            className={`w-11 h-11 rounded-xl bg-gradient-to-br border flex items-center justify-center shrink-0 ${
              accentMap[accent] || accentMap.emerald
            }`}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      {badge && <div className="mt-3 pt-3 border-t border-emerald-500/10">{badge}</div>}
    </div>
  )
}
