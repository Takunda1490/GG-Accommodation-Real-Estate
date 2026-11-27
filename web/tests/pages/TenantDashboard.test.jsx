import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import TenantDashboard from '../../src/features/tenant/TenantDashboard';
import { supabase } from '../../src/lib/supabase';

vi.mock('../../src/lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: vi.fn(),
    },
  },
}));

global.fetch = vi.fn();

describe('TenantDashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders "No active lease found" when API returns 404', async () => {
    // Arrange: mock a logged-in session
    vi.mocked(supabase.auth.getSession).mockResolvedValue({
      data: { session: { access_token: 'fake-token' } },
    });

    // Arrange: mock lease API returns 404, payments returns 200 []
    vi.mocked(fetch)
      .mockResolvedValueOnce({ ok: false, status: 404 }) // leases/my/active
      .mockResolvedValueOnce({ ok: true, status: 200, json: async () => [] }); // payments/my

    // Act
    render(<TenantDashboard />);

    // Assert
    await screen.findByText('No active lease found.');
  });

  it('renders lease details when API returns 200', async () => {
    // Arrange
    vi.mocked(supabase.auth.getSession).mockResolvedValue({
      data: { session: { access_token: 'fake-token' } },
    });

    const lease = {
      id: '1',
      propertyTitle: 'Modern 2BR Apartment',
      propertyAddress: '123 Main St',
      monthlyRent: 2400,
      startDate: '2026-12-01',
      endDate: '2027-11-30',
      landlordName: 'Bob Landlord',
      landlordEmail: 'bob@example.com',
      status: 'Active',
    };

    vi.mocked(fetch)
      .mockResolvedValueOnce({ ok: true, status: 200, json: async () => lease })
      .mockResolvedValueOnce({ ok: true, status: 200, json: async () => [] });

    // Act
    render(<TenantDashboard />);

    // Assert
    await screen.findByText('Modern 2BR Apartment');
    expect(screen.getByText('$2,400/mo')).toBeInTheDocument();
  });
});