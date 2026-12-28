import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4 py-12 text-center">
      <div>
        <p className="text-6xl font-bold text-accent mb-4">404</p>
        <h1 className="text-2xl font-bold text-dark mb-3">Page not found</h1>
        <p className="text-gray-600 mb-8">
          The page you're looking for doesn't exist or has moved.
        </p>
        <div className="flex gap-3 justify-center">
          <Link
            to="/"
            className="px-6 py-3 bg-dark text-white rounded-lg font-semibold hover:bg-gray-800 transition-colors"
          >
            Go home
          </Link>
          <Link
            to="/browse"
            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
          >
            Browse properties
          </Link>
        </div>
      </div>
    </div>
  );
}
