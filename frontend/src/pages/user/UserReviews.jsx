import React, { useEffect, useState } from 'react';
import { FiStar } from 'react-icons/fi';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { userNavItems } from '../../utils/navItems';
import StarRating from '../../components/common/StarRating';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { reviewService } from '../../services';

const UserReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reviewService.getMyReviews({ size: 20 })
      .then(res => setReviews(res.data.data?.content || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout navItems={userNavItems} title="My Reviews">
      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : reviews.length === 0 ? (
        <EmptyState icon={FiStar} title="No reviews yet" description="Complete a booking and share your experience with other guests." />
      ) : (
        <div className="space-y-4">
          {reviews.map(r => (
            <div key={r.id} className="card p-5">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div>
                  <p className="font-semibold text-gray-900">{r.propertyId ? `Property #${r.propertyId}` : 'Unknown Property'}</p>
                  <p className="text-xs text-gray-400">{new Date(r.createdAt).toLocaleDateString()}</p>
                </div>
                <StarRating rating={r.rating} size="md" />
              </div>
              <p className="text-gray-700 text-sm">{r.comment}</p>
              {r.hostReply && (
                <div className="mt-3 bg-blue-50 rounded-xl p-3 border-l-4 border-brand-blue">
                  <p className="text-xs font-semibold text-brand-blue mb-1">Host Response</p>
                  <p className="text-sm text-gray-700">{r.hostReply}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export default UserReviews;
