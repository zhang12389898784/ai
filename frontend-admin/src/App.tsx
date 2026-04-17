import { useMemo, useCallback } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ConfigProvider, App as AntApp } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import AdminLayout from './components/AdminLayout'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import UserManagementPage from './pages/UserManagementPage'
import BookManagementPage from './pages/BookManagementPage'
import ShareManagementPage from './pages/ShareManagementPage'
import LogPage from './pages/LogPage'
import { ThemeProvider } from './contexts/ThemeContext'
import { authService } from './services/auth'
import './index.css'

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useMemo(() => authService.isAuthenticated(), [])
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />
}

function App() {
  const isAuthenticated = useMemo(() => authService.isAuthenticated(), [])

  const getDefaultRoute = useCallback(() => {
    if (isAuthenticated) {
      return <Navigate to="/dashboard" replace />
    }
    return <Navigate to="/login" replace />
  }, [isAuthenticated])

  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        token: {
          colorPrimary: '#4F46E5',
          borderRadius: 8,
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
        },
      }}
    >
      <ThemeProvider>
        <AntApp>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route
                path="/"
                element={
                  <PrivateRoute>
                    <AdminLayout />
                  </PrivateRoute>
                }
              >
                <Route index element={getDefaultRoute()} />
                <Route path="dashboard" element={<DashboardPage />} />
                <Route path="users" element={<UserManagementPage />} />
                <Route path="books" element={<BookManagementPage />} />
                <Route path="shares" element={<ShareManagementPage />} />
                <Route path="logs" element={<LogPage />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </AntApp>
      </ThemeProvider>
    </ConfigProvider>
  )
}

export default App
