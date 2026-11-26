import React, { useEffect, useState, useCallback } from 'react';
import { FiStar, FiEyeOff, FiEye } from 'react-icons/fi';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { adminNavItems } from '../../utils/navItems';
import { reviewService } from '../../services';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import StarRating from '../../components/common/StarRating';
import toast from 'react-hot-toast';

const AdminReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [modal, setModal] = useState({ open: false, review: null, note: '', visible: true });

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await reviewService.getAllAdmin({ page, size: 15 });
      const data = res.data.data;
      setReviews(data.content || data || []);
      setTotalPages(data.totalPages || 1);
    } catch {
      toast.error('Failed to load reviews');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { fetchReviews(); }, [fetchReviews]);

  const handleModerate = async () => {
    const { review, note, visible } = modal;
    try {
      await reviewService.moderateReview(review.id, { visible, note });
      toast.success(visible ? 'Review made visible' : 'Review hidden');
      setModal({ open: false, review: null, note: '', visible: true });
      fetchReviews();
    } catch {
      toast.error('Moderation failed');
    }
  };

  return (
    <DashboardLayout navItems={adminNavItems} title="Review Moderation">
      <div className="space-y-5">
        <div>
          <h1 className="page-title">Review Moderation</h1>
          <p className="text-sm text-gray-500">Monitor and moderate user reviews across all properties</p>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => <div key={i} className="card h-24 animate-pulse bg-gray-100" />)}
          </div>
        ) : reviews.length === 0 ? (
          <EmptyState icon={FiStar} title="No reviews" message="No reviews have been submitted yet." />
        ) : (
          <div className="space-y-3">
            {reviews.map(r => (
              <div key={r.id} className={`card p-5 ${!r.visible ? 'opacity-60 border-2 border-dashed border-gray-300' : ''}`}>
                <div className="flex flex-col sm:flex-row sm:items-start gap-3 justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <StarRating rating={r.rating} size={14} readOnly />
                      <span className="text-sm font-medium text-gray-700">
                        {r.userFirstName} {r.userLastName}
                      </span>
                      {!r.visible && <span className="badge-danger text-xs">Hidden</span>}
                    </div>
                    <p className="font-semibold text-gray-900 text-sm truncate">
                      Property: {r.propertyTitle || r.property?.title || `#${r.propertyId}`}
                    </p>
                    <p className="text-gray-600 text-sm mt-1 line-clamp-3">{r.comment}</p>
                    <p className="text-xs text-gray-400 mt-2">
                      {r.createdAt && new Date(r.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => setModal({ open: true, review: r, note: '', visible: !r.visible })}
                      className={`flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-lg transition-colors ${
                        r.visible
                          ? 'text-red-600 bg-red-50 hover:bg-red-100'
                          : 'text-green-600 bg-green-50 hover:bg-green-100'
                      }`}
                    >
                      {r.visible ? <FiEyeOff size={15} /> : <FiEye size={15} />}
                      {r.visible ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      {/* Moderation Modal */}
      {modal.open && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-lg font-bold text-gray-900 mb-2">
              {modal.visible ? 'Show Review' : 'Hide Review'}
            </h3>
            <p className="text-gray-600 text-sm mb-4">
              {modal.visible
                ? 'Make this review visible again on the platform.'
                : 'Hide this review from public view. The user will not be notified.'}
            </p>
            <div className="mb-4">
              <label className="form-label">Moderation Note (optional)</label>
              <textarea
                rows={3}
                className="input-field resize-none"
                placeholder="Reason for this moderation action..."
                value={modal.note}
                onChange={e => setModal(m => ({ ...m, note: e.target.value }))}
              />
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setModal({ open: false, review: null, note: '', visible: true })} className="btn-secondary">
                Cancel
              </button>
              <button onClick={handleModerate} className={modal.visible ? 'btn-success' : 'btn-danger'}>
                {modal.visible ? 'Show' : 'Hide'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default AdminReviews;
