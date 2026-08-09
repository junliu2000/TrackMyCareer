import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { RequireAuth } from '@/components/RequireAuth'
import { LoginPage } from '@/pages/LoginPage'

function Home() {
  return (
    <div className="min-h-svh flex items-center justify-center">
      <h1 className="text-2xl font-semibold">Track My Career</h1>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <RequireAuth>
              <Home />
            </RequireAuth>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App
