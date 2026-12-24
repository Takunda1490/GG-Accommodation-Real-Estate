// --- Status badge with text + color (never color-only, for a11y) ---
const TONES = {
  green: 'bg-green-100 text-green-800',
  blue: 'bg-blue-100 text-blue-800',
  gray: 'bg-gray-100 text-gray-800',
  accent: 'bg-accent-light text-yellow-800',
  red: 'bg-red-100 text-red-800',
};

// Map known domain statuses to tones. Unknown statuses fall back to gray.
const STATUS_TONE = {
  Available: 'green',
  Active: 'green',
  Paid: 'green',
  Rented: 'blue',
  Sold: 'gray',
  Expired: 'gray',
  Pending: 'accent',
  Overdue: 'red',
  Failed: 'red',
  Refunded: 'gray',
  Terminated: 'red',
};

export default function StatusBadge({ status, tone }) {
  const resolvedTone = tone || STATUS_TONE[status] || 'gray';
  return (
    <span
      className={`px-2 py-1 text-xs font-medium rounded-full ${
        TONES[resolvedTone] || TONES.gray
      }`}
    >
      {status}
    </span>
  );
}
