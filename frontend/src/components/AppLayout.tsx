import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { logout } from '@/lib/auth'

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  isActive ? 'font-semibold' : 'text-muted-foreground'

export function AppLayout() {
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-svh">
      <header className="flex items-center justify-between border-b px-6 py-4">
        <nav className="flex gap-6 text-sm">
          <NavLink to="/" end className={navLinkClass}>
            Dashboard
          </NavLink>
          <NavLink to="/jobs" className={navLinkClass}>
            All Jobs
          </NavLink>
          <NavLink to="/interviews" className={navLinkClass}>
            Interviews
          </NavLink>
          <NavLink to="/notes" className={navLinkClass}>
            Notes
          </NavLink>
          <NavLink to="/companies" className={navLinkClass}>
            Companies
          </NavLink>
        </nav>
        <Button variant="outline" size="sm" onClick={handleLogout}>
          Log out
        </Button>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  )
}
