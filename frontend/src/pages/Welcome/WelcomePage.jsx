import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Flame,
  Utensils,
  BarChart3,
  Droplets,
  Sparkles,
  CheckCircle2,
  Leaf,
  LogIn,
  LogOut,
  UserPlus
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { NutrifyLogo } from '../../components/common/NutrifyLogo'
import MovingFoodsBackdrop from '../../components/layout/MovingFoodsBackdrop'

const FEATURES = [
  {
    icon: Flame,
    title: 'Smart Calorie & Macro Tracking',
    description:
      'Monitor daily calories, protein, carbs, fats, and 19+ essential micronutrients with crystal-clear circular progress rings.'
  },
  {
    icon: Utensils,
    title: 'Daily Meal Logs & Food Library',
    description:
      'Explore curated vegetarian and non-vegetarian foods and organize your Breakfast, Lunch, and Dinner across any date.'
  },
  {
    icon: BarChart3,
    title: 'Visual Nutrition Analytics',
    description:
      'Spot trends effortlessly with interactive calorie trend charts, macronutrient breakdowns, and body metric insights.'
  },
  {
    icon: Droplets,
    title: 'Hydration, Steps & Goals',
    description:
      'Set personalized daily targets for calories, protein, water intake, and daily steps to build lasting healthy habits.'
  }
]

const STEPS = [
  {
    step: '01',
    title: 'Create Your Profile',
    text: 'Register in seconds with your health profile to personalize your nutrition journey.'
  },
  {
    step: '02',
    title: 'Explore & Log Foods',
    text: 'Search the food library, inspect full nutritional facts, and add meals to your daily tracker.'
  },
  {
    step: '03',
    title: 'Track Insights & Goals',
    text: 'Watch your daily calorie rings, weekly analytics, hydration, and meal logs update in real time.'
  }
]

