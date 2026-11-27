import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import AdminAllLeases from '../../src/features/admin/AdminAllLeases';
import { ToastProvider } from '../../src/context/ToastContext';
import { supabase } from '../../src/lib/supabase';

vi.mock('../../src/lib/supabase', () => ({
  supabase: { auth: { getSession: vi.fn() } },
}));

vi.mock('../../src/context/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'admin-id', email: 'admin@gg.com' }, role: 'Admin' }),
}));

window.fetch = vi.fn();

const LEASES = [
  { id: 'l1', tenantName: 'Alice', propertyTitle: 'Loft A', status: 'Active', rentAmount: 1500 },
  { id: 'l2', tenantName: 'Bob', propertyTitle: 'Condo B', status: 'Expired', rentAmount: 1200 },
];

function mockSession() {
  vi.mocked(supabase.auth.getSession).mockResolvedValue({
    data: { session: { access_token: 'token' } },
  });
}

describe('AdminAllLeases', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSession();
  });

  it('lists leases returned by the API', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => JSON.stringify(LEASES),
    });

    render(
      <MemoryRouter>
        <ToastProvider>
          <AdminAllLeases />
        </ToastProvider>
      </MemoryRouter>,
    );

    expect(await screen.findByText('Alice')).toBeInTheDocument();
    expect(screen.getByText('Bob')).toBeInTheDocument();
  });

  it('deletes a lease after confirmation', async () => {
    const user = userEvent.setup();
    vi.mocked(fetch)
      .mockResolvedValueOnce({ ok: true, status: 200, text: async () => JSON.stringify(LEASES) })
      .mockResolvedValueOnce({ ok: true, status: 204, text: async () => '' });

    render(
      <MemoryRouter>
        <ToastProvider>
          <AdminAllLeases />
        </ToastProvider>
      </MemoryRouter>,
    );

    await screen.findByText('Alice');
    await user.click(screen.getAllByRole('button', { name: 'Delete' })[0]);
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Delete' }));

    await screen.findByText('Lease deleted');
    expect(screen.queryByText('Alice')).not.toBeInTheDocument();
  });
});