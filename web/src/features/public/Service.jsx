import { Link } from 'react-router-dom';
import PropertyCard from '../properties/PropertyCard';
import property1 from '../../assets/img-1.jpg';
import property2 from '../../assets/img-2.jpg';
import property3 from '../../assets/img-3.jpg';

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
      <section className="py-12 md:py-16 px-4 bg-gray-50 border-b border-gray-200">
        <div className="max-w-7xl mx-auto flex flex-col items-center text-center">
          <p className="text-accent font-semibold uppercase tracking-wide text-sm mb-2">
            What We Offer
          </p>
          <h1 className="text-3xl md:text-4xl font-bold text-dark mb-4 w-full text-center">Our Services</h1>
          <p className="text-gray-600 text-base md:text-lg w-full max-w-3xl mx-auto mb-6 text-center">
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
      <section className="py-12 md:py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10 flex flex-col items-center">
            <h2 className="text-2xl md:text-3xl font-bold text-dark mb-3 w-full text-center">
              Professional <span className="text-accent">Real Estate</span> Services
            </h2>
            <p className="text-gray-600 w-full max-w-2xl mx-auto text-center text-sm md:text-base">
              Tailored solutions designed to make property transactions simple, transparent,
              and successful.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
            {services.map((service) => (
              <div
                key={service.title}
                className="bg-white rounded-xl p-5 border border-gray-200 hover:shadow-lg transition-shadow duration-300"
              >
                <div className="w-10 h-10 rounded-lg bg-accent-light flex items-center justify-center text-xl mb-3">
                  {service.icon}
                </div>
                <h3 className="text-lg font-semibold text-dark mb-2">{service.title}</h3>
                <p className="text-gray-600 leading-relaxed text-sm">{service.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured properties */}
      <section className="py-12 md:py-16 px-4 bg-gray-50 border-t border-gray-200">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10 flex flex-col items-center">
            <h2 className="text-2xl md:text-3xl font-bold text-dark w-full text-center">
              Featured <span className="text-accent">Properties</span>
            </h2>
            <p className="text-gray-600 mt-2 w-full max-w-2xl mx-auto text-center text-sm md:text-base">
              Explore a selection of featured listings. View full details or browse all
              available properties.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 justify-items-center">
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
            <div className="flex items-center justify-center bg-accent rounded-2xl p-6 border border-accent-dark shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105">
              <Link
                to="/browse"
                className="text-dark font-extrabold hover:text-dark transition-colors text-lg inline-flex items-center gap-2"
              >
                See All Properties →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-12 md:py-16 px-4">
        <div className="max-w-5xl mx-auto bg-accent-light rounded-3xl p-8 md:p-10 text-center border border-accent-light flex flex-col items-center">
          <h2 className="text-2xl md:text-3xl font-bold text-dark mb-3 w-full text-center">Need Help Finding the Right Property?</h2>
          <p className="text-gray-600 text-base md:text-lg mb-6 w-full max-w-2xl mx-auto text-center">
            Speak with our team for personalized recommendations, property viewings, and
            expert guidance tailored to your goals.
          </p>
          <Link
            to="/contact"
            className="inline-block px-8 py-3 bg-dark text-white font-bold rounded-xl hover:bg-gray-800 transition-colors"
          >
            Get in Touch
          </Link>
        </div>
      </section>
    </div>
  );
}
