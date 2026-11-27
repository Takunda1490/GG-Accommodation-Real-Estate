import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AdminDashboard from '../../src/features/admin/AdminDashboard';
import { supabase } from '../../src/lib/supabase';

vi.mock('../../src/lib/supabase', () => ({
  supabase: { auth: { getSession: vi.fn() } },
}));

window.fetch = vi.fn();

const PROPERTIES = [
  { id: 'p1', title: 'Loft A', status: 'Available', address: { city: 'NYC', state: 'NY' } },
  { id: 'p2', title: 'Loft B', status: 'Rented', address: { city: 'LA', state: 'CA' } },
];
const LEASES = [
  { id: 'l1', tenantName: 'Alice', propertyTitle: 'Loft B', status: 'Active', rentAmount: 1500 },
  { id: 'l2', tenantName: 'Bob', propertyTitle: 'Loft A', status: 'Expired', rentAmount: 1200 },
];
const USERS = [
  { id: 'u1', email: 'a@gg.com', role: 'Tenant' },
  { id: 'u2', email: 'b@gg.com', role: 'Admin' },
  { id: 'u3', email: 'c@gg.com', role: 'Agent' },
];

function mockFetch() {
  // One response per apiFetch call, in the order the dashboard issues them:
  // /api/properties, /api/leases, /api/users, /api/notifications/unread/count
  vi.mocked(fetch)
    .mockResolvedValueOnce({ ok: true, status: 200, text: async () => JSON.stringify(PROPERTIES) })
    .mockResolvedValueOnce({ ok: true, status: 200, text: async () => JSON.stringify(LEASES) })
    .mockResolvedValueOnce({ ok: true, status: 200, text: async () => JSON.stringify(USERS) })
    .mockResolvedValueOnce({ ok: true, status: 200, text: async () => '7' });
}

function statCard(label) {
  // StatCard markup: outer card div > [ inner flex div > h3(label), ... , p(value) ].
  // The <h3> sits in an inner wrapper, so climb two levels to reach the outer card
  // that contains the value <p>.
  const heading = screen.getByRole('heading', { name: label, level: 3 });
  return heading.closest('div').parentElement;
}

describe('AdminDashboard — stat correctness (Bugs 2 & 3)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(supabase.auth.getSession).mockResolvedValue({
      data: { session: { access_token: 'token' } },
    });
  });

  it('shows Total Users as the /api/users count, not the property count', async () => {
    mockFetch();
    render(
      <MemoryRouter>
        <AdminDashboard />
      </MemoryRouter>,
    );

    // Wait for the users fetch to resolve
    await screen.findByText('Total Users');
    const usersCard = statCard('Total Users');
    expect(within(usersCard).getByText('3')).toBeInTheDocument();

    // Sanity: properties card shows 2, proving users is not reusing properties length
    const propsCard = statCard('Total Properties');
    expect(within(propsCard).getByText('2')).toBeInTheDocument();
  });

  it('labels the notification card "Unread Notifications" (not "Pending Approvals")', async () => {
    mockFetch();
    render(
      <MemoryRouter>
        <AdminDashboard />
      </MemoryRouter>,
    );

    await screen.findByText('Unread Notifications');
    expect(screen.queryByText('Pending Approvals')).not.toBeInTheDocument();

    const card = statCard('Unread Notifications');
    expect(within(card).getByText('7')).toBeInTheDocument();
  });

  it('renders Active Leases count from lease statuses', async () => {
    mockFetch();
    render(
      <MemoryRouter>
        <AdminDashboard />
      </MemoryRouter>,
    );

    // Wait for data to settle (users card value appears once fetch resolves)
    await screen.findByText('Total Users');
    const card = statCard('Active Leases');
    expect(within(card).getByText('1')).toBeInTheDocument();
  });
});