import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../providers/AuthProvider";
import { Button } from "./ui/button";

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `text-sm font-medium transition ${
    isActive ? "text-ink-900" : "text-ink-500 hover:text-ink-900"
  }`;

export const Layout = () => {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-white/70 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div>
            <p className="text-lg font-semibold text-ink-900">Job Tracker</p>
            <p className="text-xs text-ink-500">Resume Manager</p>
          </div>
          <nav className="flex items-center gap-6">
            <NavLink to="/" className={navLinkClass}>
              Dashboard
            </NavLink>
            <NavLink to="/jobs/table" className={navLinkClass}>
              Jobs Table
            </NavLink>
            <NavLink to="/jobs/kanban" className={navLinkClass}>
              Kanban
            </NavLink>
            <NavLink to="/files" className={navLinkClass}>
              Files
            </NavLink>
          </nav>
          <div className="flex items-center gap-4">
            <span className="text-xs text-ink-500">{user?.email}</span>
            <Button variant="outline" size="sm" onClick={() => logout()}>
              Logout
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-10">
        <Outlet />
      </main>
    </div>
  );
};
