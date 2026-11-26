import React, { useEffect, useState } from 'react';
import { FiHeart } from 'react-icons/fi';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { userNavItems } from '../../utils/navItems';
import PropertyCard from '../../components/property/PropertyCard';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { wishlistService } from '../../services';
import { Link } from 'react-router-dom';

const UserWishlist = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    wishlistService.getWishlist()
      .then(res => setItems(res.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  const handleRemove = (propertyId) => {
    setItems(prev => prev.filter(p => p.id !== propertyId));
  };

  return (
    <DashboardLayout navItems={userNavItems} title="My Wishlist">
      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={FiHeart}
          title="Your wishlist is empty"
          description="Save properties you love to revisit them anytime."
          action={<Link to="/properties" className="btn-primary">Browse Properties</Link>}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {items.map(property => (
            <PropertyCard key={property.id} property={property} isWishlisted={true} onWishlistToggle={handleRemove} />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export default UserWishlist;
