import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { RequireAuth } from '@/components/RequireAuth'
import { AppLayout } from '@/components/AppLayout'
import { LoginPage } from '@/pages/LoginPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { JobsPage } from '@/pages/JobsPage'
import { InterviewsPage } from '@/pages/InterviewsPage'
import { NotesPage } from '@/pages/NotesPage'
import { CompanyPage } from '@/pages/CompanyPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<RequireAuth />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/jobs" element={<JobsPage />} />
            <Route path="/interviews" element={<InterviewsPage />} />
            <Route path="/notes" element={<NotesPage />} />
            <Route path="/companies" element={<CompanyPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
