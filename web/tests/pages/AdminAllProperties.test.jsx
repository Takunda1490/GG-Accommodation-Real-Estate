import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import AdminAllProperties from '../../src/features/admin/AdminAllProperties';
import { ToastProvider } from '../../src/context/ToastContext';
import { supabase } from '../../src/lib/supabase';

vi.mock('../../src/lib/supabase', () => ({
  supabase: { auth: { getSession: vi.fn() } },
}));

vi.mock('../../src/context/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'admin-id', email: 'admin@gg.com' }, role: 'Admin' }),
}));

window.fetch = vi.fn();

const PROPERTIES = [
  { id: 'p1', title: 'Loft A', propertyType: 'rental', status: 'Available', price: 1500, priceType: 'Rent', address: { city: 'NYC', state: 'NY' } },
  { id: 'p2', title: 'Condo B', propertyType: 'sale', status: 'Sold', price: 300000, priceType: 'Sale', address: { city: 'LA', state: 'CA' } },
];

function mockSession() {
  vi.mocked(supabase.auth.getSession).mockResolvedValue({
    data: { session: { access_token: 'token' } },
  });
}

describe('AdminAllProperties', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSession();
  });

  it('lists properties returned by the API', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => JSON.stringify(PROPERTIES),
    });

    render(
      <MemoryRouter>
        <ToastProvider>
          <AdminAllProperties />
        </ToastProvider>
      </MemoryRouter>,
    );

    expect(await screen.findByText('Loft A')).toBeInTheDocument();
    expect(screen.getByText('Condo B')).toBeInTheDocument();
  });

  it('deletes a property after confirmation', async () => {
    const user = userEvent.setup();
    vi.mocked(fetch)
      .mockResolvedValueOnce({ ok: true, status: 200, text: async () => JSON.stringify(PROPERTIES) })
      .mockResolvedValueOnce({ ok: true, status: 204, text: async () => '' });

    render(
      <MemoryRouter>
        <ToastProvider>
          <AdminAllProperties />
        </ToastProvider>
      </MemoryRouter>,
    );

    await screen.findByText('Loft A');
    // Click the first row Delete button
    await user.click(screen.getAllByRole('button', { name: 'Delete' })[0]);
    // Confirm inside the dialog (scoped to avoid matching the row buttons too)
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Delete' }));

    await screen.findByText('Property deleted');
    expect(screen.queryByText('Loft A')).not.toBeInTheDocument();
  });
});