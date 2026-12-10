import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, AlertCircle, CheckCircle2 } from 'lucide-react'
import { getFoodById } from '../../../services/foodService'
import { updateFood } from '../../../services/adminService'
import FoodForm from '../../../components/forms/FoodForm'

export default function EditFoodPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [food, setFood] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    const loadFood = async () => {
      setLoading(true)
      setError('')
      try {
        const data = await getFoodById(id)
        setFood(data)
      } catch (err) {
        setError(err?.response?.data?.message || 'Could not load food details.')
      } finally {
        setLoading(false)
      }
    }
    loadFood()
  }, [id])

  const handleSubmit = async (payload) => {
    setSubmitting(true)
    setError('')
    setSuccess('')
    try {
      const res = await updateFood(id, payload)
      const changeCount = res?.changes?.length || 0
      setSuccess(
        `Food updated successfully (${changeCount} field${changeCount === 1 ? '' : 's'} logged in Activity Logs). Redirecting...`
      )
      setTimeout(() => {
        navigate('/admin/foods/manage', { replace: true })
      }, 1100)
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update food item.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/admin/foods/manage"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300 mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Manage Foods</span>
        </Link>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Edit <span className="text-[#34d399]">{food?.name || 'Food Item'}</span>
        </h1>
        <p className="mt-1 text-sm text-emerald-100/65">
          Every modified field is compared and stored with previous and new values in Activity Logs.
        </p>
      </div>

      {success && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/35 px-4 py-3 text-sm text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{success}</span>
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl bg-[#0b1b12] border border-emerald-500/15 p-10 text-center text-sm text-emerald-200/60">
          Loading food details...
        </div>
      ) : !food ? (
        <div className="rounded-xl bg-rose-500/10 border border-rose-500/35 px-4 py-3 text-sm text-rose-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400" />
          <span>{error || 'Food item not found.'}</span>
        </div>
      ) : (
        <FoodForm
          initialValues={food}
          onSubmit={handleSubmit}
          submitting={submitting}
          submitLabel="Update Food Item"
          serverError={error}
        />
      )}
    </div>
  )
}
