import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, CheckCircle2 } from 'lucide-react'
import { addNewFood } from '../../../services/adminService'
import FoodForm from '../../../components/forms/FoodForm'

export default function AddFoodPage() {
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleSubmit = async (payload) => {
    setSubmitting(true)
    setError('')
    setSuccess('')
    try {
      const res = await addNewFood(payload)
      setSuccess(
        `${res?.message || 'Food added successfully!'} Logged in Activity Logs. Redirecting...`
      )
      setTimeout(() => {
        navigate('/admin/foods/manage', { replace: true })
      }, 1000)
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to add new food item.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to="/admin/foods"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Food Management</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Add New <span className="text-[#34d399]">Food</span>
          </h1>
          <p className="mt-1 text-sm text-emerald-100/65">
            Create a new verified food item via <code className="text-emerald-300">POST /addNewDish</code>.
          </p>
        </div>
      </div>

      {success && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/35 px-4 py-3 text-sm text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{success}</span>
        </div>
      )}

      <FoodForm
        onSubmit={handleSubmit}
        submitting={submitting}
        submitLabel="Add Food to Catalog"
        serverError={error}
      />
    </div>
  )
}
