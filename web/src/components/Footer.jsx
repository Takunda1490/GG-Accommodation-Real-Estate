import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-auto py-12 bg-dark border-t border-gray-700">
      {/* Footer container: dark background, top border, full width */}
      <div className="max-w-7xl mx-auto px-4">

        {/* Three-column grid on desktop, two columns on tablet, single column on mobile */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">

          {/* Column 1: Brand + description */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-6">
              <span className="font-bold text-accent text-lg uppercase tracking-wide">
                GG Accommodation
              </span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
              GG Accommodation is your trusted partner in real estate. We help buyers, sellers,
              and renters find properties that match their lifestyle and budget. With local market
              expertise and personalized service, we make every transaction smooth and transparent.
            </p>
          </div>

          {/* Column 2: Company navigation links */}
          <div>
            <h3 className="text-accent font-semibold text-sm uppercase tracking-wider mb-6">
              Company
            </h3>
            <ul className="space-y-3">
              <li>
                <Link to="/" className="text-gray-300 hover:text-accent transition-colors text-sm">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-gray-300 hover:text-accent transition-colors text-sm">
                  About
                </Link>
              </li>
              <li>
                <Link to="/service" className="text-gray-300 hover:text-accent transition-colors text-sm">
                  Services
                </Link>
              </li>
              <li>
                <Link to="/news" className="text-gray-300 hover:text-accent transition-colors text-sm">
                  News
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-gray-300 hover:text-accent transition-colors text-sm">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact details (phone, email, address) */}
          <div>
            <h3 className="text-accent font-semibold text-sm uppercase tracking-wider mb-6">
              Contact Us
            </h3>
            <ul className="space-y-3">
              <li className="flex items-center gap-3 text-gray-400 text-sm">
                <span className="text-accent">📞</span>
                (+71) 1234567890
              </li>
              <li className="flex items-center gap-3 text-gray-400 text-sm">
                <span className="text-accent">✉️</span>
                info@ggaccommodation.com
              </li>
              <li className="flex items-center gap-3 text-gray-400 text-sm">
                <span className="text-accent">📍</span>
                123 Real Estate Ave, City Center
              </li>
            </ul>
          </div>

          {/* Column 4: Social media icons */}
          <div>
            <h3 className="text-accent font-semibold text-sm uppercase tracking-wider mb-6">
              Follow Us
            </h3>
            <div className="flex gap-4">
              <a href="#" className="text-accent hover:text-white transition-colors">
                {/* Square-with-circle icon (generic social placeholder) */}
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                  <rect x="2" y="2" width="20" height="20" rx="4" />
                  <circle cx="12" cy="12" r="4" />
                </svg>
              </a>
              <a href="#" className="text-accent hover:text-white transition-colors">
                {/* X-shaped icon */}
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                  <path d="M18 6 6 18" />
                  <path d="M6 6l12 12" />
                </svg>
              </a>
              <a href="#" className="text-accent hover:text-white transition-colors">
                {/* Triangle icon */}
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <polygon points="5,3 19,12 5,21" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        {/* Copyright bar at the bottom */}
        <div className="border-t border-gray-700 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-accent text-sm">
            © 2026 GG Accommodation. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
