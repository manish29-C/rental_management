import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  FiMapPin, FiUsers, FiHome, FiCalendar, FiStar,
  FiHeart, FiFlag, FiArrowLeft, FiChevronLeft, FiChevronRight, FiCheck, FiDroplet, FiLayers
} from 'react-icons/fi';
import { FaHeart } from 'react-icons/fa';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import StarRating from '../../components/common/StarRating';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import { propertyService, bookingService, reviewService, wishlistService, reportService } from '../../services';
import toast from 'react-hot-toast';

const FALLBACK = 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80';

const PropertyDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector(state => state.auth);

  const [property, setProperty] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [imageIndex, setImageIndex] = useState(0);
  const [wishlisted, setWishlisted] = useState(false);
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(1);
  const [booking, setBooking] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    setLoading(true);
    Promise.all([
      propertyService.getById(id),
      reviewService.getPropertyReviews(id, { size: 10 }),
    ]).then(([pRes, rRes]) => {
      setProperty(pRes.data.data);
      setReviews(rRes.data.data?.content || []);
    }).catch(() => toast.error('Failed to load property'))
      .finally(() => setLoading(false));

    if (isAuthenticated && user?.role === 'ROLE_USER') {
      wishlistService.check(id).then(r => setWishlisted(r.data.data)).catch(() => {});
    }
  }, [id, isAuthenticated]);

  if (loading) return <div className="min-h-screen bg-gray-50"><Navbar /><div className="flex justify-center py-32"><LoadingSpinner size="lg" /></div></div>;
  if (!property) return <div className="min-h-screen bg-gray-50"><Navbar /><div className="text-center py-32 text-gray-500">Property not found.</div></div>;

  const images = property.images?.length > 0 ? property.images : [{ imageUrl: FALLBACK }];
  const totalNights = checkIn && checkOut ? Math.max(0, Math.ceil((new Date(checkOut) - new Date(checkIn)) / 86400000)) : 0;
  const total = totalNights * (property.pricePerNight || 0);

  const handleWishlist = async () => {
    if (!isAuthenticated) { toast.error('Please log in to save properties'); return; }
    if (user?.role !== 'ROLE_USER') { toast.error('Only renters can wishlist properties'); return; }
    try {
      if (wishlisted) { await wishlistService.remove(id); setWishlisted(false); toast.success('Removed from wishlist'); }
      else { await wishlistService.add(id); setWishlisted(true); toast.success('Added to wishlist'); }
    } catch { toast.error('Failed to update wishlist'); }
  };

  const handleBook = async () => {
    if (!isAuthenticated) { toast.error('Please log in to book'); navigate('/login'); return; }
    if (user?.role !== 'ROLE_USER') { toast.error('Only renters can make bookings'); return; }
    if (!checkIn || !checkOut) { toast.error('Please select check-in and check-out dates'); return; }
    if (totalNights <= 0) { toast.error('Check-out must be after check-in'); return; }
    setBooking(true);
    try {
      const res = await bookingService.create({
        propertyId: property.id,
        checkInDate: checkIn,
        checkOutDate: checkOut,
        guestCount: guests,
      });
      toast.success('Booking created! Check your dashboard.');
      navigate('/dashboard/bookings');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally {
      setBooking(false);
    }
  };

  const handleReport = async () => {
    if (!isAuthenticated) { toast.error('Please log in to report'); return; }
    if (!reportReason) { toast.error('Please provide a reason'); return; }
    try {
      await reportService.create({ reportType: 'PROPERTY', reportedPropertyId: property.id, reason: reportReason });
      toast.success('Report submitted. Thank you!');
      setReportOpen(false);
      setReportReason('');
    } catch { toast.error('Failed to submit report'); }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="pt-16">
        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Back button */}
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium mb-6">
            <FiArrowLeft size={18} /> Back to Properties
          </button>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Left column */}
            <div className="lg:col-span-2 space-y-6">
              {/* Image Gallery */}
              <div className="relative rounded-2xl overflow-hidden bg-gray-200 h-80 sm:h-96">
                <img
                  src={images[imageIndex]?.imageUrl || FALLBACK}
                  alt={property.title}
                  className="w-full h-full object-cover"
                  onError={e => { e.target.src = FALLBACK; }}
                />
                {images.length > 1 && (
                  <>
                    <button onClick={() => setImageIndex(i => (i - 1 + images.length) % images.length)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/80 rounded-full flex items-center justify-center shadow hover:bg-white">
                      <FiChevronLeft />
                    </button>
                    <button onClick={() => setImageIndex(i => (i + 1) % images.length)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/80 rounded-full flex items-center justify-center shadow hover:bg-white">
                      <FiChevronRight />
                    </button>
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                      {images.map((_, i) => (
                        <button key={i} onClick={() => setImageIndex(i)}
                          className={`w-2 h-2 rounded-full transition-all ${i === imageIndex ? 'bg-white scale-125' : 'bg-white/50'}`} />
                      ))}
                    </div>
                  </>
                )}
                <div className="absolute bottom-0 left-0 right-0 p-2 flex gap-2 overflow-x-auto">
                  {images.slice(0, 5).map((img, i) => (
                    <button key={i} onClick={() => setImageIndex(i)}
                      className={`flex-shrink-0 w-14 h-10 rounded-lg overflow-hidden border-2 ${i === imageIndex ? 'border-white' : 'border-transparent opacity-60'}`}>
                      <img src={img.imageUrl} className="w-full h-full object-cover" onError={e => { e.target.src = FALLBACK; }} />
                    </button>
                  ))}
                </div>
              </div>

              {/* Title & basic info */}
              <div className="card p-6">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      {property.category?.name && (
                        <span className="badge-info text-xs">{property.category.name}</span>
                      )}
                      <StatusBadge status={property.status} />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900">{property.title}</h1>
                    <p className="flex items-center gap-1.5 text-gray-500 mt-1">
                      <FiMapPin size={15} className="text-brand-blue flex-shrink-0" />
                      {property.address}, {property.city}, {property.state}, {property.country}
                    </p>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <button onClick={handleWishlist}
                      className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center hover:bg-red-50 transition-colors">
                      {wishlisted ? <FaHeart className="text-red-500" size={18} /> : <FiHeart size={18} />}
                    </button>
                    <button onClick={() => setReportOpen(true)}
                      className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center hover:bg-orange-50 transition-colors" title="Report this property">
                      <FiFlag size={18} className="text-gray-400" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-gray-100">
                  {[
                    { icon: FiUsers, label: `${property.maxGuests} Guests` },
                    { icon: FiLayers, label: `${property.bedrooms || 0} Bedrooms` },
                    { icon: FiDroplet, label: `${property.bathrooms || 0} Bathrooms` },
                    { icon: FiHome, label: `${property.beds || 0} Beds` },
                  ].map(({ icon: Icon, label }) => (
                    <div key={label} className="flex items-center gap-2 text-sm text-gray-700">
                      <Icon size={16} className="text-brand-blue" />
                      {label}
                    </div>
                  ))}
                </div>

                {/* Rating */}
                {property.reviewCount > 0 && (
                  <div className="flex items-center gap-2 mt-4">
                    <StarRating rating={property.averageRating} size="md" />
                    <span className="font-semibold text-gray-800">{Number(property.averageRating).toFixed(1)}</span>
                    <span className="text-gray-500 text-sm">({property.reviewCount} reviews)</span>
                  </div>
                )}
              </div>

              {/* Description */}
              <div className="card p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-3">About this place</h2>
                <p className="text-gray-600 leading-relaxed whitespace-pre-line">{property.description}</p>
              </div>

              {/* Amenities */}
              {property.amenities?.length > 0 && (
                <div className="card p-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">What this place offers</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {property.amenities.map(a => (
                      <div key={a.id} className="flex items-center gap-2 text-sm text-gray-700">
                        <FiCheck size={16} className="text-green-500 flex-shrink-0" />
                        {a.icon && <span>{a.icon}</span>}
                        {a.name}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Host Info */}
              {property.host && (
                <div className="card p-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">Hosted by</h2>
                  <div className="flex items-center gap-4">
                    {property.host.profileImage ? (
                      <img src={property.host.profileImage} className="w-14 h-14 rounded-full object-cover" />
                    ) : (
                      <div className="w-14 h-14 bg-gradient-brand rounded-full flex items-center justify-center text-white font-bold text-lg">
                        {property.host.firstName?.[0]}{property.host.lastName?.[0]}
                      </div>
                    )}
                    <div>
                      <p className="font-semibold text-gray-900">{property.host.firstName} {property.host.lastName}</p>
                      {property.host.businessName && <p className="text-sm text-gray-500">{property.host.businessName}</p>}
                    </div>
                  </div>
                  {property.host.businessDescription && (
                    <p className="text-sm text-gray-600 mt-3 leading-relaxed">{property.host.businessDescription}</p>
                  )}
                </div>
              )}

              {/* Reviews */}
              {reviews.length > 0 && (
                <div className="card p-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">
                    Guest Reviews
                    <span className="ml-2 text-sm text-gray-500 font-normal">({property.reviewCount})</span>
                  </h2>
                  <div className="space-y-5">
                    {reviews.map(r => (
                      <div key={r.id} className="border-b border-gray-100 pb-5 last:border-0">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-9 h-9 bg-gradient-brand rounded-full flex items-center justify-center text-white text-sm font-bold">
                            {r.user?.firstName?.[0]}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 text-sm">{r.user?.firstName} {r.user?.lastName}</p>
                            <div className="flex items-center gap-1.5">
                              <StarRating rating={r.rating} size="sm" />
                              <span className="text-xs text-gray-400">{new Date(r.createdAt).toLocaleDateString()}</span>
                            </div>
                          </div>
                        </div>
                        <p className="text-gray-700 text-sm leading-relaxed">{r.comment}</p>
                        {r.hostReply && (
                          <div className="mt-3 bg-gray-50 rounded-xl p-3 border-l-4 border-brand-blue">
                            <p className="text-xs font-semibold text-brand-blue mb-1">Host Response</p>
                            <p className="text-sm text-gray-700">{r.hostReply}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right — Booking Card */}
            <div className="lg:col-span-1">
              <div className="card p-6 sticky top-24 space-y-4">
                <div className="flex items-baseline gap-1 mb-2">
                  <span className="text-3xl font-extrabold text-gray-900">
                    ₹{Number(property.pricePerNight).toLocaleString()}
                  </span>
                  <span className="text-gray-500 text-sm">/ night</span>
                </div>
                {property.reviewCount > 0 && (
                  <div className="flex items-center gap-1.5 -mt-2 mb-2">
                    <FiStar className="text-yellow-400 fill-yellow-400" size={14} />
                    <span className="text-sm font-semibold">{Number(property.averageRating).toFixed(1)}</span>
                    <span className="text-sm text-gray-400">· {property.reviewCount} reviews</span>
                  </div>
                )}

                <div className="border border-gray-200 rounded-xl overflow-hidden">
                  <div className="grid grid-cols-2 divide-x divide-gray-200">
                    <div className="p-3">
                      <label className="text-xs font-semibold text-gray-700 uppercase tracking-wider">Check-in</label>
                      <input type="date" min={today} value={checkIn}
                        onChange={e => { setCheckIn(e.target.value); if (checkOut && e.target.value >= checkOut) setCheckOut(''); }}
                        className="block w-full text-sm text-gray-900 outline-none mt-1 cursor-pointer" />
                    </div>
                    <div className="p-3">
                      <label className="text-xs font-semibold text-gray-700 uppercase tracking-wider">Check-out</label>
                      <input type="date" min={checkIn || today} value={checkOut}
                        onChange={e => setCheckOut(e.target.value)}
                        className="block w-full text-sm text-gray-900 outline-none mt-1 cursor-pointer" />
                    </div>
                  </div>
                  <div className="border-t border-gray-200 p-3">
                    <label className="text-xs font-semibold text-gray-700 uppercase tracking-wider">Guests</label>
                    <input type="number" min={1} max={property.maxGuests} value={guests}
                      onChange={e => setGuests(Number(e.target.value))}
                      className="block w-full text-sm text-gray-900 outline-none mt-1" />
                  </div>
                </div>

                {totalNights > 0 && (
                  <div className="space-y-2 text-sm border-t border-gray-100 pt-3">
                    <div className="flex justify-between text-gray-600">
                      <span>₹{Number(property.pricePerNight).toLocaleString()} × {totalNights} nights</span>
                      <span>₹{total.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between font-bold text-gray-900 text-base pt-1 border-t border-gray-200">
                      <span>Total</span>
                      <span>₹{total.toLocaleString()}</span>
                    </div>
                  </div>
                )}

                <button
                  onClick={handleBook}
                  disabled={booking || property.status !== 'APPROVED'}
                  className="btn-primary w-full py-3.5 text-base"
                >
                  {booking ? 'Booking...' : property.status !== 'APPROVED' ? 'Not Available' : 'Reserve Now'}
                </button>
                <p className="text-xs text-gray-400 text-center">You won't be charged yet</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Report Modal */}
      {reportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-fadeIn">
          <div className="card max-w-md w-full p-6">
            <h3 className="text-lg font-semibold mb-4">Report this Property</h3>
            <select value={reportReason} onChange={e => setReportReason(e.target.value)} className="input-field mb-4">
              <option value="">Select a reason...</option>
              <option value="Fraudulent listing">Fraudulent listing</option>
              <option value="Misleading information">Misleading information</option>
              <option value="Inappropriate content">Inappropriate content</option>
              <option value="Spam">Spam</option>
              <option value="Other">Other</option>
            </select>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setReportOpen(false)} className="btn-secondary">Cancel</button>
              <button onClick={handleReport} className="btn-danger">Submit Report</button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default PropertyDetailPage;
