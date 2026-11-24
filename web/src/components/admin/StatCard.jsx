import { Link } from 'react-router-dom';

// --- Single stat card for admin dashboards ---
// Props:
//   label     - small caption above the value
//   value     - main figure (number/string)
//   icon      - optional ReactNode shown top-right
//   accent    - render value in the brand accent color
//   hint      - optional small context line under the value
//   to        - optional link target; whole card becomes clickable
export default function StatCard({ label, value, icon, accent, hint, to }) {
  const inner = (
    <>
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-sm font-medium text-gray-500">{label}</h3>
        {icon && <span className="text-accent text-xl leading-none">{icon}</span>}
      </div>
      <p
        className={`text-3xl font-bold mt-3 ${
          accent ? 'text-accent' : 'text-dark'
        }`}
      >
        {value}
      </p>
      {hint && <p className="text-xs text-gray-400 mt-1">{hint}</p>}
    </>
  );

  const base =
    'block bg-white p-5 rounded-xl shadow border border-gray-200 transition-colors';

  if (to) {
    return (
      <Link to={to} className={`${base} hover:border-accent`}>
        {inner}
      </Link>
    );
  }
  return <div className={base}>{inner}</div>;
}