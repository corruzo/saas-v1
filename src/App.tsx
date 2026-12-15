import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { NotFoundPage } from '@/components/feedback/NotFoundPage'
import { OfflineBanner } from '@/components/feedback/OfflineBanner'
import { ProtectedRoute, PublicOnlyRoute } from '@/features/auth/components/ProtectedRoute'
import { AuthProvider } from '@/features/auth/context/AuthContext'
import { AuthPage } from '@/features/auth/pages/AuthPage'
import { WorkspacePage } from '@/features/dashboard/pages/WorkspacePage'

export function App() {
  return (
    <AuthProvider>
      <OfflineBanner />
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              <PublicOnlyRoute>
                <AuthPage />
              </PublicOnlyRoute>
            }
          />
          <Route
            path="/app"
            element={
              <ProtectedRoute>
                <WorkspacePage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
