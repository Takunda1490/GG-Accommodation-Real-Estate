import { useState, useEffect, useImperativeHandle, useCallback, forwardRef, useRef } from 'react';
import { Link } from 'react-router-dom';

const NotificationDropdown = forwardRef(
  ({ accessToken, baseUrl = '', unreadCount, onClose, onNotificationRead, onAllRead }, ref) => {
    // --- Component state ---
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const dropdownRef = useRef(null);

    // --- Expose ref methods to parent (NotificationBell) ---
    useImperativeHandle(ref, () => ({
      getElement: () => dropdownRef.current,
    }));

    // --- Fetch the full list of unread notifications from the API ---
    const fetchNotifications = useCallback(async () => {
      if (!accessToken) return;
      try {
        setLoading(true);
        const response = await fetch(`${baseUrl}/api/notifications/unread`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (response.ok) {
          const data = await response.json();
          setNotifications(data);
        } else {
          setError('Failed to load notifications');
        }
      } catch {
        setError('Failed to load notifications');
      } finally {
        setLoading(false);
      }
    }, [accessToken, baseUrl]);

    // --- Load notifications when the token changes ---
    useEffect(() => {
      fetchNotifications();
    }, [fetchNotifications]);

    // --- Mark a single notification as read ---
    const handleMarkAsRead = async (notificationId) => {
      try {
        const response = await fetch(`${baseUrl}/api/notifications/${notificationId}/read`, {
          method: 'PATCH',
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (response.ok) {
          setNotifications((prev) =>
            prev.map((n) =>
              n.id === notificationId ? { ...n, isRead: true, readAt: new Date().toISOString() } : n
            )
          );
          onNotificationRead?.();
        }
      } catch (err) {
        console.error('Failed to mark as read:', err);
      }
    };

    // --- Mark all notifications as read ---
    const handleMarkAllAsRead = async () => {
      try {
        const response = await fetch(`${baseUrl}/api/notifications/read-all`, {
          method: 'PATCH',
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (response.ok) {
          setNotifications((prev) =>
            prev.map((n) => ({ ...n, isRead: true, readAt: new Date().toISOString() }))
          );
          onAllRead?.();
        }
      } catch (err) {
        console.error('Failed to mark all as read:', err);
      }
    };

    // --- Format a timestamp into a human-readable relative string ---
    const formatDate = (dateString) => {
      const date = new Date(dateString);
      const now = new Date();
      const diffMs = now - date;
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);

      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      if (diffDays < 7) return `${diffDays}d ago`;
      return date.toLocaleDateString();
    };

    // --- Return an SVG icon matching the notification type ---
    const getNotificationIcon = (type) => {
      switch (type?.toLowerCase()) {
        case 'welcome':
          return (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="w-5 h-5 text-accent"
            >
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          );
        case 'leasecreated':
          return (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="w-5 h-5 text-accent"
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
          );
        case 'paymentreminder':
          return (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="w-5 h-5 text-accent"
            >
              <line x1="12" y1="1" x2="12" y2="23" />
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          );
        case 'expirynotice':
          return (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="w-5 h-5 text-accent"
            >
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          );
        default:
          return (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="w-5 h-5 text-gray-400"
            >
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
          );
      }
    };

    // -------- Loading state UI --------
    if (loading) {
      return (
        <div
          ref={dropdownRef}
          className="absolute top-full right-0 mt-2 w-[360px] max-w-[calc(100vw-24px)] bg-accent-50 border border-gray-200 rounded-2xl shadow-lg z-1000 animate-in fade-in slide-in-from-top-2 duration-150 overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-gray-200 bg-accent-100 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-dark">Notifications</h3>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                className="text-accent text-xs font-medium hover:bg-accent-100 px-2 py-1 rounded"
              >
                Mark all as read
              </button>
            )}
          </div>
          <div className="p-2">
            <div className="h-20 bg-gray-100 rounded flex items-center justify-center animate-pulse text-gray-400">
              Loading...
            </div>
          </div>
        </div>
      );
    }

    // -------- Error state UI --------
    if (error) {
      return (
        <div
          ref={dropdownRef}
          className="absolute top-full right-0 mt-2 w-[360px] max-w-[calc(100vw-24px)] bg-accent-50 border border-gray-200 rounded-2xl shadow-lg z-1000 animate-in fade-in slide-in-from-top-2 duration-150 overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-gray-200 bg-accent-100">
            <h3 className="text-sm font-semibold text-dark">Notifications</h3>
          </div>
          <div className="p-4 text-center text-red-600 text-sm">{error}</div>
        </div>
      );
    }

    // -------- Default state: header + notification list + footer link --------
    return (
      <div
        ref={dropdownRef}
        className="absolute top-full right-0 mt-2 w-[360px] max-w-[calc(100vw-24px)] bg-accent-50 border border-gray-200 rounded-2xl shadow-lg z-1000 animate-in fade-in slide-in-from-top-2 duration-150 overflow-hidden"
      >
        {/* Dropdown header: title + "Mark all as read" button + close button */}
        <div className="px-5 py-4 border-b border-gray-200 bg-accent-100 flex items-center justify-between relative">
          <h3 className="text-sm font-semibold text-dark">Notifications</h3>
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllAsRead}
              className="text-accent text-xs font-medium hover:bg-accent-100 px-2 py-1 rounded"
            >
              Mark all as read
            </button>
          )}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-500 hover:text-accent hover:bg-gray-100 p-1 rounded hover:scale-110 transition-all"
            aria-label="Close notifications"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth="2"
            >
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Scrollable list of notifications */}
        <div className="max-h-[400px] overflow-y-auto p-2">
          {/* Empty state when there are no notifications */}
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-6 text-center">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                className="w-16 h-16 text-gray-400 mb-2 opacity-40"
              >
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
              <p className="text-sm font-medium text-dark">No new notifications</p>
              <p className="text-xs text-gray-500">You're all caught up!</p>
            </div>
          ) : (
            /* Render each notification as a clickable row */
            notifications.map((notification) => (
              <div
                key={notification.id}
                className={`flex gap-2 p-3 rounded-lg cursor-pointer transition-colors duration-150 ${notification.isRead ? 'bg-transparent hover:bg-gray-100' : 'bg-accent-100 hover:bg-accent-200'}`}
                onClick={() => !notification.isRead && handleMarkAsRead(notification.id)}
              >
                {/* Type-specific icon in a colored circle */}
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${notification.isRead ? 'bg-gray-100 text-gray-400' : 'bg-accent/10 text-accent'}`}
                >
                  {getNotificationIcon(notification.type)}
                </div>
                <div className="flex-1 min-w-0">
                  {/* Title + relative timestamp */}
                  <div className="flex justify-between items-start gap-1 mb-1">
                    <h4 className="text-xs font-semibold text-dark leading-tight">
                      {notification.title}
                    </h4>
                    <span className="text-[10px] text-gray-500 whitespace-nowrap">
                      {formatDate(notification.createdAt)}
                    </span>
                  </div>
                  {/* Notification message body */}
                  <p className="text-[12px] text-gray-500 leading-relaxed line-clamp-2">
                    {notification.message}
                  </p>
                </div>
                {/* Unread indicator dot */}
                {!notification.isRead && (
                  <div
                    className="w-2 h-2 rounded-full bg-accent mt-1 flex-shrink-0"
                    aria-label="Unread"
                  />
                )}
              </div>
            ))
          )}
        </div>

        {/* Footer: link to full notifications page */}
        <div className="px-4 py-3 border-t border-gray-200 bg-accent-100 text-center">
          <Link
            to="/notifications"
            onClick={onClose}
            className="block text-accent text-xs font-medium py-1 px-2 rounded hover:bg-accent-200"
          >
            View all notifications
          </Link>
        </div>
      </div>
    );
  }
);

NotificationDropdown.displayName = 'NotificationDropdown';

export default NotificationDropdown;
