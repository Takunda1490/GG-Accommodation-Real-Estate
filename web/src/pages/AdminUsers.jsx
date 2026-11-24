import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { useToast } from '../context/ToastContext';
import PageHeader from '../components/admin/PageHeader';
import DataTable from '../components/admin/DataTable';
import ConfirmDialog from '../components/admin/ConfirmDialog';

// Role strings match the API's Role enum (Agent/Admin/Landlord/Tenant) and
// UserDto.Role, which is a string. The PATCH endpoint parses with
// Enum.TryParse(..., ignoreCase: true) against UpdateUserRoleRequest(string Role).
const ROLES = ['Agent', 'Admin', 'Landlord', 'Tenant'];

export default function AdminUsers() {
  const { user } = useAuth();
  const { success, error: toastError } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pendingRole, setPendingRole] = useState(null); // { id, newRole } awaiting confirm

  useEffect(() => {
    const load = async () => {
      try {
        const data = await apiFetch('/api/users');
        setUsers(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message || 'Failed to load users');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const applyRole = async (id, newRole) => {
    try {
      await apiFetch(`/api/users/${id}/role`, {
        method: 'PATCH',
        body: { role: newRole }, // string role — matches API contract
      });
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, role: newRole } : u)));
      success('User role updated');
    } catch (err) {
      toastError(err.message || 'Failed to update role');
      throw err;
    } finally {
      setPendingRole(null);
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

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto">
        <PageHeader title="Manage Users" />
        <DataTable loading columns={[]} data={[]} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto">
        <PageHeader title="Manage Users" />
        <div className="bg-white rounded-xl shadow border border-gray-200 p-8 text-center text-red-600">
          <p>{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 text-accent underline"
          >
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
      sortValue: (u) => u.fullName || u.email,
      render: (u) => (
        <span className="font-medium text-dark">
          {u.fullName || u.email.split('@')[0]}
        </span>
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
      key: 'actions',
      header: 'Actions',
      render: (u) => {
        const isSelf = u.id === user?.id;
        if (isSelf) return <span className="text-xs text-gray-400">You</span>;
        return (
          <button
            className="px-3 py-1 text-sm border border-red-200 text-red-600 rounded hover:bg-red-50 transition-colors"
            onClick={() => setPendingRole({ id: u.id, newRole: 'Tenant', email: u.email })}
          >
            Reset to Tenant
          </button>
        );
      },
    },
  ];

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader
        title="Manage Users"
        subtitle={`View and update user roles (${users.length} users).`}
      />

      <DataTable
        columns={columns}
        data={users}
        search={{ placeholder: 'Search by name or email', text: (u) => `${u.fullName || ''} ${u.email}` }}
        emptyText="No users found."
      />

      <ConfirmDialog
        open={!!pendingRole}
        title="Change user role"
        message={
          pendingRole
            ? `Change ${pendingRole.email} to ${pendingRole.newRole}?`
            : ''
        }
        confirmLabel="Change Role"
        onCancel={() => setPendingRole(null)}
        onConfirm={() =>
          pendingRole && applyRole(pendingRole.id, pendingRole.newRole)
        }
      />
    </div>
  );
}