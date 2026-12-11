export default function CircularProgress({
  percentage = 0,
  size = 96,
  strokeWidth = 8,
  color = 'emerald',
  label,
  sublabel
}) {
  const clamped = Math.max(0, Math.min(100, Number(percentage) || 0))
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference - (clamped / 100) * circumference

  const palettes = {
    emerald: { start: '#4ade80', end: '#16a34a', glow: 'rgba(74, 222, 128, 0.45)' },
    amber: { start: '#fbbf24', end: '#f59e0b', glow: 'rgba(251, 191, 36, 0.4)' },
    violet: { start: '#c084fc', end: '#9333ea', glow: 'rgba(192, 132, 252, 0.4)' },
    cyan: { start: '#38bdf8', end: '#0284c7', glow: 'rgba(56, 189, 248, 0.4)' }
  }

  const pal = palettes[color] || palettes.emerald
  const gradId = `ring-${color}-${size}`

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90 overflow-visible">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={pal.start} />
            <stop offset="100%" stopColor={pal.end} />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255, 255, 255, 0.12)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{
            transition: 'stroke-dashoffset 0.7s cubic-bezier(0.22, 1, 0.36, 1)',
            filter: `drop-shadow(0 0 6px ${pal.glow})`
          }}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-tight px-1">
        <span className="font-bold text-white" style={{ fontSize: size >= 90 ? '1.15rem' : '0.82rem' }}>
          {label ?? `${Math.round(clamped)}%`}
        </span>
        {sublabel && (
          <span className="text-[10px] text-emerald-100/65 mt-0.5 truncate max-w-full">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  )
}
