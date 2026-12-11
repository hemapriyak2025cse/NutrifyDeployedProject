import { Suspense, lazy } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './hooks/useAuth'
import ProtectedRoute from './routes/ProtectedRoute'
import AdminRoute from './routes/AdminRoute'
import UserLayout from './layouts/UserLayout'
import AdminLayout from './layouts/AdminLayout'
import LoadingScreen from './components/common/LoadingScreen'

const WelcomePage = lazy(() => import('./pages/Welcome/WelcomePage'))
const LoginPage = lazy(() => import('./pages/Login/LoginPage'))
const RegisterPage = lazy(() => import('./pages/Register/RegisterPage'))
const UserDashboardPage = lazy(() => import('./pages/UserDashboard/UserDashboardPage'))
const FoodsPage = lazy(() => import('./pages/Foods/FoodsPage'))
const TrackerPage = lazy(() => import('./pages/Tracker/TrackerPage'))
const GoalsPage = lazy(() => import('./pages/Goals/GoalsPage'))
const ReportsPage = lazy(() => import('./pages/Reports/ReportsPage'))
const ProfilePage = lazy(() => import('./pages/Profile/ProfilePage'))
const AdminDashboardPage = lazy(() => import('./pages/Admin/AdminDashboard/AdminDashboardPage'))
const FoodManagementPage = lazy(() => import('./pages/Admin/FoodManagement/FoodManagementPage'))
const AddFoodPage = lazy(() => import('./pages/Admin/AddFood/AddFoodPage'))
const EditFoodPage = lazy(() => import('./pages/Admin/EditFood/EditFoodPage'))
const ActivityLogsPage = lazy(() => import('./pages/Admin/ActivityLogs/ActivityLogsPage'))
const AdminSettingsPage = lazy(() => import('./pages/Admin/Settings/AdminSettingsPage'))

function RootRedirect() {
  const { isAuthenticated, isAdmin, loading } = useAuth()
  if (loading) return <LoadingScreen />
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <Navigate to={isAdmin ? '/admin/dashboard' : '/dashboard'} replace />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<LoadingScreen label="Loading Nutrify..." />}>
          <Routes>
            <Route path="/" element={<WelcomePage />} />
            <Route path="/welcome" element={<WelcomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Regular User Experience */}
            <Route element={<ProtectedRoute />}>
              <Route element={<UserLayout />}>
                <Route path="/dashboard" element={<UserDashboardPage />} />
                <Route path="/foods" element={<FoodsPage />} />
                <Route path="/tracker" element={<TrackerPage />} />
                <Route path="/goals" element={<GoalsPage />} />
                <Route path="/reports" element={<ReportsPage />} />
                <Route path="/analytics" element={<ReportsPage />} />
                <Route path="/profile" element={<ProfilePage />} />
              </Route>
            </Route>

            {/* Separate Admin Experience */}
            <Route element={<AdminRoute />}>
              <Route element={<AdminLayout />}>
                <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
                <Route path="/admin/foods" element={<FoodManagementPage mode="overview" />} />
                <Route path="/admin/foods/add" element={<AddFoodPage />} />
                <Route path="/admin/foods/manage" element={<FoodManagementPage mode="manage" />} />
                <Route path="/admin/foods/edit/:id" element={<EditFoodPage />} />
                <Route path="/admin/activity-logs" element={<ActivityLogsPage />} />
                <Route path="/admin/settings" element={<AdminSettingsPage />} />
              </Route>
            </Route>

            <Route path="*" element={<RootRedirect />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  )
}
