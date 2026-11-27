import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Register from '../../src/features/auth/Register';
import { vi } from 'vitest';

// --- Mock supabase client ---
vi.mock('../../src/lib/supabase', () => ({
  supabase: {
    auth: {
      signUp: vi.fn(),
    },
  },
}));

import { supabase } from '../../src/lib/supabase';

describe('Register Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders role selection dropdown with Tenant, Landlord, Agent options', () => {
    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );

    const roleSelect = screen.getByRole('combobox');
    expect(roleSelect).toBeInTheDocument();

    // Check all three role options exist
    expect(screen.getByText(/Tenant/)).toBeInTheDocument();
    expect(screen.getByText(/Landlord/)).toBeInTheDocument();
    expect(screen.getByText(/Agent/)).toBeInTheDocument();
  });

  it('defaults to Tenant role', () => {
    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );

    const roleSelect = screen.getByRole('combobox');
    expect(roleSelect.value).toBe('Tenant');
  });

  it('allows changing role selection', () => {
    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );

    const roleSelect = screen.getByRole('combobox');
    fireEvent.change(roleSelect, { target: { value: 'Agent' } });
    expect(roleSelect.value).toBe('Agent');

    fireEvent.change(roleSelect, { target: { value: 'Landlord' } });
    expect(roleSelect.value).toBe('Landlord');
  });

  it('passes selected role to supabase signUp', async () => {
    supabase.auth.signUp.mockResolvedValue({ error: null });

    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );

    // Fill form
    fireEvent.change(screen.getByPlaceholderText('Full Name'), { target: { value: 'John Doe' } });
    fireEvent.change(screen.getByPlaceholderText('Email'), { target: { value: 'john@example.com' } });
    fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: 'password123' } });

    // Select Agent role
    const roleSelect = screen.getByRole('combobox');
    fireEvent.change(roleSelect, { target: { value: 'Agent' } });

    // Submit
    fireEvent.click(screen.getByText('Create Account'));

    await waitFor(() => {
      expect(supabase.auth.signUp).toHaveBeenCalledWith({
        email: 'john@example.com',
        password: 'password123',
        options: {
          data: {
            full_name: 'John Doe',
            role: 'Agent',
          },
        },
      });
    });
  });

  it('shows success message after successful registration', async () => {
    supabase.auth.signUp.mockResolvedValue({ error: null });

    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByPlaceholderText('Full Name'), { target: { value: 'Jane Doe' } });
    fireEvent.change(screen.getByPlaceholderText('Email'), { target: { value: 'jane@example.com' } });
    fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: 'password123' } });
    fireEvent.click(screen.getByText('Create Account'));

    await waitFor(() => {
      expect(screen.getByText(/Registration successful/)).toBeInTheDocument();
    });
  });

  it('shows error message on registration failure', async () => {
    supabase.auth.signUp.mockResolvedValue({ error: { message: 'Email already in use' } });

    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByPlaceholderText('Full Name'), { target: { value: 'Jane Doe' } });
    fireEvent.change(screen.getByPlaceholderText('Email'), { target: { value: 'jane@example.com' } });
    fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: 'password123' } });
    fireEvent.click(screen.getByText('Create Account'));

    await waitFor(() => {
      expect(screen.getByText('Email already in use')).toBeInTheDocument();
    });
  });
});