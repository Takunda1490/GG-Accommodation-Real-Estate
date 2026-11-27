import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import NotificationBell from '../../features/notifications/NotificationBell';
import ThemeToggle from '../../shared/components/ThemeToggle';
import { useAuth } from '../../features/auth/AuthContext';

export default function Header() {
  // --- Auth & state ---
  const { user, signOut, loading, role } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [unreadCount] = useState(0);

  // Render nothing while auth state is still loading
  if (loading) return null;

  // --- Desktop nav links (always visible links) ---
  const navLinks = [
    { to: '/', label: 'Home' },
    // Admins get a direct link to the admin console dashboard
    ...(role === 'Admin' ? [{ to: '/admin', label: 'Dashboard' }] : []),
    { to: '/about', label: 'About' },
    { to: '/service', label: 'Services' },
    { to: '/news', label: 'News' },
    { to: '/contact', label: 'Contact' },
  ];

  // --- Auth-dependent links (Login/Register for guests, Notifications/Sign Out for signed-in users) ---
  const authLinks = user
    ? [
        { to: '/notifications', label: 'Notifications' },
        { onClick: () => signOut && signOut(), label: 'Sign Out' },
      ]
    : [
        { to: '/login', label: 'Login' },
        { to: '/register', label: 'Register' },
      ];

  // --- Check if a nav link matches the current route (for active styling) ---
  const isActive = (route) => location.pathname === route;

  return (
    <header className="relative bg-dark py-5 px-4 sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto">

        {/* ======== Desktop nav row (hidden on mobile, shown on lg+ screens) ======== */}
        <div className="hidden lg:flex items-center justify-between gap-6 w-full">
          {/* Logo / brand link (left side) */}
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-800 transition-colors"
            >
              <span className="font-bold text-accent text-lg uppercase tracking-wide">
                GG Accommodation
              </span>
            </Link>
          </div>

          {/* Main navigation links (center) */}
          <nav className="flex flex-wrap gap-4 lg:gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`px-3 py-2 text-white font-medium transition-colors text-sm ${
                  isActive(link.to)
                    ? 'bg-accent text-dark rounded-lg'
                    : 'hover:bg-gray-800 hover:text-accent rounded-lg'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right side: search, notification bell, auth links */}
          <div className="flex items-center gap-2 lg:gap-4">
            {/* Search button (icon only, centered in round container) */}
            <button
              onClick={() => navigate('/browse')}
              className="w-10 h-10 rounded-full bg-transparent border-none text-accent hover:text-white hover:bg-gray-800 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 flex items-center justify-center"
              aria-label="Search"
            >
              <svg
                className="w-5 h-5 hidden lg:block"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </button>

            {/* Notification bell (only shown for signed-in users) */}
            {user && (
              <li className="notification-bell-nav">
                <NotificationBell />
              </li>
            )}

            {/* Auth action links (Login/Register/Notifications as <a> for hover URLs; Sign Out as button) */}
            {authLinks.map((link, i) => {
              if (link.to) {
                return (
                  <Link
                    key={i}
                    to={link.to}
                    className="px-4 py-2 text-sm font-medium text-white bg-dark rounded-lg hover:bg-gray-800 transition-colors focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2"
                  >
                    {link.label}
                  </Link>
                );
              }
              return (
                <button
                  key={i}
                  onClick={link.onClick}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      link.onClick?.();
                    }
                  }}
                  className="px-4 py-2 text-sm font-medium text-white bg-dark rounded-lg hover:bg-gray-800 transition-colors focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2"
                >
                  {link.label}
                </button>
              );
            })}

            {/* Theme toggle button */}
            <ThemeToggle />
          </div>
        </div>

        {/* ======== Mobile header row (shown on screens smaller than lg) ======== */}
        <div className="lg:hidden flex items-center justify-between px-3 py-3">
          <Link
            to="/"
            className="flex items-center gap-2"
          >
            <span className="font-bold text-accent text-sm uppercase tracking-wide">
              GG Accommodation
            </span>
          </Link>
          {/* Mobile action icons: search, notifications, hamburger */}
          <div className="flex items-center gap-1">
            {/* Search icon */}
            <button
              onClick={() => navigate('/browse')}
              className="w-8 h-8 rounded-full bg-gray-700 text-accent flex items-center justify-center hover:bg-gray-600 transition-colors"
              aria-label="Search"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
            </button>
            {/* Notification bell icon */}
            <Link
              to="/notifications"
              className="w-8 h-8 rounded-full bg-gray-700 text-accent flex items-center justify-center hover:bg-gray-600 transition-colors relative"
              aria-label="Notifications"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2" aria-hidden="true">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500 border-2 border-dark"></span>
              )}
            </Link>
            {/* Theme toggle button */}
            <ThemeToggle compact />
            {/* Hamburger icon */}
            <button
              className="w-8 h-8 rounded-full bg-gray-700 text-white flex items-center justify-center hover:bg-gray-600 transition-colors"
              aria-label="Toggle navigation"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16m-7 6h7" />
              </svg>
            </button>
          </div>
        </div>

        {/* ======== Mobile menu dropdown (opens when hamburger is clicked) ======== */}
        {mobileMenuOpen && (
          <div className="lg:hidden px-4 py-4 border-t border-gray-700 space-y-2 bg-dark shadow-lg rounded-lg mt-2">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                  isActive(link.to)
                    ? 'bg-accent text-dark'
                    : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-4 border-t border-gray-700 space-y-3">
              {/* Contact info (mobile) */}
              <div className="flex items-center gap-2 text-sm text-gray-300 mb-2">
                <span className="text-accent">ðŸ“ž</span>
                <span>(+71) 1234567890</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-300 mb-4">
                <span className="text-accent">âœ‰ï¸</span>
                <span>info@ggaccommodation.com</span>
              </div>
              {/* Auth action links (mobile) */}
              {authLinks.map((link, i) => {
                if (link.to) {
                  return (
                    <Link
                      key={i}
                      to={link.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className="block w-full px-4 py-3 text-sm font-semibold text-white bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors text-center"
                    >
                      {link.label}
                    </Link>
                  );
                }
                return (
                  <button
                    key={i}
                    onClick={() => {
                      setMobileMenuOpen(false);
                      link.onClick?.();
                    }}
                    className="w-full px-4 py-3 text-sm font-semibold text-white bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors text-center"
                  >
                    {link.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

