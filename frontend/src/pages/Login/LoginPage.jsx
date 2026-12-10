import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff, LogIn, ChevronRight, Leaf, AlertCircle } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import AuthHeroPanel from '../../components/layout/AuthHeroPanel'

export default function LoginPage() {
  const { login, isAuthenticated, isAdmin, authMessage, clearAuthMessage } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (isAuthenticated) {
      navigate(isAdmin ? '/admin/dashboard' : '/dashboard', { replace: true })
    }
  }, [isAuthenticated, isAdmin, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    clearAuthMessage()

    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.')
      return
    }

    setSubmitting(true)
    try {
      const loggedInUser = await login({
        email: email.trim(),
        password
      })
      if (loggedInUser?.role === 'admin') {
        navigate('/admin/dashboard', { replace: true })
      } else {
        navigate('/dashboard', { replace: true })
      }
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          'Login failed. Please verify your credentials.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#050d08] flex items-center justify-center p-3 sm:p-6 relative overflow-hidden">
      {/* Ambient emerald glow */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-green-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-5xl rounded-3xl overflow-hidden border border-emerald-500/20 shadow-[0_24px_80px_rgba(0,0,0,0.75)] grid grid-cols-1 lg:grid-cols-2 bg-[#07100b] relative z-10">
        {/* Left Hero Panel */}
        <AuthHeroPanel />

        {/* Right Login Form Panel */}
        <div className="relative bg-[#070f0a] px-7 py-10 sm:px-12 sm:py-14 flex flex-col justify-center">
          {/* Decorative Corner Leaves */}
          <Leaf className="w-10 h-10 text-emerald-500/20 absolute top-5 right-5 rotate-12 pointer-events-none" />
          <Leaf className="w-10 h-10 text-emerald-500/15 absolute bottom-5 right-6 -rotate-45 pointer-events-none" />

          <div className="max-w-md w-full mx-auto">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Welcome <span className="text-[#34d399]">Back!</span>
            </h2>
            <p className="mt-2 text-sm text-emerald-100/70 flex items-center gap-1.5">
              <span>Login to continue your journey</span>
              <Leaf className="w-4 h-4 text-emerald-400 inline" />
            </p>

            {/* Centered Leaf Divider */}
            <div className="my-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent to-emerald-500/35" />
              <Leaf className="w-4 h-4 text-emerald-400" />
              <div className="h-px flex-1 bg-gradient-to-l from-transparent to-emerald-500/35" />
            </div>

            {/* Session or API error alert */}
            {(error || authMessage?.text) && (
              <div className="mb-5 rounded-xl bg-rose-500/10 border border-rose-500/35 px-4 py-3 text-sm text-rose-200 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{error || authMessage?.text}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div>
                <label
                  htmlFor="login-email"
                  className="flex items-center gap-2 text-sm font-semibold text-white mb-2"
                >
                  <Mail className="w-4 h-4 text-emerald-300" />
                  <span>Email</span>
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address..."
                  className="w-full px-4 py-3.5 rounded-xl bg-[#0b1710] border border-emerald-500/35 text-sm text-white placeholder:text-emerald-100/35 focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 transition"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="flex items-center gap-2 text-sm font-semibold text-white mb-2"
                >
                  <Lock className="w-4 h-4 text-emerald-300" />
                  <span>Password</span>
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password..."
                    className="w-full pl-4 pr-11 py-3.5 rounded-xl bg-[#0b1710] border border-emerald-500/35 text-sm text-white placeholder:text-emerald-100/35 focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-emerald-200/50 hover:text-emerald-300 transition cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#2dd475] to-[#16a34a] text-white font-semibold text-base shadow-[0_10px_28px_rgba(34,197,94,0.35)] hover:brightness-110 active:scale-[0.99] disabled:opacity-60 flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>{submitting ? 'Signing in...' : 'Login'}</span>
              </button>
            </form>

            {/* Footer */}
            <div className="my-6 flex items-center gap-3 text-xs text-emerald-100/45">
              <div className="h-px flex-1 bg-emerald-500/15" />
              <span>or</span>
              <div className="h-px flex-1 bg-emerald-500/15" />
            </div>

            <p className="text-center text-sm text-emerald-100/70">
              Don&apos;t have an account?{' '}
              <Link
                to="/register"
                className="font-semibold text-[#34d399] hover:text-emerald-300 inline-flex items-center gap-0.5 transition"
              >
                <span>Register</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
