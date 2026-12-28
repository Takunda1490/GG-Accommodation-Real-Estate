import { Component } from 'react';

// Top-level error boundary. Catches render-phase errors anywhere in the
// tree below it — shows a recovery screen instead of a white page.
// Does not catch async errors (fetch failures, event handlers) — those
// are handled by the components themselves (toast / inline).
export default class ErrorBoundary extends Component {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught:', error, info?.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-8 text-center bg-white">
          <div className="max-w-md">
            <h1 className="text-2xl font-bold text-dark mb-3">Something went wrong</h1>
            <p className="text-gray-600 mb-6 text-sm">
              {this.state.error?.message ||
                'An unexpected error occurred while rendering this page.'}
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => window.location.reload()}
                className="px-6 py-3 bg-dark text-white rounded-lg font-semibold hover:bg-gray-800"
              >
                Reload page
              </button>
              <button
                onClick={() => {
                  this.setState({ hasError: false, error: null });
                  window.location.href = '/';
                }}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50"
              >
                Go home
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
