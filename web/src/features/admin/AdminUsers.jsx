import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../features/auth/AuthContext';
import { apiFetch, qs } from '../../shared/lib/api';
import { useToast } from '../../shared/context/ToastContext';
import PageHeader from './PageHeader';
import DataTable from './DataTable';
import ConfirmDialog from './ConfirmDialog';
import Modal from './Modal';

// Role strings match the API's Role enum (Agent/Admin/Landlord/Tenant) and
// UserDto.Role, which is a string.
const ROLES = ['Agent', 'Admin', 'Landlord', 'Tenant'];
const PAGE_SIZE = 20;
const SEARCH_DEBOUNCE_MS = 300;

export default function AdminUsers() {
  const { user } = useAuth();
  const { success, error: toastError } = useToast();

  // List state
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Action state
  const [pendingRole, setPendingRole] = useState(null); // { id, newRole, email }
  const [pendingDelete, setPendingDelete] = useState(null); // { id, email }
  const [editTarget, setEditTarget] = useState(null); // user object
  const [editForm, setEditForm] = useState({ fullName: '', phone: '' });
  const [saving, setSaving] = useState(false);
  const [notifTarget, setNotifTarget] = useState(null); // user to notify
  const [notifForm, setNotifForm] = useState({ title: '', message: '' });
  const [sendingNotif, setSendingNotif] = useState(false);

  // Debounce search input so we don't fire a fetch per keystroke
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [search]);

  const fetchUsers = useCallback(
    async ({ signal } = {}) => {
      setLoading(true);
      setError(null);
      try {
        const q = qs({
          page,
          pageSize: PAGE_SIZE,
          search: debouncedSearch,
          role: roleFilter,
        });
        const data = await apiFetch(`/api/users/paged${q}`, { signal });
        const items = data?.items ?? [];
        const totalCount = data?.totalCount ?? 0;

        // Page emptied (e.g. after deleting the last row on this page) —
        // step back one page instead of showing an empty table on page N.
        if (items.length === 0 && page > 1) {
          setPage(page - 1);
          return;
        }
        setUsers(items);
        setTotal(totalCount);
      } catch (err) {
        if (err.name === 'AbortError') return;
        const message = err.message || 'Failed to load users';
        setError(message);
        toastError(message);
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [page, debouncedSearch, roleFilter, toastError]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchUsers({ signal: controller.signal });
    return () => controller.abort();
  }, [fetchUsers]);

  // --- Action handlers ---

  const applyRole = async (id, newRole) => {
    setPendingRole(null);
    try {
      await apiFetch(`/api/users/${id}/role`, {
        method: 'PATCH',
        body: { role: newRole },
      });
      success('User role updated');
      await fetchUsers();
    } catch (err) {
      toastError(err.message || 'Failed to update role');
    }
  };

  const handleRoleChange = (u, newRole) => {
    if (newRole === u.role) return;
    if (u.id === user?.id) {
      toastError('You cannot change your own role');
      return;
    }
    setPendingRole({ id: u.id, newRole, email: u.email });
  };

  const toggleActive = async (u) => {
    const next = !u.isActive;
    try {
      await apiFetch(`/api/users/${u.id}/status`, {
        method: 'PATCH',
        body: { active: next },
      });
      success(next ? 'User activated' : 'User deactivated');
      setUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, isActive: next } : x)));
    } catch (err) {
      toastError(err.message || 'Failed to update status');
    }
  };

  const openEdit = (u) => {
    setEditTarget(u);
    setEditForm({ fullName: u.fullName || '', phone: u.phone || '' });
  };

  const saveEdit = async () => {
    if (!editTarget) return;
    if (!editForm.fullName.trim()) {
      toastError('Name is required');
      return;
    }
    setSaving(true);
    try {
      await apiFetch(`/api/users/${editTarget.id}`, {
        method: 'PATCH',
        body: {
          fullName: editForm.fullName.trim(),
          phone: editForm.phone?.trim() || null,
        },
      });
      success('User updated');
      setEditTarget(null);
      await fetchUsers();
    } catch (err) {
      toastError(err.message || 'Failed to update user');
    } finally {
      setSaving(false);
    }
  };

  const applyDelete = async (id) => {
    setPendingDelete(null);
    try {
      await apiFetch(`/api/users/${id}`, { method: 'DELETE' });
      success('User deleted');
      await fetchUsers();
    } catch (err) {
      toastError(err.message || 'Failed to delete user');
    }
  };

  const openNotif = (u) => {
    setNotifTarget(u);
    setNotifForm({ title: '', message: '' });
  };

  const sendNotification = async () => {
    if (!notifTarget) return;
    if (!notifForm.title.trim() || !notifForm.message.trim()) {
      toastError('Title and message are required');
      return;
    }
    setSendingNotif(true);
    try {
      await apiFetch('/api/notifications/send', {
        method: 'POST',
        body: {
          userId: notifTarget.id,
          title: notifForm.title.trim(),
          message: notifForm.message.trim(),
          type: 'General',
        },
      });
      success(`Notification sent to ${notifTarget.email}`);
      setNotifTarget(null);
    } catch (err) {
      toastError(err.message || 'Failed to send notification');
    } finally {
      setSendingNotif(false);
    }
  };

  // --- Render ---

  if (error && users.length === 0) {
    return (
      <div className="max-w-7xl mx-auto">
        <PageHeader title="Manage Users" />
        <div className="bg-white rounded-xl shadow border border-gray-200 p-8 text-center text-red-600">
          <p>{error}</p>
          <button onClick={() => fetchUsers()} className="mt-4 text-accent underline">
            Retry
          </button>
        </div>
      </div>
    );
  }

  const columns = [
    {
      key: 'fullName',
      header: 'Name',
      sortable: true,
      render: (u) => (
        <span className="font-medium text-dark">{u.fullName || u.email.split('@')[0]}</span>
      ),
    },
    {
      key: 'email',
      header: 'Email',
      sortable: true,
      render: (u) => <span className="text-gray-600">{u.email}</span>,
    },
    {
      key: 'role',
      header: 'Role',
      sortable: true,
      render: (u) => {
        const isSelf = u.id === user?.id;
        return (
          <select
            value={u.role}
            disabled={isSelf}
            onChange={(e) => handleRoleChange(u, e.target.value)}
            aria-label={`Role for ${u.email}`}
            className={`px-2 py-1 text-xs bg-gray-100 border border-gray-300 rounded focus:ring-2 focus:ring-accent outline-none ${
              isSelf ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        );
      },
    },
    {
      key: 'isActive',
      header: 'Status',
      sortable: true,
      render: (u) => (
        <span
          className={`px-2 py-1 text-xs font-medium rounded-full ${
            u.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
          }`}
        >
          {u.isActive ? 'Active' : 'Disabled'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (u) => {
        const isSelf = u.id === user?.id;
        return (
          <div className="flex gap-2 flex-wrap">
            <button
              className="px-3 py-1 text-sm border border-accent text-dark rounded hover:bg-accent/10"
              onClick={() => openNotif(u)}
            >
              🔔 Notify
            </button>
            <button
              className="px-3 py-1 text-sm border border-gray-300 text-gray-700 rounded hover:bg-gray-50"
              onClick={() => openEdit(u)}
            >
              Edit
            </button>
            {isSelf ? (
              <span className="text-xs text-gray-400 self-center">(you)</span>
            ) : (
              <>
                <button
                  className={`px-3 py-1 text-sm border rounded ${
                    u.isActive
                      ? 'border-yellow-300 text-yellow-800 hover:bg-yellow-50'
                      : 'border-green-300 text-green-800 hover:bg-green-50'
                  }`}
                  onClick={() => toggleActive(u)}
                >
                  {u.isActive ? 'Disable' : 'Enable'}
                </button>
                <button
                  className="px-3 py-1 text-sm border border-red-200 text-red-600 rounded hover:bg-red-50"
                  onClick={() => setPendingDelete(u)}
                >
                  Delete
                </button>
              </>
            )}
          </div>
        );
      },
    },
  ];

  const filterNode = (
    <select
      value={roleFilter}
      onChange={(e) => {
        setRoleFilter(e.target.value);
        setPage(1);
      }}
      aria-label="Filter by role"
      className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-accent"
    >
      <option value="">All Roles</option>
      {ROLES.map((r) => (
        <option key={r} value={r}>
          {r}
        </option>
      ))}
    </select>
  );

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader title="Manage Users" subtitle={`${total} ${total === 1 ? 'user' : 'users'}.`} />

      <DataTable
        serverSide
        columns={columns}
        data={users}
        loading={loading}
        total={total}
        page={page}
        pageSize={PAGE_SIZE}
        query={search}
        onQueryChange={({ query, page: nextPage }) => {
          setSearch(query);
          setPage(nextPage);
        }}
        search={{ placeholder: 'Search by name or email' }}
        filter={filterNode}
        emptyText="No users found."
      />

      {/* Role change confirmation */}
      <ConfirmDialog
        open={!!pendingRole}
        title="Change user role"
        message={pendingRole ? `Change ${pendingRole.email} to ${pendingRole.newRole}?` : ''}
        confirmLabel="Change Role"
        onCancel={() => setPendingRole(null)}
        onConfirm={() => pendingRole && applyRole(pendingRole.id, pendingRole.newRole)}
      />

      {/* Delete confirmation */}
      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete user"
        danger
        message={pendingDelete ? `Delete ${pendingDelete.email}? This cannot be undone.` : ''}
        confirmLabel="Delete"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => pendingDelete && applyDelete(pendingDelete.id)}
      />

      {/* Edit user modal */}
      <Modal
        open={!!editTarget}
        title="Edit user"
        onClose={() => !saving && setEditTarget(null)}
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditTarget(null)}
              disabled={saving}
              className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={saveEdit}
              disabled={saving || !editForm.fullName.trim()}
              className="px-4 py-2 bg-accent text-black font-medium rounded-lg hover:bg-accent-dark disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
          </>
        }
      >
        {editTarget && (
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                value={editTarget.email}
                disabled
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50 text-gray-500"
              />
              <p className="text-xs text-gray-400 mt-1">
                Email is your Supabase login — change it there.
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full name</label>
              <input
                value={editForm.fullName}
                onChange={(e) => setEditForm((f) => ({ ...f, fullName: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input
                value={editForm.phone}
                onChange={(e) => setEditForm((f) => ({ ...f, phone: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
          </div>
        )}
      </Modal>

      {/* Send notification modal */}
      <Modal
        open={!!notifTarget}
        title={notifTarget ? `Send notification to ${notifTarget.email}` : 'Send notification'}
        onClose={() => !sendingNotif && setNotifTarget(null)}
        footer={
          <>
            <button
              type="button"
              onClick={() => setNotifTarget(null)}
              disabled={sendingNotif}
              className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={sendNotification}
              disabled={sendingNotif || !notifForm.title.trim() || !notifForm.message.trim()}
              className="px-4 py-2 bg-accent text-black font-medium rounded-lg hover:bg-accent-dark disabled:opacity-50"
            >
              {sendingNotif ? 'Sending...' : 'Send'}
            </button>
          </>
        }
      >
        {notifTarget && (
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
              <input
                value={notifForm.title}
                onChange={(e) => setNotifForm((f) => ({ ...f, title: e.target.value }))}
                maxLength={200}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
              <textarea
                value={notifForm.message}
                onChange={(e) => setNotifForm((f) => ({ ...f, message: e.target.value }))}
                rows={4}
                maxLength={2000}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
