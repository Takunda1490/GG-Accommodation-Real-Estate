import { Link } from 'react-router-dom';
import PropertyCard from '../components/PropertyCard';
import property1 from '../assets/img-1.png';
import property2 from '../assets/img-2.png';
import property3 from '../assets/img-3.png';

export default function Service() {
  const services = [
    {
      title: 'Property Sales',
      description:
        'Buy or sell residential and commercial properties with expert guidance, market insights, and end-to-end support.',
      icon: '🏠',
    },
    {
      title: 'Rentals & Leasing',
      description:
        'Find quality rental homes or trusted tenants. We manage listings, viewings, applications, and lease coordination.',
      icon: '🔑',
    },
    {
      title: 'Property Management',
      description:
        'Comprehensive management for landlords including tenant communication, maintenance coordination, and occupancy support.',
      icon: '🛠️',
    },
    {
      title: 'Investment Advisory',
      description:
        'Identify high-potential opportunities with local market knowledge, pricing guidance, and portfolio-focused advice.',
      icon: '📈',
    },
    {
      title: 'Buyer & Tenant Support',
      description:
        'Personalized assistance from shortlisting to move-in, helping you choose a property that fits your needs and budget.',
      icon: '🤝',
    },
    {
      title: 'Valuations & Inspections',
      description:
        'Accurate property assessments and viewing coordination to help you make informed, confident decisions.',
      icon: '📋',
    },
  ];

  const featured = [
    {
      id: 1,
      title: 'Modern Family Home',
      price: 450000,
      image: property1,
      description: 'Spacious 4-bedroom home with updated kitchen and backyard.',
      type: 'Sale',
    },
    {
      id: 2,
      title: 'Downtown Flat',
      price: 320000,
      image: property2,
      description: 'Charming 2-bedroom flat in the heart of the city.',
      type: 'Sale',
    },
    {
      id: 3,
      title: 'Luxury Villa',
      price: 850000,
      image: property3,
      description: 'Elegant villa with private pool and panoramic views.',
      type: 'Sale',
    },
  ];

  return (
    <div className="bg-white">
      {/* Services hero */}
      <section className="py-20 px-4 bg-gray-50 border-b border-gray-200">
        <div className="max-w-7xl mx-auto flex flex-col items-center text-center">
          <p className="text-accent font-semibold uppercase tracking-wide text-sm mb-3">
            What We Offer
          </p>
          <h1 className="text-4xl font-bold text-dark mb-6 w-full text-center">Our Services</h1>
          <p className="text-gray-600 text-lg w-full max-w-3xl mx-auto mb-8 text-center">
            GG Accommodation provides reliable real estate services for buyers, sellers,
            landlords, and tenants. From property discovery to closing and ongoing support,
            we help you every step of the way.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/browse"
              className="px-8 py-3 bg-dark text-white font-semibold rounded-xl hover:bg-gray-800 transition-colors"
            >
              Browse Properties
            </Link>
            <Link
              to="/contact"
              className="px-8 py-3 bg-accent text-dark font-semibold rounded-xl hover:bg-accent-200 transition-colors"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>

      {/* Services grid */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14 flex flex-col items-center">
            <h2 className="text-3xl font-bold text-dark mb-4 w-full text-center">
              Professional <span className="text-accent">Real Estate</span> Services
            </h2>
            <p className="text-gray-600 w-full max-w-2xl mx-auto text-center">
              Tailored solutions designed to make property transactions simple, transparent,
              and successful.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service) => (
              <div
                key={service.title}
                className="bg-white rounded-2xl p-8 border border-gray-200 hover:shadow-xl transition-shadow duration-300"
              >
                <div className="w-14 h-14 rounded-xl bg-accent-light flex items-center justify-center text-2xl mb-5">
                  {service.icon}
                </div>
                <h3 className="text-xl font-semibold text-dark mb-3">{service.title}</h3>
                <p className="text-gray-600 leading-relaxed">{service.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured properties */}
      <section className="py-20 px-4 bg-gray-50 border-t border-gray-200">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 flex flex-col items-center">
            <h2 className="text-3xl font-bold text-dark w-full text-center">
              Featured <span className="text-accent">Properties</span>
            </h2>
            <p className="text-gray-600 mt-4 w-full max-w-2xl mx-auto text-center">
              Explore a selection of featured listings. View full details or browse all
              available properties.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {featured.map((prop) => (
              <PropertyCard
                key={prop.id}
                to={`/properties/${prop.id}`}
                image={prop.image}
                title={prop.title}
                price={prop.price}
                description={prop.description}
                badge={prop.type}
              />
            ))}
          </div>

          <div className="text-center mt-12">
            <Link
              to="/browse"
              className="inline-block px-8 py-3 bg-white text-dark font-semibold rounded-xl border border-gray-300 hover:bg-gray-100 transition-colors"
            >
              See All Properties
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto bg-accent-light rounded-3xl p-10 md:p-14 text-center border border-accent-light flex flex-col items-center">
          <h2 className="text-3xl font-bold text-dark mb-4 w-full text-center">Need Help Finding the Right Property?</h2>
          <p className="text-gray-600 text-lg mb-8 w-full max-w-2xl mx-auto text-center">
            Speak with our team for personalized recommendations, property viewings, and
            expert guidance tailored to your goals.
          </p>
          <Link
            to="/contact"
            className="inline-block px-8 py-4 bg-dark text-white font-bold rounded-xl hover:bg-gray-800 transition-colors"
          >
            Get in Touch
          </Link>
        </div>
      </section>
    </div>
  );
}
