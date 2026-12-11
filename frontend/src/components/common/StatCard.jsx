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
    emerald: 'from-emerald-400/25 to-green-500/10 border-emerald-400/30 text-emerald-300',
    lime: 'from-lime-400/25 to-emerald-500/10 border-lime-400/30 text-lime-300',
    teal: 'from-teal-400/25 to-emerald-500/10 border-teal-400/30 text-teal-300',
    amber: 'from-amber-400/25 to-orange-500/10 border-amber-400/30 text-amber-300',
    rose: 'from-rose-400/25 to-red-500/10 border-rose-400/30 text-rose-300'
  }

  return (
    <div className="glass-card glass-card-hover rounded-3xl p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-100/70">
            {title}
          </p>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {value}
            </span>
            {unit && <span className="text-xs font-medium text-emerald-200/75">{unit}</span>}
          </div>
          {subtitle && (
            <p className="mt-1.5 text-xs text-emerald-100/65">{subtitle}</p>
          )}
        </div>

        {Icon && (
          <div
            className={`w-11 h-11 rounded-2xl bg-gradient-to-br border flex items-center justify-center shrink-0 ${
              accentMap[accent] || accentMap.emerald
            }`}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      {badge && <div className="mt-3 pt-3 border-t border-white/10">{badge}</div>}
    </div>
  )
}
