import { Link } from 'react-router-dom';
import aboutBg from '../../assets/about-bg.jpg';

export default function About() {
  return (
    <div className="min-h-screen bg-white">
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            {/* Left column: heading, description, CTA */}
            <div className="lg:w-1/2">
              <h2 className="text-3xl font-bold text-dark mb-6">About GG Accommodation</h2>
              <p className="text-gray-600 leading-relaxed text-lg mb-6">
                GG Accommodation is a premier real estate agency serving buyers, sellers, and renters
                across the region. Founded on principles of integrity, transparency, and client-first
                service, we have helped thousands of families find their perfect home.
              </p>
              <p className="text-gray-600 leading-relaxed text-lg mb-8">
                Our team combines deep local market knowledge with cutting-edge technology to deliver
                exceptional results. Whether you're buying your first home, selling a property, or
                looking for an investment opportunity, we're here to guide you every step of the way.
              </p>
              <Link
                to="/contact"
                className="px-8 py-4 bg-dark text-white font-bold rounded-xl hover:bg-gray-800 transition-colors text-lg inline-block"
              >
                Get in Touch
              </Link>
            </div>

            {/* Right column: office image */}
            <div className="lg:w-1/2 relative h-[500px] flex items-center justify-center">
              <img
                src={aboutBg}
                alt="GG Accommodation office"
                className="w-full h-full object-cover rounded-2xl shadow-xl border border-gray-200"
              />
            </div>
          </div>

          {/* Stats cards (experience, homes sold, agents) */}
          <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 bg-gray-50 rounded-xl border border-gray-200 text-center">
              <div className="text-3xl font-bold text-accent mb-2">10+</div>
              <div className="text-gray-600 text-sm font-medium">Years Experience</div>
            </div>
            <div className="p-6 bg-gray-50 rounded-xl border border-gray-200 text-center">
              <div className="text-3xl font-bold text-accent mb-2">500+</div>
              <div className="text-gray-600 text-sm font-medium">Homes Sold</div>
            </div>
            <div className="p-6 bg-gray-50 rounded-xl border border-gray-200 text-center">
              <div className="text-3xl font-bold text-accent mb-2">50+</div>
              <div className="text-gray-600 text-sm font-medium">Expert Agents</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
