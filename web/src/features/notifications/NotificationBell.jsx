import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../../features/auth/AuthContext';
import NotificationDropdown from './NotificationDropdown';

const NotificationBell = () => {
  // --- Auth & state ---
  const { user, session } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const bellRef = useRef(null);

  const accessToken = session?.access_token;
  const baseUrl = import.meta.env.VITE_API_BASE_URL || '';

  // --- Fetch unread notification count from the API ---
  const fetchUnreadCount = useCallback(async () => {
    if (!accessToken) return;
    try {
      const response = await fetch(`${baseUrl}/api/notifications/unread/count`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (response.ok) {
        const count = await response.json();
        setUnreadCount(count);
      }
    } catch (error) {
      console.error('Failed to fetch unread count:', error);
    }
  }, [accessToken, baseUrl]);

  // --- Poll for new notifications every 60 seconds, but only while the
  // tab is visible. Also refresh immediately when the tab becomes visible
  // again — closes the gap for anything missed while the user was in
  // another tab.
  useEffect(() => {
    fetchUnreadCount();

    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchUnreadCount();
      }
    }, 60000);

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        fetchUnreadCount();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [fetchUnreadCount]);

  // --- Close dropdown when clicking outside the bell or dropdown ---
  const handleClickOutside = (event) => {
    const dropdownEl = dropdownRef.current?.getElement?.();
    if (
      dropdownEl &&
      !dropdownEl.contains(event.target) &&
      bellRef.current &&
      !bellRef.current.contains(event.target)
    ) {
      setIsDropdownOpen(false);
    }
  };

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // --- Decrement unread count when a notification is marked read ---
  const handleNotificationRead = () => {
    setUnreadCount((prev) => Math.max(0, prev - 1));
  };

  // --- Reset unread count to zero ---
  const handleAllRead = () => {
    setUnreadCount(0);
  };

  // --- Hide bell entirely if no signed-in user ---
  if (!user) return null;

  return (
    <div ref={bellRef}>
      {/* Bell button: opens/closes the notification dropdown */}
      <button
        className="relative w-10 h-10 rounded-full bg-transparent border-none text-accent hover:text-white hover:bg-gray-800 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 flex items-center justify-center"
        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
        aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
        aria-expanded={isDropdownOpen}
        aria-haspopup="true"
      >
        {/* Bell SVG icon */}
        <svg
          className="w-5 h-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>

        {/* Unread count badge (red dot with number) */}
        {unreadCount > 0 && (
          <span
            className="absolute top-1 right-1 min-w-[18px] h-[18px] rounded-full bg-red-500 text-white text-[11px] font-bold flex items-center justify-center px-2 shadow-md animate-pulse"
            aria-label={`${unreadCount} unread notifications`}
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Notification dropdown (shown only when open) */}
      {isDropdownOpen && (
        <NotificationDropdown
          ref={dropdownRef}
          accessToken={accessToken}
          baseUrl={baseUrl}
          unreadCount={unreadCount}
          onClose={() => setIsDropdownOpen(false)}
          onNotificationRead={handleNotificationRead}
          onAllRead={handleAllRead}
        />
      )}
    </div>
  );
};;

export default NotificationBell;
