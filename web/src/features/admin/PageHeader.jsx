import { Link } from 'react-router-dom';

// --- Shared page header for admin pages ---
// Props:
//   title     - required heading
//   subtitle  - optional text under the heading
//   backTo    - optional route for a "Back" link on the right
//   actions   - optional ReactNode(s) rendered right-aligned (e.g. buttons)
export default function PageHeader({ title, subtitle, backTo, actions }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
      <div>
        <h1 className="text-2xl font-bold text-dark">{title}</h1>
        {subtitle && <p className="text-gray-500 mt-1 text-sm">{subtitle}</p>}
      </div>
      {(backTo || actions) && (
        <div className="flex items-center gap-3">
          {actions}
          {backTo && (
            <Link
              to={backTo}
              className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
            >
              Back
            </Link>
          )}
        </div>
      )}
    </div>
  );
}