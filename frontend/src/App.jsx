import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './hooks/useAuth'
import ProtectedRoute from './routes/ProtectedRoute'
import AdminRoute from './routes/AdminRoute'
import UserLayout from './layouts/UserLayout'
import AdminLayout from './layouts/AdminLayout'
import LoginPage from './pages/Login/LoginPage'
import RegisterPage from './pages/Register/RegisterPage'
import WelcomePage from './pages/Welcome/WelcomePage'
import UserDashboardPage from './pages/UserDashboard/UserDashboardPage'
import FoodsPage from './pages/Foods/FoodsPage'
import TrackerPage from './pages/Tracker/TrackerPage'
import GoalsPage from './pages/Goals/GoalsPage'
import ReportsPage from './pages/Reports/ReportsPage'
import ProfilePage from './pages/Profile/ProfilePage'
import AdminDashboardPage from './pages/Admin/AdminDashboard/AdminDashboardPage'
import FoodManagementPage from './pages/Admin/FoodManagement/FoodManagementPage'
import AddFoodPage from './pages/Admin/AddFood/AddFoodPage'
import EditFoodPage from './pages/Admin/EditFood/EditFoodPage'
import ActivityLogsPage from './pages/Admin/ActivityLogs/ActivityLogsPage'
import AdminSettingsPage from './pages/Admin/Settings/AdminSettingsPage'
import LoadingScreen from './components/common/LoadingScreen'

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
      </BrowserRouter>
    </AuthProvider>
  )
}
