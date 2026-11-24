import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ToastProvider, useToast } from '../../../src/context/ToastContext';

function Harness() {
  const { success, error } = useToast();
  return (
    <div>
      <button type="button" onClick={() => success('Item saved')} aria-label="trigger success">
        Success
      </button>
      <button type="button" onClick={() => error('Item failed')} aria-label="trigger error">
        Error
      </button>
    </div>
  );
}

function renderWithToast(ui) {
  return render(<ToastProvider>{ui}</ToastProvider>);
}

describe('ToastContext', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('renders no toasts before any trigger', async () => {
    const user = userEvent.setup();
    renderWithToast(<Harness />);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /trigger success/i }));
    expect(screen.getByText('Item saved')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /dismiss notification/i }));
    expect(screen.queryByText('Item saved')).not.toBeInTheDocument();
  });

  it('shows a success toast when success() is called', async () => {
    const user = userEvent.setup();
    renderWithToast(<Harness />);
    await user.click(screen.getByRole('button', { name: /trigger success/i }));
    expect(screen.getByText('Item saved')).toBeInTheDocument();
  });

  it('shows an error toast when error() is called', async () => {
    const user = userEvent.setup();
    renderWithToast(<Harness />);
    await user.click(screen.getByRole('button', { name: /trigger error/i }));
    expect(screen.getByText('Item failed')).toBeInTheDocument();
  });

  it('dismisses a toast when its dismiss button is clicked', async () => {
    const user = userEvent.setup();
    renderWithToast(<Harness />);
    await user.click(screen.getByRole('button', { name: /trigger success/i }));
    expect(screen.getByText('Item saved')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /dismiss notification/i }));
    expect(screen.queryByText('Item saved')).not.toBeInTheDocument();
  });

  it('auto-dismisses a toast after the default timeout', () => {
    vi.useFakeTimers();
    renderWithToast(<Harness />);
    fireEvent.click(screen.getByRole('button', { name: /trigger success/i }));
    expect(screen.getByText('Item saved')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(screen.queryByText('Item saved')).not.toBeInTheDocument();
    vi.useRealTimers();
  });

  it('useToast throws when used outside a ToastProvider', () => {
    function Boom() {
      const { success } = useToast();
      return <button type="button" onClick={() => success('x')}>x</button>;
    }
    expect(() => render(<Boom />)).toThrow(/useToast must be used within ToastProvider/);
  });
});
