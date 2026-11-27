import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from '../../src/shared/components/ProtectedRoute';
import { AuthProvider, useAuth } from '../../src/context/AuthContext';

const TestPage = () => {
  const { user } = useAuth();
  return <div data-testid="protected-page">Hello {user?.email}</div>;
};

describe('ProtectedRoute', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders children when user is authenticated with required role', () => {
    vi.mock('../../src/context/AuthContext', () => ({
      useAuth: vi.fn(() => ({ user: { email: 'admin@gg.com' }, role: 'Admin', loading: false })),
      AuthProvider: ({ children }) => <>{children}</>,
    }));

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <TestPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByTestId('protected-page')).toBeInTheDocument();
  });

  it('does not render children when user lacks required role', () => {
    vi.mock('../../src/context/AuthContext', () => ({
      useAuth: vi.fn(() => ({ user: { email: 'tenant@gg.com' }, role: 'Tenant', loading: false })),
      AuthProvider: ({ children }) => <>{children}</>,
    }));

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <TestPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.queryByTestId('protected-page')).not.toBeInTheDocument();
  });

  it('shows nothing while loading', () => {
    vi.mock('../../src/context/AuthContext', () => ({
      useAuth: vi.fn(() => ({ user: null, loading: true })),
      AuthProvider: ({ children }) => <>{children}</>,
    }));

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route
            path="/admin"
            element={<ProtectedRoute allowedRoles={['Admin']}><TestPage /></ProtectedRoute>}
          />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.queryByTestId('protected-page')).not.toBeInTheDocument();
  });
});