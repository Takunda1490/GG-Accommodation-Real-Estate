import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../features/auth/AuthContext';
import ThemeToggle from '../../shared/components/ThemeToggle';

// --- Admin console shell: sidebar + top bar + routed page via <Outlet/> ---
// Renders WITHOUT the public marketing Header/Footer (App.jsx branches admin
// routes separately). Uses NavLink for active-state highlighting.
const NAV = [
  { to: '/admin', label: 'Dashboard', end: true, icon: '▦' },
  { to: '/admin/users', label: 'Users', icon: '♟' },
  { to: '/admin/properties', label: 'Properties', icon: '🏠' },
  { to: '/admin/leases', label: 'Leases', icon: '📄' },
  { to: '/admin/payments', label: 'Payments', icon: '💵' },
  { to: '/admin/broadcast', label: 'Broadcast', icon: '📢' },
  { to: '/admin/notifications', label: 'Notifications', icon: '📨' },
  { to: '/admin/audit', label: 'Audit Log', icon: '📋' },
];

export default function AdminLayout() {
  const { user, role, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItemClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
      isActive ? 'bg-accent text-dark' : 'text-gray-300 hover:bg-gray-800 hover:text-white'
    }`;

  return (
    <div className="min-h-screen flex bg-surface-muted text-dark">
      {/* ===== Sidebar (desktop) ===== */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-dark transform transition-transform lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-full flex flex-col">
          {/* Brand */}
          <div className="px-6 py-5 border-b border-gray-800">
            <span className="font-bold text-accent text-lg uppercase tracking-wide">GG Admin</span>
          </div>

          {/* Nav */}
          <nav className="flex-1 px-3 py-4 space-y-1">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={navItemClass}
              >
                <span aria-hidden="true">{item.icon}</span>
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Footer: user + sign out */}
          <div className="px-4 py-4 border-t border-gray-800">
            <p className="text-xs text-gray-400 truncate" title={user?.email}>
              {user?.email}
            </p>
            <p className="text-xs text-accent mt-0.5">{role}</p>
            <button
              type="button"
              onClick={signOut}
              className="mt-3 w-full px-4 py-2 text-sm font-medium text-red-300 border border-red-800 rounded-lg hover:bg-red-950/40 transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* ===== Main column ===== */}
      <div className="flex-1 flex flex-col lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-20 bg-white border-b border-gray-200 px-4 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden w-9 h-9 rounded-lg text-dark hover:bg-gray-100 flex items-center justify-center"
              aria-label="Toggle navigation"
              aria-expanded={mobileOpen}
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth="2"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16m-7 6h7" />
              </svg>
            </button>
            <span className="font-semibold text-dark hidden lg:inline">Admin Console</span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              to="/"
              className="px-3 py-2 text-sm text-gray-600 hover:text-dark rounded-lg hover:bg-gray-100"
            >
              View Site ↗
            </Link>
          </div>
        </header>

        {/* Routed page */}
        <main className="flex-1 px-4 lg:px-8 py-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
