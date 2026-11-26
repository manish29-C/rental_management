import React, { useEffect, useState } from 'react';
import { FiStar, FiMessageCircle } from 'react-icons/fi';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { hostNavItems } from '../../utils/navItems';
import StarRating from '../../components/common/StarRating';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { reviewService, propertyService } from '../../services';
import toast from 'react-hot-toast';

const HostReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [replyText, setReplyText] = useState({});
  const [showReply, setShowReply] = useState({});

  useEffect(() => {
    propertyService.getMyProperties({ size: 50 }).then(async (pRes) => {
      const myProps = pRes.data.data?.content || [];
      setProperties(myProps);
      const allReviews = [];
      for (const prop of myProps) {
        const rRes = await reviewService.getPropertyReviews(prop.id, { size: 50 });
        (rRes.data.data?.content || []).forEach(r => allReviews.push({ ...r, propertyTitle: prop.title }));
      }
      setReviews(allReviews);
    }).finally(() => setLoading(false));
  }, []);

  const handleReply = async (reviewId) => {
    const reply = replyText[reviewId];
    if (!reply?.trim()) { toast.error('Please write a reply'); return; }
    try {
      await reviewService.addHostReply(reviewId, reply);
      toast.success('Reply added!');
      setReviews(prev => prev.map(r => r.id === reviewId ? { ...r, hostReply: reply } : r));
      setShowReply(prev => ({ ...prev, [reviewId]: false }));
      setReplyText(prev => ({ ...prev, [reviewId]: '' }));
    } catch { toast.error('Failed to add reply'); }
  };

  return (
    <DashboardLayout navItems={hostNavItems} title="Guest Reviews">
      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : reviews.length === 0 ? (
        <EmptyState icon={FiStar} title="No reviews yet" description="Reviews from your guests will appear here after they complete stays." />
      ) : (
        <div className="space-y-4">
          {reviews.map(r => (
            <div key={r.id} className="card p-5">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-gradient-brand rounded-full flex items-center justify-center text-white text-sm font-bold">
                    {r.user?.firstName?.[0]}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{r.user?.firstName} {r.user?.lastName}</p>
                    <p className="text-xs text-gray-400">for <span className="text-gray-600 font-medium">{r.propertyTitle}</span> · {new Date(r.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <StarRating rating={r.rating} size="sm" />
              </div>

              <p className="text-gray-700 text-sm leading-relaxed">{r.comment}</p>

              {r.hostReply ? (
                <div className="mt-3 bg-blue-50 rounded-xl p-3 border-l-4 border-brand-blue">
                  <p className="text-xs font-semibold text-brand-blue mb-1">Your Response</p>
                  <p className="text-sm text-gray-700">{r.hostReply}</p>
                </div>
              ) : (
                <div className="mt-3">
                  {showReply[r.id] ? (
                    <div className="flex gap-2">
                      <textarea
                        rows={2}
                        value={replyText[r.id] || ''}
                        onChange={e => setReplyText(prev => ({ ...prev, [r.id]: e.target.value }))}
                        className="input-field flex-1 resize-none text-sm"
                        placeholder="Write your reply..."
                      />
                      <div className="flex flex-col gap-2">
                        <button onClick={() => handleReply(r.id)} className="btn-primary text-xs py-1.5 px-3">Reply</button>
                        <button onClick={() => setShowReply(prev => ({ ...prev, [r.id]: false }))} className="btn-secondary text-xs py-1.5 px-3">Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <button onClick={() => setShowReply(prev => ({ ...prev, [r.id]: true }))}
                      className="flex items-center gap-1.5 text-sm text-brand-blue font-medium hover:underline">
                      <FiMessageCircle size={14} /> Reply to review
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export default HostReviews;
