import { useState } from 'react';
import { Link } from 'react-router-dom';
import Carousel from '../../shared/components/Carousel';
import costomerImg from '../../assets/costomer-img.png';

export default function News() {
  // --- Active news tab state ---
  const [activeTab, setActiveTab] = useState('market');

  // --- Mock news post data ---
  const newsPosts = [
    {
      title: 'Real Estate Market Update: Q4 2026 Outlook',
      excerpt: 'An analysis of current market conditions, interest rates, and what they mean for buyers and sellers heading into the new year.',
      date: 'Nov 18, 2026',
      category: 'Market Report',
    },
    {
      title: '5 Tips for First-Time Home Buyers',
      excerpt: 'Everything you need to know before making your first property purchase, from mortgage pre-approval to closing.',
      date: 'Nov 10, 2026',
      category: 'Buying Guide',
    },
    {
      title: 'How to Stage Your Home for a Quick Sale',
      excerpt: 'Simple staging techniques that can help you sell your property faster and for a better price.',
      date: 'Nov 5, 2026',
      category: 'Selling Guide',
    },
    {
      title: 'Rent vs. Buy: Which Is Right for You in 2026?',
      excerpt: 'A breakdown of the pros and cons of renting versus buying in today’s market, with local data and examples.',
      date: 'Oct 28, 2026',
      category: 'Renting Guide',
    },
  ];

  // --- Client testimonials ---
  const testimonials = [
    {
      name: 'Sarah Johnson',
      title: 'Homeowner',
      text: "GG Accommodation made finding our dream home effortless. Their team was professional, responsive, and truly understood what we were looking for.",
    },
    {
      name: 'Michael Chen',
      title: 'First-Time Buyer',
      text: "As a first-time buyer, I appreciated the guidance and patience from the GG Accommodation team. Highly recommend their services.",
    },
    {
      name: 'Emily Rodriguez',
      title: 'Property Investor',
      text: "Excellent service and deep market knowledge. GG Accommodation helped me secure a great investment property.",
    },
  ];

  return (
    <div className="py-20 px-4 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Left sidebar: category filters */}
          <aside className="lg:w-1/4 flex-shrink-0 space-y-6">
            <div className="p-6 bg-gray-50 rounded-xl border border-gray-200">
              <h3 className="text-xl font-bold text-dark mb-4">News Categories</h3>
              <div className="space-y-3">
                <button
                  onClick={() => setActiveTab('market')}
                  className={`w-full text-left px-4 py-2 rounded-lg border transition-colors ${
                    activeTab === 'market'
                      ? 'bg-accent text-dark border-accent font-semibold'
                      : 'text-gray-600 border-gray-300 hover:bg-gray-100'
                  }`}
                >
                  Market Reports
                </button>
                <button
                  onClick={() => setActiveTab('buying')}
                  className={`w-full text-left px-4 py-2 rounded-lg border transition-colors ${
                    activeTab === 'buying'
                      ? 'bg-accent text-dark border-accent font-semibold'
                      : 'text-gray-600 border-gray-300 hover:bg-gray-100'
                  }`}
                >
                  Buying Guides
                </button>
                <button
                  onClick={() => setActiveTab('selling')}
                  className={`w-full text-left px-4 py-2 rounded-lg border transition-colors ${
                    activeTab === 'selling'
                      ? 'bg-accent text-dark border-accent font-semibold'
                      : 'text-gray-600 border-gray-300 hover:bg-gray-100'
                  }`}
                >
                  Selling Guides
                </button>
                <button
                  onClick={() => setActiveTab('renting')}
                  className={`w-full text-left px-4 py-2 rounded-lg border transition-colors ${
                    activeTab === 'renting'
                      ? 'bg-accent text-dark border-accent font-semibold'
                      : 'text-gray-600 border-gray-300 hover:bg-gray-100'
                  }`}
                >
                  Renting Guides
                </button>
              </div>
            </div>
          </aside>

          {/* Right main content: news posts + testimonials */}
          <main className="flex-1">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-dark">Market News & Insights</h2>
              <p className="text-gray-500 mt-4">
                Expert analysis, market updates, and guides from GG Accommodation.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
              {newsPosts.map((post, index) => (
                <article
                  key={index}
                  className="bg-white rounded-xl border border-gray-200 hover:shadow-xl transition-shadow overflow-hidden"
                >
                  <div className="h-48 bg-gray-100">
                    <img
                      src={costomerImg}
                      alt={post.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6">
                    <span className="text-xs font-medium text-accent uppercase tracking-wider block mb-2">
                      {post.category}
                    </span>
                    <h3 className="text-xl font-bold text-dark mb-2">{post.title}</h3>
                    <p className="text-gray-600 text-sm mb-4">{post.excerpt}</p>
                    <div className="flex justify-between items-center text-xs text-gray-500">
                      <span>{post.date}</span>
                      <Link
                        to="/news"
                        className="font-medium hover:text-accent"
                      >
                        Read More →
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="relative mb-8">
              <h3 className="text-2xl font-bold text-dark mb-4 text-center">Client Stories</h3>
              <Carousel autoPlay interval={5000} showControls={true} showDots={false}>
                {testimonials.map((t, index) => (
                  <div key={index} className="flex flex-col items-center gap-3 px-8 py-4">
                    <div className="w-16 h-16 rounded-full overflow-hidden border border-gray-200 flex-shrink-0">
                      <img
                        src={costomerImg}
                        alt={t.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <h3 className="text-lg font-bold text-dark">{t.name}</h3>
                    <p className="text-accent font-semibold text-xs uppercase tracking-wider">
                      {t.title}
                    </p>
                    <p className="text-gray-600 text-center leading-relaxed max-w-lg text-sm">
                      "{t.text}"
                    </p>
                    <div className="flex gap-1 text-accent">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <svg
                          key={star}
                          className="w-3 h-3 fill-current"
                          fill="currentColor"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          strokeWidth="2"
                        >
                          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                        </svg>
                      ))}
                    </div>
                  </div>
                ))}
              </Carousel>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
