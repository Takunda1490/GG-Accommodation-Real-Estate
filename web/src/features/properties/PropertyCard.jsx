import { Link } from 'react-router-dom';

export default function PropertyCard({
  to,
  image,
  title,
  price,
  priceSuffix,
  subtitle,
  description,
  stats = [],
  badge,
  ctaText = 'View Details',
  variant = 'card',
  imageHeightClass = 'h-48',
  className = '',
  redacted = false,
}) {
  const formattedPrice =
    typeof price === 'number' ? price.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 }) : price;

  if (variant === 'browse') {
    return (
      <div className={`flex flex-col items-center ${className}`.trim()}>
        <div className="w-full h-48 bg-gray-100 rounded-lg overflow-hidden mb-4 relative">
          <img src={image} alt={title} className="w-full h-full object-cover" />
          {redacted ? (
            <span className="absolute inset-0 bg-dark/60 flex items-center justify-center">
              <span className="px-3 py-1 bg-accent text-dark text-xs font-semibold rounded-full uppercase tracking-wide">
                🔒 Upgrade to see full details
              </span>
            </span>
          ) : null}
        </div>
        <div className="text-center w-full">
          <h3 className="text-2xl font-bold text-price mb-2">
            <span className="text-accent">$</span>
            {formattedPrice ?? '0.00'}
            {priceSuffix ? <span className="text-base font-medium text-muted ml-1">{priceSuffix}</span> : null}
          </h3>
          <h3 className="text-2xl font-bold text-dark">{title}</h3>
          {subtitle ? <p className="text-muted text-sm">{subtitle}</p> : null}
          {stats.length > 0 ? (
            <div className="flex justify-center gap-2 text-muted text-sm mb-4 flex-wrap">
              {stats.map((stat, i) => (
                <span key={i}>{stat}</span>
              ))}
            </div>
          ) : null}
          {redacted ? (
            <span className="block w-full px-6 py-3 bg-gray-200 text-dark font-semibold rounded-xl text-center cursor-not-allowed">
              🔒 Unlock to view
            </span>
          ) : (
            <Link
              to={to}
              className="block w-full px-6 py-3 bg-dark text-white font-semibold rounded-xl text-center hover:bg-gray-800 transition-colors"
            >
              {ctaText}
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-2xl overflow-hidden border border-gray-200 hover:shadow-xl transition-shadow duration-300 ${className}`.trim()}>
      <div className={`${imageHeightClass} overflow-hidden relative`}>
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
        />
        {redacted ? (
          <span className="absolute inset-0 bg-dark/60 flex items-center justify-center">
            <span className="px-3 py-1 bg-accent text-dark text-xs font-semibold rounded-full uppercase tracking-wide">
              🔒 Upgrade to see full details
            </span>
          </span>
        ) : null}
        {badge ? (
          <span className="absolute top-4 left-4 px-3 py-1 bg-accent text-dark text-xs font-semibold rounded-full uppercase tracking-wide">
            {badge}
          </span>
        ) : null}
      </div>
      <div className="p-4">
        <h3 className="text-lg font-bold text-price flex items-baseline gap-2 mb-1">
          <span className="text-accent text-xl">$</span>
          {formattedPrice}
        </h3>
        <h4 className="text-base font-semibold text-dark mb-2 min-h-[2.5rem] line-clamp-2">{title}</h4>
        {!redacted && description ? (
          <p className="text-gray-600 text-xs mb-3 line-clamp-2 min-h-[2.5rem]">{description}</p>
        ) : null}
        {stats.length > 0 ? (
          <div className={`flex gap-3 text-xs text-gray-500 ${description ? 'mb-3' : 'mb-4'} min-h-[1.5rem]`}>
            {stats.map((stat, i) => (
              <span key={i}>{stat}</span>
            ))}
          </div>
        ) : null}
        {redacted ? (
          <span className="block w-full px-4 py-2 bg-gray-200 text-dark font-semibold rounded-lg text-center text-sm">
            🔒 Unlock to view
          </span>
        ) : (
          <Link
            to={to}
            className="block w-full px-4 py-2 bg-dark text-white font-semibold rounded-lg text-center hover:bg-gray-800 transition-colors text-sm"
          >
            {ctaText}
          </Link>
        )}
      </div>
    </div>
  );
}
