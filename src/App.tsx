import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthPage } from '@/features/auth/pages/AuthPage'

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AuthPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
