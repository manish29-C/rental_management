import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FiSearch, FiMapPin, FiStar, FiShield, FiHeart, FiUsers, FiArrowRight, FiHome } from 'react-icons/fi';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import PropertyCard from '../../components/property/PropertyCard';
import { propertyService, categoryService } from '../../services';

const HERO_BG = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1920&q=80';

const LandingPage = () => {
  const [featuredProperties, setFeaturedProperties] = useState([]);
  const [categories, setCategories] = useState([]);
  const [keyword, setKeyword] = useState('');

  useEffect(() => {
    propertyService.getAll({ size: 8, page: 0 })
      .then(r => setFeaturedProperties(r.data.data?.content || []))
      .catch(() => {});
    categoryService.getAll()
      .then(r => setCategories(r.data.data || []))
      .catch(() => {});
  }, []);

  const stats = [
    { label: 'Properties Listed', value: '10,000+' },
    { label: 'Happy Guests', value: '50,000+' },
    { label: 'Cities Covered', value: '200+' },
    { label: 'Verified Hosts', value: '5,000+' },
  ];

  const features = [
    { icon: FiSearch, title: 'Smart Search', desc: 'Find your perfect rental by location, category, amenities, and price range.' },
    { icon: FiShield, title: 'Secure Payments', desc: 'Pay securely via Razorpay. Payments verified on the server — always safe.' },
    { icon: FiStar, title: 'Verified Reviews', desc: 'Only guests who completed a stay can leave reviews. Trust every rating.' },
    { icon: FiHeart, title: 'Save Favourites', desc: 'Build your wishlist and revisit saved properties anytime.' },
  ];

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${HERO_BG})` }}
        />
        <div className="absolute inset-0 bg-linear-to-br from-indigo-900/80 via-purple-900/70 to-black/60" />

        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center text-white py-32">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium mb-6 border border-white/20">
            <FiHome size={15} />
            <span>India's Fastest Growing Rental Platform</span>
          </div>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold mb-6 leading-tight">
            Find Your Perfect
            <span className="block bg-linear-to-r from-yellow-300 to-orange-400 bg-clip-text text-transparent">
              Escape
            </span>
          </h1>
          <p className="text-xl text-white/80 mb-10 max-w-2xl mx-auto">
            Discover unique homes, cosy apartments, and luxury villas. Book with confidence and create memories that last.
          </p>

          {/* Search Bar */}
          <form
            onSubmit={e => { e.preventDefault(); window.location.href = `/properties?keyword=${keyword}`; }}
            className="flex items-center bg-white rounded-2xl p-2 shadow-2xl max-w-2xl mx-auto"
          >
            <FiSearch className="text-gray-400 ml-3" size={20} />
            <input
              type="text"
              placeholder="Search by city, property name, or location..."
              value={keyword}
              onChange={e => setKeyword(e.target.value)}
              className="flex-1 px-4 py-2.5 text-gray-800 outline-none text-base bg-transparent"
            />
            <button type="submit" className="btn-primary px-6 py-2.5 rounded-xl text-sm">
              Search
            </button>
          </form>

          <p className="text-sm text-white/60 mt-4">
            Popular: Goa · Mumbai · Shimla · Ooty · Coorg
          </p>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-white/40 rounded-full flex justify-center pt-2">
            <div className="w-1.5 h-3 bg-white/60 rounded-full" />
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white py-12">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map(s => (
              <div key={s.label} className="text-center">
                <p className="text-3xl font-extrabold gradient-text">{s.value}</p>
                <p className="text-sm text-gray-500 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="py-16 bg-gray-50">
          <div className="max-w-6xl mx-auto px-4">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold text-gray-900">Browse by Category</h2>
              <p className="text-gray-500 mt-2">Find the type of stay that suits you best</p>
            </div>
            <div className="flex flex-wrap justify-center gap-4">
              {categories.slice(0, 10).map(cat => (
                <Link
                  key={cat.id}
                  to={`/properties?categoryId=${cat.id}`}
                  className="flex items-center gap-2 bg-white px-5 py-3 rounded-xl shadow-sm border border-gray-100 hover:border-brand-blue hover:shadow-md transition-all font-medium text-gray-700 hover:text-brand-blue"
                >
                  {cat.icon && <span className="text-xl">{cat.icon}</span>}
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Properties */}
      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">Featured Properties</h2>
              <p className="text-gray-500 mt-1">Hand-picked stays our guests love most</p>
            </div>
            <Link to="/properties" className="hidden md:flex items-center gap-2 text-brand-blue font-semibold hover:gap-3 transition-all">
              View all <FiArrowRight />
            </Link>
          </div>
          {featuredProperties.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <FiHome size={48} className="mx-auto mb-4 opacity-30" />
              <p className="text-lg">Properties will appear here once approved by the admin.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProperties.map(p => <PropertyCard key={p.id} property={p} />)}
            </div>
          )}
          <div className="mt-8 text-center md:hidden">
            <Link to="/properties" className="btn-primary">View All Properties</Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-linear-to-br from-indigo-50 to-purple-50">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">Why Choose Escape Rentals?</h2>
            <p className="text-gray-500 mt-2">Everything you need for a perfect rental experience</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map(f => (
              <div key={f.title} className="card p-6 text-center hover:shadow-card-hover transition-shadow">
                <div className="w-14 h-14 bg-gradient-brand rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <f.icon className="text-white" size={24} />
                </div>
                <h3 className="font-bold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-brand text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-extrabold mb-4">Ready to List Your Property?</h2>
          <p className="text-white/80 text-lg mb-8 max-w-2xl mx-auto">
            Join thousands of hosts earning extra income by sharing their spaces. Register as a host today and start accepting bookings.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="bg-white text-brand-blue font-bold px-8 py-3.5 rounded-xl hover:shadow-lg transition-all">
              Become a Host
            </Link>
            <Link to="/properties" className="border-2 border-white text-white font-bold px-8 py-3.5 rounded-xl hover:bg-white/10 transition-all">
              Explore Properties
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default LandingPage;
