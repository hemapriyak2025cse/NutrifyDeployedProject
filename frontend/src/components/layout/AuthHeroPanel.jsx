import { NutrifyLogo } from '../common/NutrifyLogo'

const HERO_FOOD_URL =
  'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1200&q=85'

export default function AuthHeroPanel({
  headlineTop = 'Eat Better.',
  headlineHighlight = 'Live Healthier.',
  subtext = 'Track your nutrition, build healthy habits.'
}) {
  return (
    <div className="relative min-h-[360px] lg:min-h-full overflow-hidden flex flex-col justify-between p-8 sm:p-11 bg-[#06180d]">
      {/* Natural food photography background */}
      <img
        src={HERO_FOOD_URL}
        alt="Fresh healthy nutrition bowl with greens and avocado"
        className="absolute inset-0 w-full h-full object-cover object-bottom scale-105 opacity-75"
      />

      {/* Deep forest-green atmospheric gradient overlay matching reference */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(5, 24, 12, 0.94) 0%, rgba(6, 26, 14, 0.72) 48%, rgba(4, 14, 8, 0.78) 100%)'
        }}
      />

      {/* Subtle emerald radial glow */}
      <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-emerald-500/15 blur-3xl pointer-events-none" />

      {/* Top brand identity */}
      <div className="relative z-10">
        <NutrifyLogo size="lg" showTagline />

        <div className="mt-10 sm:mt-14 max-w-md">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.1] text-white italic">
            {headlineTop}
          </h1>
          <div className="mt-1 relative inline-block">
            <span className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.1] text-[#34d399] italic">
              {headlineHighlight}
            </span>
            {/* Curved green brush underline */}
            <svg
              viewBox="0 0 260 16"
              className="w-56 sm:w-64 h-3.5 mt-1 text-[#22c55e]"
              fill="none"
            >
              <path
                d="M4 11C65 3 175 2 256 9"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <p className="mt-4 text-base sm:text-lg text-emerald-50/85 font-normal leading-relaxed max-w-xs">
            {subtext}
          </p>
        </div>
      </div>

      {/* Bottom subtle caption badge */}
      <div className="relative z-10 mt-10 flex items-center gap-2 text-xs font-medium text-emerald-200/80">
        <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
        <span>Clinical-grade calorie &amp; micronutrient tracking</span>
      </div>
    </div>
  )
}
