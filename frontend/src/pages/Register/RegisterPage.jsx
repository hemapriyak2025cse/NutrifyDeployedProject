import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  UserPlus,
  ChevronRight,
  Leaf,
  AlertCircle,
  CheckCircle2,
  HeartPulse
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import AuthHeroPanel from '../../components/layout/AuthHeroPanel'
import {
  USER_PURPOSES,
  saveUserPurpose
} from '../../utils/nutritionInsights'

export default function RegisterPage() {
  const { register, isAuthenticated, isAdmin } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    age: '',
    height: '',
    weight: '',
    external_medicine: '',
    purpose: 'balanced'
  })
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (isAuthenticated) {
      navigate(isAdmin ? '/admin/dashboard' : '/dashboard', { replace: true })
    }
  }, [isAuthenticated, isAdmin, navigate])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (form.name.trim().length < 3 || form.name.trim().length > 30) {
      setError('Name must be between 3 and 30 characters.')
      return
    }
    if (!form.email.trim()) {
      setError('Email address is required.')
      return
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters long.')
      return
    }

    setSubmitting(true)
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        age: form.age ? Number(form.age) : undefined,
        height: form.height ? Number(form.height) : undefined,
        weight: form.weight ? Number(form.weight) : undefined,
        external_medicine: form.external_medicine || undefined
      })
      saveUserPurpose({ email: form.email.trim() }, form.purpose)
      setSuccess('Account created successfully! Redirecting to login...')
      setTimeout(() => {
        navigate('/login', { replace: true })
      }, 1100)
    } catch (err) {
      setError(
        err?.response?.data?.message || 'Registration failed. Please check your details.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#050d08] flex items-center justify-center p-3 sm:p-6 relative overflow-hidden">
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-green-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-5xl rounded-3xl overflow-hidden border border-emerald-500/20 shadow-[0_24px_80px_rgba(0,0,0,0.75)] grid grid-cols-1 lg:grid-cols-2 bg-[#07100b] relative z-10">
        <AuthHeroPanel
          headlineTop="Start Smart."
          headlineHighlight="Thrive Daily."
          subtext="Create your personal Nutrify profile to track meals and reach your goals."
        />

        <div className="relative bg-[#070f0a] px-7 py-9 sm:px-11 sm:py-11 flex flex-col justify-center">
          <Leaf className="w-9 h-9 text-emerald-500/20 absolute top-5 right-5 rotate-12 pointer-events-none" />

          <div className="max-w-md w-full mx-auto">
            <h2 className="text-3xl font-extrabold tracking-tight text-white">
              Create <span className="text-[#34d399]">Account</span>
            </h2>
            <p className="mt-1.5 text-sm text-emerald-100/70 flex items-center gap-1.5">
              <span>Begin your personalized nutrition journey</span>
              <Leaf className="w-4 h-4 text-emerald-400 inline" />
            </p>

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent to-emerald-500/35" />
              <Leaf className="w-4 h-4 text-emerald-400" />
              <div className="h-px flex-1 bg-gradient-to-l from-transparent to-emerald-500/35" />
            </div>

            {error && (
              <div className="mb-4 rounded-xl bg-rose-500/10 border border-rose-500/35 px-4 py-3 text-sm text-rose-200 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="mb-4 rounded-xl bg-emerald-500/15 border border-emerald-400/40 px-4 py-3 text-sm text-emerald-200 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label className="flex items-center gap-2 text-xs font-semibold text-white mb-1.5">
                  <User className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Full Name *</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter your full name (3–30 chars)..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b1710] border border-emerald-500/35 text-sm text-white placeholder:text-emerald-100/35 focus:outline-none focus:border-emerald-400 transition"
                />
              </div>

              <div>
                <label className="flex items-center gap-2 text-xs font-semibold text-white mb-1.5">
                  <Mail className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Email Address *</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Enter your email address..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b1710] border border-emerald-500/35 text-sm text-white placeholder:text-emerald-100/35 focus:outline-none focus:border-emerald-400 transition"
                />
              </div>

              <div>
                <label className="flex items-center gap-2 text-xs font-semibold text-white mb-1.5">
                  <Lock className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Password *</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Minimum 8 characters..."
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-[#0b1710] border border-emerald-500/35 text-sm text-white placeholder:text-emerald-100/35 focus:outline-none focus:border-emerald-400 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-200/50 hover:text-emerald-300 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Health profile fields matching userSchema */}
              <div className="pt-1">
                <p className="text-xs font-semibold text-emerald-300/80 flex items-center gap-1.5 mb-2.5">
                  <HeartPulse className="w-3.5 h-3.5" />
                  <span>Health Profile (Optional)</span>
                </p>
                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[11px] text-emerald-100/70 mb-1">Age</label>
                    <input
                      type="number"
                      name="age"
                      min="1"
                      max="120"
                      value={form.age}
                      onChange={handleChange}
                      placeholder="yrs"
                      className="w-full px-3 py-2 rounded-xl bg-[#0b1710] border border-emerald-500/30 text-sm text-white placeholder:text-emerald-100/30 focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-emerald-100/70 mb-1">Height (cm)</label>
                    <input
                      type="number"
                      name="height"
                      min="50"
                      max="260"
                      value={form.height}
                      onChange={handleChange}
                      placeholder="cm"
                      className="w-full px-3 py-2 rounded-xl bg-[#0b1710] border border-emerald-500/30 text-sm text-white placeholder:text-emerald-100/30 focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-emerald-100/70 mb-1">Weight (kg)</label>
                    <input
                      type="number"
                      name="weight"
                      min="20"
                      max="350"
                      value={form.weight}
                      onChange={handleChange}
                      placeholder="kg"
                      className="w-full px-3 py-2 rounded-xl bg-[#0b1710] border border-emerald-500/30 text-sm text-white placeholder:text-emerald-100/30 focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                </div>

                <div className="mt-2.5">
                  <label className="block text-[11px] text-emerald-100/70 mb-1">
                    Taking External Medicine?
                  </label>
                  <select
                    name="external_medicine"
                    value={form.external_medicine}
                    onChange={handleChange}
                    className="w-full px-3 py-2 rounded-xl bg-[#0b1710] border border-emerald-500/30 text-sm text-white focus:outline-none focus:border-emerald-400"
                  >
                    <option value="">Select (Optional)</option>
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                  </select>
                </div>

                <div className="mt-3">
                  <label className="block text-[11px] text-emerald-100/70 mb-1.5">
                    Why are you joining Nutrify? (For personalized food suggestions)
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {USER_PURPOSES.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, purpose: p.id }))}
                        className={`px-3 py-2 rounded-xl border text-left transition cursor-pointer ${
                          form.purpose === p.id
                            ? 'bg-emerald-500/20 border-emerald-400 text-white'
                            : 'bg-[#0b1710] border-emerald-500/25 text-emerald-100/70 hover:border-emerald-400/50'
                        }`}
                      >
                        <p className="text-xs font-bold">{p.shortLabel}</p>
                        <p className="text-[10px] text-emerald-200/60 truncate">{p.description}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#2dd475] to-[#16a34a] text-white font-semibold text-base shadow-[0_10px_28px_rgba(34,197,94,0.35)] hover:brightness-110 disabled:opacity-60 flex items-center justify-center gap-2 transition cursor-pointer mt-2"
              >
                <UserPlus className="w-4 h-4" />
                <span>{submitting ? 'Creating account...' : 'Register'}</span>
              </button>
            </form>

            <p className="mt-5 text-center text-sm text-emerald-100/70">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-semibold text-[#34d399] hover:text-emerald-300 inline-flex items-center gap-0.5 transition"
              >
                <span>Login</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
