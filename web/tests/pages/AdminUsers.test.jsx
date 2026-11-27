import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import AdminUsers from '../../src/features/admin/AdminUsers';
import { ToastProvider } from '../../src/context/ToastContext';
import { supabase } from '../../src/lib/supabase';

vi.mock('../../src/lib/supabase', () => ({
  supabase: { auth: { getSession: vi.fn() } },
}));

// Mock auth: admin viewing, not the same id as the user being edited
vi.mock('../../src/context/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'admin-id', email: 'admin@gg.com' }, role: 'Admin' }),
}));

window.fetch = vi.fn();

const USERS = [
  { id: 'u1', email: 'alice@gg.com', fullName: 'Alice', role: 'Tenant' },
  { id: 'u2', email: 'bob@gg.com', fullName: 'Bob', role: 'Landlord' },
];

function mockSession() {
  vi.mocked(supabase.auth.getSession).mockResolvedValue({
    data: { session: { access_token: 'token' } },
  });
}

function renderPage() {
  return render(
    <MemoryRouter>
      <ToastProvider>
        <AdminUsers />
      </ToastProvider>
    </MemoryRouter>,
  );
}

describe('AdminUsers — role update contract (Bug 1 regression)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSession();
  });

  it('loads users and renders string roles in the select', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => JSON.stringify(USERS),
    });

    renderPage();

    await screen.findByDisplayValue('Tenant');
    expect(screen.getByDisplayValue('Landlord')).toBeInTheDocument();
  });

  it('sends the role as a STRING in the PATCH body (not a number)', async () => {
    const user = userEvent.setup();

    vi.mocked(fetch)
      .mockResolvedValueOnce({ ok: true, status: 200, text: async () => JSON.stringify(USERS) })
      .mockResolvedValueOnce({ ok: true, status: 204, text: async () => '' });

    renderPage();
    await screen.findByDisplayValue('Tenant');

    // Change Alice's role to Admin
    const selects = screen.getAllByRole('combobox');
    await user.selectOptions(selects[0], 'Admin');

    // Confirm dialog
    await user.click(await screen.findByRole('button', { name: /change role/i }));

    await waitFor(() => {
      const patchCall = vi
        .mocked(fetch)
        .mock.calls.find((c) => String(c[0]).includes('/role') && c[1]?.method === 'PATCH');
      expect(patchCall).toBeTruthy();
      const body = JSON.parse(patchCall[1].body);
      // Critical: role must be the string 'Admin', never the number 1
      expect(body.role).toBe('Admin');
      expect(typeof body.role).toBe('string');
    });
  });

  it('does not send a PATCH when selecting the same role', async () => {
    const user = userEvent.setup();
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => JSON.stringify(USERS),
    });

    renderPage();
    await screen.findByDisplayValue('Tenant');

    // Re-select the same value
    const selects = screen.getAllByRole('combobox');
    await user.selectOptions(selects[0], 'Tenant');

    const patchCalled = vi
      .mocked(fetch)
      .mock.calls.some((c) => c[1]?.method === 'PATCH');
    expect(patchCalled).toBe(false);
  });
});