export default function WelcomePage() {
  const { isAuthenticated, isAdmin, logout } = useAuth()
  const dashboardPath = isAdmin ? '/admin/dashboard' : '/dashboard'

  return (
    <div className="min-h-screen text-white relative overflow-hidden flex flex-col">
      <MovingFoodsBackdrop opacityClass="opacity-40" />

      {/* ── Top Floating Glass Header ── */}
      <header className="sticky top-0 z-30 px-4 sm:px-8 pt-4">
        <div className="max-w-[1320px] mx-auto glass-nav rounded-full px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4">
          <NutrifyLogo size="sm" showTagline={false} />

          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-emerald-100/80">
            <a href="#about" className="hover:text-[#4ade80] transition">
              About App
            </a>
            <a href="#features" className="hover:text-[#4ade80] transition">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-[#4ade80] transition">
              How It Works
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            {isAuthenticated ? (
              <>
                <Link
                  to={dashboardPath}
                  className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 rounded-full bg-gradient-to-r from-[#4ade80] to-[#22c55e] text-[#052310] text-xs sm:text-sm font-bold shadow-[0_0_20px_rgba(74,222,128,0.4)] hover:brightness-110 transition"
                >
                  <span>Open Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => logout()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-rose-500/15 border border-rose-400/30 hover:bg-rose-500/25 text-xs sm:text-sm font-semibold text-rose-200 transition cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 text-xs sm:text-sm font-semibold text-white transition"
                >
                  <LogIn className="w-3.5 h-3.5 text-[#4ade80]" />
                  <span>Login</span>
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 rounded-full bg-gradient-to-r from-[#4ade80] to-[#22c55e] text-[#052310] text-xs sm:text-sm font-bold shadow-[0_0_20px_rgba(74,222,128,0.4)] hover:brightness-110 transition"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Get Started</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ── Main Content ── */}
      <main className="flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-8 py-12 sm:py-16 space-y-20 relative z-10">
        {/* Hero Section */}
        <section id="about" className="text-center max-w-3xl mx-auto space-y-6 animate-fade-up">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-nav text-xs font-bold text-[#86efac] border border-emerald-400/30">
            <Sparkles className="w-3.5 h-3.5 text-[#4ade80] animate-pulse-glow" />
            <span>Nutrify • Smart Nutrition Tracking Platform</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.08] text-white">
            Eat Smarter. <br />
            <span className="text-[#4ade80]">Live Healthier</span> Every Day.
          </h1>

          <p className="text-base sm:text-lg text-emerald-50/85 leading-relaxed max-w-2xl mx-auto">
            Nutrify helps you track daily calories, balance protein, carbs, and fats, log Breakfast,
            Lunch, and Dinner, monitor hydration, and visualize your nutrition progress in one calm,
            nature-inspired workspace.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
            {isAuthenticated ? (
              <>
                <Link
                  to={dashboardPath}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#4ade80] to-[#22c55e] text-[#052310] font-bold text-sm sm:text-base shadow-[0_0_30px_rgba(74,222,128,0.45)] hover:brightness-110 transition"
                >
                  <span>Go to Your Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => logout()}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full glass-card border-rose-400/30 text-rose-200 font-semibold text-sm sm:text-base hover:bg-rose-500/15 transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#4ade80] to-[#22c55e] text-[#052310] font-bold text-sm sm:text-base shadow-[0_0_30px_rgba(74,222,128,0.45)] hover:brightness-110 transition"
                >
                  <span>Start Tracking Free</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full glass-card text-white font-semibold text-sm sm:text-base hover:border-emerald-400/45 transition"
                >
                  <LogIn className="w-4 h-4 text-[#4ade80]" />
                  <span>I Already Have an Account</span>
                </Link>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 pt-3 text-xs text-emerald-100/75">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#4ade80]" />
              19+ Micronutrients Tracked
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#4ade80]" />
              Real-time Daily Analytics
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#4ade80]" />
              Personalized Goals &amp; Hydration
            </span>
          </div>
        </section>

        {/* Features Grid */}
        <section id="features" className="space-y-8 animate-fade-up stagger-2">
          <div className="text-center max-w-xl mx-auto">
            <p className="text-xs font-bold uppercase tracking-widest text-[#4ade80]">
              Why Nutrify
            </p>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-white">
              Everything you need for mindful nutrition
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURES.map((feat, idx) => {
              const Icon = feat.icon
              return (
                <div
                  key={feat.title}
                  className={`glass-card glass-card-hover rounded-3xl p-6 space-y-3 animate-fade-up stagger-${idx + 1}`}
                >
                  <div className="w-11 h-11 rounded-2xl bg-emerald-400/20 border border-emerald-300/30 flex items-center justify-center text-[#4ade80]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-white">{feat.title}</h3>
                  <p className="text-xs sm:text-sm text-emerald-100/75 leading-relaxed">
                    {feat.description}
                  </p>
                </div>
              )
            })}
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="glass-card rounded-3xl p-7 sm:p-10 space-y-8 animate-fade-up stagger-3">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#4ade80]">
                Simple Workflow
              </p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-white">
                How Nutrify works
              </h2>
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs text-emerald-200/80">
              <Leaf className="w-4 h-4 text-[#4ade80]" />
              <span>Track • Plan • Live Healthy</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {STEPS.map((item) => (
              <div key={item.step} className="glass-subcard rounded-2xl p-5 space-y-2.5">
                <span className="inline-block px-3 py-1 rounded-full bg-emerald-400/20 border border-emerald-300/30 text-xs font-extrabold text-[#4ade80]">
                  Step {item.step}
                </span>
                <h3 className="text-base font-bold text-white">{item.title}</h3>
                <p className="text-xs sm:text-sm text-emerald-100/75 leading-relaxed">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/10 py-6 px-4 sm:px-8 text-center text-xs text-emerald-100/60">
        Nutrify – Track • Plan • Live Healthy
      </footer>
    </div>
  )
}
