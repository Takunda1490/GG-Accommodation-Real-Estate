import { Link } from 'react-router-dom';
import Carousel from '../components/Carousel';
import PropertyCard from '../components/PropertyCard';
import bannerBg from '../assets/banner-bg.png';
import aboutBg from '../assets/about-bg.png';
import contactBg from '../assets/contact-bg.png';
import costomerImg from '../assets/costomer-img.png';
import leftQuoteIcon from '../assets/left-quote-icon.png';
import property1 from '../assets/img-1.png';
import property2 from '../assets/img-2.png';
import property3 from '../assets/img-3.png';

export default function Home() {
  const heroSlides = [
    {
      id: 1,
      eyebrow: 'Welcome to GG Accommodation',
      title: 'Your Trusted Real Estate Partner',
      description:
        'Discover your perfect home with GG Accommodation. From cozy city flats to luxury suburban villas, we have properties to match every lifestyle and budget.',
      image: bannerBg,
      imageAlt: 'Modern residential property banner',
    },
    {
      id: 2,
      eyebrow: 'Featured Rentals',
      title: 'Find Comfortable Homes to Rent',
      description:
        'Explore verified rental listings in prime suburbs with flexible options for families, students, and professionals looking for convenience and value.',
      image: property1,
      imageAlt: 'Featured rental property',
    },
    {
      id: 3,
      eyebrow: 'Homes for Sale',
      title: 'Invest in Your Dream Property',
      description:
        'Browse quality homes for sale with trusted guidance, transparent details, and support from viewing to closing.',
      image: property2,
      imageAlt: 'Property available for sale',
    },
    {
      id: 4,
      eyebrow: 'Premium Listings',
      title: 'Luxury Living, Exceptional Locations',
      description:
        'Discover spacious, high-end properties with modern finishes and standout features in sought-after neighborhoods.',
      image: property3,
      imageAlt: 'Luxury property listing',
    },
  ];

  // --- Mock featured property data (for demo; replace with API call later) ---
  const featured = [
    {
      id: 1,
      title: 'Modern Family Home',
      price: 450000,
      image: property1,
      description: 'Spacious 4-bedroom home with updated kitchen and backyard in a quiet suburban neighborhood.',
      bedrooms: 4,
      bathrooms: 2,
      squareFeet: 2200,
    },
    {
      id: 2,
      title: 'Downtown Flat',
      price: 320000,
      image: property2,
      description: 'Charming 2-bedroom flat in the heart of the city, walking distance to shops and restaurants.',
      bedrooms: 2,
      bathrooms: 1,
      squareFeet: 950,
    },
    {
      id: 3,
      title: 'Luxury Villa',
      price: 850000,
      image: property3,
      description: 'Elegant villa with private pool, panoramic views, and premium finishes throughout.',
      bedrooms: 5,
      bathrooms: 4,
      squareFeet: 3800,
    },
  ];

  // --- Mock testimonial data ---
  const testimonials = [
    {
      name: 'Sarah Johnson',
      title: 'Homeowner',
      text: 'GG Accommodation made finding our dream home effortless. Their team was professional, responsive, and truly understood what we were looking for.',
      rating: 5,
    },
    {
      name: 'Michael Chen',
      title: 'First-Time Buyer',
      text: 'As a first-time buyer, I appreciated the guidance and patience from the GG Accommodation team. Highly recommend their services.',
      rating: 5,
    },
    {
      name: 'Emily Rodriguez',
      title: 'Property Investor',
      text: 'Excellent service and deep market knowledge. GG Accommodation helped me secure a great investment property.',
      rating: 5,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* ======== Hero section with carousel ======== */}
      <section className="relative py-20 px-4 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <Carousel autoPlay interval={5000} showControls={true} showDots={true}>
            {heroSlides.map((slide) => (
              <div key={slide.id} className="relative flex flex-col lg:flex-row items-center gap-8 h-[600px]">
                {/* Left side: headline, subhead, description, CTAs */}
                <div className="lg:w-1/2 flex flex-col justify-center space-y-6">
                  <h1 className="text-4xl lg:text-6xl font-bold text-accent uppercase tracking-tight">
                    {slide.eyebrow}
                  </h1>
                  <h2 className="text-3xl lg:text-4xl font-bold text-dark leading-tight">
                    {slide.title}
                  </h2>
                  <p className="text-lg text-gray-600 leading-relaxed max-w-xl">
                    {slide.description}
                  </p>
                  <div className="flex gap-4">
                    <Link
                      to="/browse"
                      className="px-8 py-4 bg-dark text-white font-bold rounded-xl hover:bg-gray-800 transition-colors text-lg"
                    >
                      Browse Properties
                    </Link>
                    <Link
                      to="/contact"
                      className="px-8 py-4 bg-dark text-white font-bold rounded-xl hover:bg-gray-800 transition-colors text-lg"
                    >
                      Contact Us
                    </Link>
                  </div>
                </div>
                {/* Right side: hero background image */}
                <div className="lg:w-1/2 relative h-full flex items-center justify-center">
                  <div className="relative w-full h-[400px] lg:h-auto rounded-xl overflow-hidden shadow-2xl border border-gray-200 mr-4">
                    <img
                      src={slide.image}
                      alt={slide.imageAlt}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            ))}
          </Carousel>
        </div>
      </section>

      {/* ======== Recently added properties section ======== */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 flex flex-col items-center">
            <h2 className="text-3xl font-bold text-dark mb-4 w-full text-center">
              Recently <span className="text-accent">Added</span>
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto w-full text-center">
              Explore our latest property listings. New homes added daily across all price ranges.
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
                stats={[
                  `🛏️ ${prop.bedrooms} bd`,
                  `🛁 ${prop.bathrooms} ba`,
                  `📐 ${prop.squareFeet} sqft`,
                ]}
              />
            ))}
            <div className="flex items-center justify-center bg-gray-100 rounded-2xl p-8 border border-gray-200">
              <Link to="/browse" className="text-dark font-medium hover:text-accent transition-colors text-lg">
                See All Properties →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ======== About section ======== */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <div className="lg:w-1/2">
              <h2 className="text-3xl font-bold text-dark mb-6">About GG Accommodation</h2>
              <p className="text-gray-600 leading-relaxed text-lg mb-6">
                GG Accommodation is a leading real estate agency dedicated to helping buyers, sellers,
                and renters find their perfect property. With over a decade of experience in the market,
                we combine local expertise with personalized service to deliver exceptional results.
              </p>
              <p className="text-gray-600 leading-relaxed text-lg mb-8">
                Our team of licensed agents understands that buying or selling a home is one of the most
                important decisions you'll make. That's why we're committed to making the process smooth,
                transparent, and stress-free for every client.
              </p>
              <Link
                to="/about"
                className="px-8 py-4 text-white"
              >
                Learn More
              </Link>
            </div>
            <div className="lg:w-1/2 relative h-[500px] flex items-center justify-center">
              <img
                src={aboutBg}
                alt="GG Accommodation team"
                className="w-full h-full object-cover rounded-2xl shadow-xl border border-gray-200"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ======== Testimonials section ======== */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-dark">What Our Clients Say</h2>
            <p className="text-gray-500 mt-4">
              Hear from people who found their dream home through GG Accommodation.
            </p>
          </div>
          <div className="relative">
            <Carousel autoPlay interval={6000} showControls={true} showDots={false}>
              {testimonials.map((t, index) => (
                <div key={index} className="flex flex-col items-center gap-6 px-8 py-12">
                  <div className="w-24 h-24 rounded-full overflow-hidden border border-gray-200 flex-shrink-0">
                    <img
                      src={costomerImg}
                      alt={t.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <h3 className="text-xl font-bold text-dark">{t.name}</h3>
                  <p className="text-accent font-semibold text-sm uppercase tracking-wider">{t.title}</p>
                  <p className="text-gray-600 text-center leading-relaxed max-w-lg">
                    "{t.text}"
                  </p>
                  <div className="flex gap-1 text-accent">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <svg
                        key={star}
                        className="w-4 h-4 fill-current"
                        fill={star <= t.rating ? 'currentColor' : 'none'}
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        strokeWidth="2"
                      >
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                      </svg>
                    ))}
                  </div>
                  <div className="w-16 h-16 bg-gray-100 rounded flex items-center justify-center mt-4">
                    <img
                      src={leftQuoteIcon}
                      alt="Quote"
                      className="w-8 h-8"
                    />
                  </div>
                </div>
              ))}
            </Carousel>
          </div>
        </div>
      </section>

      {/* ======== CTA contact section ======== */}
      <section className="py-24 px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${contactBg})` }} />
        <div className="relative z-10 max-w-3xl mx-auto bg-accent-50/95 backdrop-blur-sm p-8 md:p-16 rounded-3xl border border-accent-200 shadow-2xl text-center">
          <h2 className="text-3xl font-bold text-dark mb-6">
            Ready to Find Your Dream Home?
          </h2>
          <p className="text-dark mb-8 text-lg">
            Contact GG Accommodation today to schedule a viewing or speak with one of our agents.
          </p>
          <div className="space-y-4 max-w-md mx-auto">
            <input
              type="text"
              name="fullName"
              id="fullName"
              placeholder="Full Name"
              className="w-full px-4 py-3 text-white rounded-lg border border-accent-300 bg-accent-100 focus:outline-none focus:ring-2 focus:ring-accent transition-colors"
            />
            <input
              type="email"
              name="email"
              id="email"
              placeholder="Email Address"
              className="w-full px-4 py-3 text-white rounded-lg border border-accent-300 bg-accent-100 focus:outline-none focus:ring-2 focus:ring-accent transition-colors"
            />
            <input
              type="tel"
              name="phone"
              id="phone"
              placeholder="Phone Number"
              className="w-full px-4 py-3 text-white rounded-lg border border-accent-300 bg-accent-100 focus:outline-none focus:ring-2 focus:ring-accent transition-colors"
            />
            <textarea
              name="message"
              id="message"
              placeholder="How can we help you?"
              rows="4"
              className="w-full px-4 py-3 text-white rounded-lg border border-accent-300 bg-accent-100 focus:outline-none focus:ring-2 focus:ring-accent transition-colors"
            />
            <Link
              to="/contact"
              className="w-full px-8 py-4 bg-dark text-white font-bold rounded-xl text-lg hover:bg-gray-800 transition-colors"
            >
              Send Message
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
