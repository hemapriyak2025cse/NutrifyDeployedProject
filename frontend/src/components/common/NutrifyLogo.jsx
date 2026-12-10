import { Leaf } from 'lucide-react'

export function NutrifyLogo({ size = 'md', showTagline = true }) {
  const iconSizes = {
    sm: 'w-9 h-9',
    md: 'w-11 h-11',
    lg: 'w-14 h-14'
  }
  const titleSizes = {
    sm: 'text-xl',
    md: 'text-2xl',
    lg: 'text-4xl'
  }

  return (
    <div className="flex items-center gap-3 select-none">
      {/* Apple + healthy person silhouette SVG matching Nutrify brand reference */}
      <div
        className={`${iconSizes[size]} relative flex items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400/20 to-green-600/10 border border-emerald-400/30 shadow-[0_0_24px_rgba(34,197,94,0.25)]`}
      >
        <svg viewBox="0 0 64 64" className="w-[78%] h-[78%]" fill="none">
          <defs>
            <linearGradient id="nutrifyLeafGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#4ade80" />
              <stop offset="100%" stopColor="#16a34a" />
            </linearGradient>
          </defs>
          {/* Leaf */}
          <path
            d="M34 14C34 9 39 5 45 5C45 11 40 15 34 14Z"
            fill="url(#nutrifyLeafGrad)"
          />
          {/* Apple outline */}
          <path
            d="M32 19C26 16 14 18 13 31C12 43 21 55 28 55C30.5 55 31.2 53.6 32 53.6C32.8 53.6 33.5 55 36 55C43 55 52 43 51 31C50 18 38 16 32 19Z"
            stroke="url(#nutrifyLeafGrad)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Joyful figure inside apple */}
          <circle cx="32" cy="28.5" r="3" fill="#ffffff" />
          <path
            d="M23.5 29.5C27 33.5 37 33.5 40.5 29.5"
            stroke="#ffffff"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M32 33V45"
            stroke="#ffffff"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div className="leading-tight">
        <div className={`${titleSizes[size]} font-extrabold tracking-tight flex items-center`}>
          <span className="text-white">Nutri</span>
          <span className="text-[#34d399]">fy</span>
        </div>
        {showTagline && (
          <p className="text-[11px] font-medium tracking-wider text-emerald-200/75 flex items-center gap-1 mt-0.5">
            <span>Track</span>
            <span className="text-emerald-400">•</span>
            <span>Plan</span>
            <span className="text-emerald-400">•</span>
            <span>Live Healthy</span>
          </p>
        )}
      </div>
    </div>
  )
}

export function LeafAccent({ className = '' }) {
  return <Leaf className={`text-emerald-400 ${className}`} />
}
