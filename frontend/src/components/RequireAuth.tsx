import { Navigate, Outlet } from 'react-router-dom'
import { getToken } from '@/lib/auth'

export function RequireAuth({ children }: { children?: React.ReactNode }) {
  if (!getToken()) {
    return <Navigate to="/login" replace />
  }
  return children ?? <Outlet />
}
