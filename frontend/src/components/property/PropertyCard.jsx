import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FiHeart, FiMapPin, FiUsers, FiStar } from 'react-icons/fi';
import { FaHeart } from 'react-icons/fa';
import { wishlistService } from '../../services';
import toast from 'react-hot-toast';

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80';

const PropertyCard = ({ property, isWishlisted = false, onWishlistToggle }) => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const [saved, setSaved] = useState(isWishlisted);

  const primaryImage =
    property.images?.find((img) => img.isPrimary)?.imageUrl ||
    property.images?.[0]?.imageUrl ||
    FALLBACK_IMG;

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.error('Please log in to save properties');
      return;
    }
    if (user?.role !== 'ROLE_USER') {
      toast.error('Only renters can save properties to wishlist');
      return;
    }
    try {
      if (saved) {
        await wishlistService.remove(property.id);
        setSaved(false);
        toast.success('Removed from wishlist');
      } else {
        await wishlistService.add(property.id);
        setSaved(true);
        toast.success('Saved to wishlist');
      }
      if (onWishlistToggle) onWishlistToggle(property.id, !saved);
    } catch {
      toast.error('Failed to update wishlist');
    }
  };

  return (
    <Link to={`/properties/${property.id}`} className="card card-hover group block">
      <div className="relative h-56 overflow-hidden bg-gray-200">
        <img
          src={primaryImage}
          alt={property.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => { e.target.src = FALLBACK_IMG; }}
        />
        <button
          onClick={handleWishlist}
          aria-label="Toggle wishlist"
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow hover:scale-110 transition-transform"
        >
          {saved ? <FaHeart className="text-red-500" size={16} /> : <FiHeart className="text-gray-700" size={16} />}
        </button>
        {property.category?.name && (
          <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-gray-800 text-xs font-semibold px-3 py-1 rounded-full shadow-sm">
            {property.category.name}
          </span>
        )}
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-semibold text-gray-900 line-clamp-1 group-hover:text-brand-blue transition-colors">
            {property.title}
          </h3>
          {property.averageRating ? (
            <div className="flex items-center gap-1 text-sm font-medium text-gray-800 flex-shrink-0">
              <FiStar className="text-yellow-400 fill-yellow-400" size={14} />
              <span>{Number(property.averageRating).toFixed(1)}</span>
            </div>
          ) : (
            <span className="text-xs text-gray-400 flex-shrink-0">New</span>
          )}
        </div>

        <p className="flex items-center gap-1 text-sm text-gray-500 mb-3 line-clamp-1">
          <FiMapPin size={14} className="flex-shrink-0 text-gray-400" />
          {property.city}, {property.state}
        </p>

        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <div>
            <span className="text-lg font-bold text-gray-900">₹{Number(property.pricePerNight).toLocaleString()}</span>
            <span className="text-sm text-gray-500"> / night</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <FiUsers size={13} />
            <span>Up to {property.maxGuests} guests</span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default PropertyCard;
