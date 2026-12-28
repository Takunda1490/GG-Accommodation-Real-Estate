import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../features/auth/AuthContext';
import { useNavigate } from 'react-router-dom';

const NotificationCenter = () => {
  // --- Auth & navigation ---
  const { user, session } = useAuth();
  const navigate = useNavigate();

  const accessToken = session?.access_token;
  const baseUrl = import.meta.env.VITE_API_BASE_URL || '';

  // --- Component state ---
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filter, setFilter] = useState('all'); // 'all' | 'unread' | 'read'

  // --- Fetch a page of notifications from the API ---
  // Uses the paged envelope endpoint — response is { items, totalCount,
  // page, pageSize }. hasMore = (loaded so far) < totalCount — accurate
  // instead of the old `data.length === 20` heuristic (which showed a
  // pointless "Load more" when a page happened to have exactly 20 items
  // and was the last page).
  const fetchNotifications = useCallback(
    async (pageNum = 1, append = false) => {
      if (!accessToken) return;
      try {
        setLoading(true);
        const response = await fetch(
          `${baseUrl}/api/notifications/paged?page=${pageNum}&pageSize=20`,
          {
            headers: { Authorization: `Bearer ${accessToken}` },
          }
        );
        if (response.ok) {
          const envelope = await response.json();
          const items = envelope?.items ?? [];
          const totalCount = envelope?.totalCount ?? 0;
          if (append) {
            setNotifications((prev) => [...prev, ...items]);
          } else {
            setNotifications(items);
          }
          // Number of notifications fetched so far after this call:
          // for append we're at pageNum * 20 (the current requested page);
          // for a fresh fetch we're at 20 (first page).
          const loaded = (append ? pageNum : 1) * 20;
          setHasMore(loaded < totalCount);
        } else {
          setError('Failed to load notifications');
        }
      } catch (err) {
        setError('Failed to load notifications');
      } finally {
        setLoading(false);
      }
    },
    [accessToken, baseUrl]
  );

  // --- Fetch the unread notification count ---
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
    } catch (err) {
      console.error('Failed to fetch unread count:', err);
    }
  }, [accessToken, baseUrl]);

  // --- Load initial data on mount ---
  useEffect(() => {
    fetchNotifications(1, false);
    fetchUnreadCount();
  }, [fetchNotifications, fetchUnreadCount]);

  // --- Load the next page of notifications ---
  const loadMore = () => {
    if (!loading && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchNotifications(nextPage, true);
    }
  };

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
        setUnreadCount((prev) => Math.max(0, prev - 1));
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
        const count = await response.json();
        setNotifications((prev) =>
          prev.map((n) => ({ ...n, isRead: true, readAt: new Date().toISOString() }))
        );
        setUnreadCount(0);
      }
    } catch (err) {
      console.error('Failed to mark all as read:', err);
    }
  };

  // --- Filter notifications by read/unread status ---
  const filteredNotifications = notifications.filter((n) => {
    if (filter === 'unread') return !n.isRead;
    if (filter === 'read') return n.isRead;
    return true;
  });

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
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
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

  // --- Handle clicking a notification (mark read + navigate to related entity) ---
  const handleNotificationClick = (notification) => {
    if (!notification.isRead) {
      handleMarkAsRead(notification.id);
    }
    if (notification.relatedEntityId && notification.relatedEntityType) {
      switch (notification.relatedEntityType?.toLowerCase()) {
        case 'property':
          navigate(`/properties/${notification.relatedEntityId}`);
          break;
        case 'lease':
          navigate(`/leases/${notification.relatedEntityId}`);
          break;
        default:
          break;
      }
    }
  };

  // --- Redirect unauthenticated users to login ---
  if (!user) {
    return (
      <div className="p-10 flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="w-20 h-20 rounded-full bg-accent-100 flex items-center justify-center mb-4">
          <svg
            className="w-8 h-8 text-accent"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
        </div>
        <p className="text-dark">Please log in to view notifications</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Page header: title + "Mark all as read" button */}
      <div className="flex justify-between items-start mb-8">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 text-gray-500 hover:text-dark hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="Go back"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth="2"
            >
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <h1 className="text-2xl font-bold text-dark">Notifications</h1>
            <p className="text-gray-500">Stay updated with your account activity</p>
          </div>
        </div>
        <div className="flex gap-2">
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllAsRead}
              className="flex items-center gap-2 px-4 py-2 bg-accent text-dark text-sm font-medium rounded-lg hover:bg-accent-600 transition-colors"
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
              Mark all as read ({unreadCount})
            </button>
          )}
        </div>
      </div>

      {/* Filter tabs: All / Unread / Read */}
      <div className="flex gap-2 mb-6 border-b border-gray-200 pb-4">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filter === 'all' ? 'bg-accent text-dark' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          All
        </button>
        <button
          onClick={() => setFilter('unread')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors relative ${
            filter === 'unread' ? 'bg-accent text-dark' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          Unread
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 min-w-[18px] h-[18px] rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center px-1">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>
        <button
          onClick={() => setFilter('read')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filter === 'read' ? 'bg-accent text-dark' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          Read
        </button>
      </div>

      {/* Error alert banner */}
      {error && (
        <div className="flex justify-between items-center p-4 mb-6 bg-red-50 border border-red-100 rounded-lg text-red-600 text-sm">
          <span>{error}</span>
          <button
            onClick={() => fetchNotifications(1, false)}
            className="ml-4 text-red-700 font-medium hover:underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Notification list: loading / empty / items */}
      <div className="space-y-3">
        {loading && filteredNotifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 bg-gray-50 rounded-2xl border border-gray-200">
            <div className="w-12 h-12 border-4 border-gray-200 border-t-accent rounded-full animate-spin mb-3" />
            <p className="text-gray-500">Loading notifications...</p>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 bg-gray-50 rounded-2xl border border-gray-200 text-center">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="w-16 h-16 text-gray-400 mb-4 opacity-40"
            >
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            <h3 className="text-lg font-semibold text-dark">
              {filter === 'unread' ? 'No unread notifications' : 'No notifications yet'}
            </h3>
            <p className="text-gray-500">
              {filter === 'unread'
                ? "You're all caught up!"
                : 'Notifications will appear here when you have activity on your account.'}
            </p>
          </div>
        ) : (
          filteredNotifications.map((notification) => (
            <article
              key={notification.id}
              className={`flex gap-3 p-4 rounded-xl cursor-pointer transition-colors ${notification.isRead ? 'bg-white hover:bg-gray-50 border border-gray-100' : 'bg-accent-50 border border-accent-100'}`}
              onClick={() => handleNotificationClick(notification)}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') handleNotificationClick(notification);
              }}
            >
              <div
                className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${notification.isRead ? 'bg-gray-100 text-gray-400' : 'bg-accent/10 text-accent'}`}
              >
                {getNotificationIcon(notification.type)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start gap-2 mb-1">
                  <h3 className="text-sm font-semibold text-dark leading-tight">
                    {notification.title}
                  </h3>
                  <time
                    className="text-[11px] text-gray-500 whitespace-nowrap"
                    dateTime={notification.createdAt}
                  >
                    {formatDate(notification.createdAt)}
                  </time>
                </div>
                <p className="text-[13px] text-gray-500 leading-relaxed line-clamp-2">
                  {notification.message}
                </p>
                {notification.relatedEntityType && (
                  <span className="inline-block mt-2 px-2 py-0.5 rounded text-[10px] font-medium text-accent bg-accent-100 capitalize">
                    {notification.relatedEntityType}
                  </span>
                )}
              </div>
              {!notification.isRead && (
                <div
                  className="w-2 h-2 rounded-full bg-accent mt-1 flex-shrink-0"
                  aria-label="Unread"
                />
              )}
            </article>
          ))
        )}
      </div>

      {/* "Load more" button (shown when more pages exist) */}
      {hasMore && !loading && (
        <div className="flex justify-center mt-8">
          <button
            onClick={loadMore}
            disabled={loading}
            className="px-6 py-2 bg-white border border-gray-200 text-gray-700 font-medium rounded-lg hover:bg-gray-50 hover:border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Load more
          </button>
        </div>
      )}
    </div>
  );
};;

export default NotificationCenter;
