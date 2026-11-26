import React, { useEffect, useState } from 'react';
import { FiCalendar, FiCheck, FiX } from 'react-icons/fi';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { hostNavItems } from '../../utils/navItems';
import StatusBadge from '../../components/common/StatusBadge';
import ConfirmModal from '../../components/common/ConfirmModal';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { bookingService } from '../../services';
import toast from 'react-hot-toast';

const HostBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [rejectModal, setRejectModal] = useState({ open: false, bookingId: null });
  const [rejectReason, setRejectReason] = useState('');
  const [filter, setFilter] = useState('ALL');

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await bookingService.getHostBookings({ page, size: 10 });
      setBookings(res.data.data?.content || []);
      setTotalPages(res.data.data?.totalPages || 0);
    } catch { toast.error('Failed to load bookings'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchBookings(); }, [page]);

  const handleApprove = async (id) => {
    try {
      await bookingService.approve(id);
      toast.success('Booking approved!');
      fetchBookings();
    } catch (err) { toast.error(err.response?.data?.message || 'Approve failed'); }
  };

  const handleReject = async () => {
    try {
      await bookingService.reject(rejectModal.bookingId, rejectReason);
      toast.success('Booking rejected');
      setRejectModal({ open: false, bookingId: null });
      setRejectReason('');
      fetchBookings();
    } catch (err) { toast.error(err.response?.data?.message || 'Reject failed'); }
  };

  const filtered = filter === 'ALL' ? bookings : bookings.filter(b => b.status === filter);

  return (
    <DashboardLayout navItems={hostNavItems} title="Booking Requests">
      {/* Filter tabs */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {['ALL', 'PENDING', 'CONFIRMED', 'REJECTED', 'CANCELLED', 'COMPLETED'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${filter === s ? 'bg-brand-blue text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
            {s}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={FiCalendar} title="No bookings" description="Booking requests will appear here." />
      ) : (
        <div className="space-y-4">
          {filtered.map(b => (
            <div key={b.id} className="card p-5 flex flex-col md:flex-row md:items-center gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-7 h-7 bg-gradient-brand rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                    {b.user?.firstName?.[0]}
                  </div>
                  <p className="font-semibold text-gray-900">{b.user?.firstName} {b.user?.lastName}</p>
                  <StatusBadge status={b.status} />
                </div>
                <p className="text-sm text-gray-600 font-medium truncate">{b.property?.title}</p>
                <p className="text-xs text-gray-400">
                  {b.checkInDate} → {b.checkOutDate} · {b.totalNights} nights · {b.guestCount} guest(s)
                </p>
                {b.specialRequests && <p className="text-xs text-gray-500 mt-1 italic">"{b.specialRequests}"</p>}
              </div>

              <div className="flex items-center gap-3 flex-shrink-0">
                <p className="font-bold text-gray-900 text-lg">₹{Number(b.totalAmount).toLocaleString()}</p>
                {b.status === 'PENDING' && (
                  <>
                    <button onClick={() => handleApprove(b.id)}
                      className="btn-success flex items-center gap-1.5 text-sm py-2 px-3">
                      <FiCheck size={15} /> Approve
                    </button>
                    <button onClick={() => setRejectModal({ open: true, bookingId: b.id })}
                      className="btn-danger flex items-center gap-1.5 text-sm py-2 px-3">
                      <FiX size={15} /> Reject
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
          <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      )}

      {/* Reject Modal */}
      {rejectModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-fadeIn">
          <div className="card max-w-md w-full p-6">
            <h3 className="text-lg font-semibold mb-3">Reject Booking</h3>
            <p className="text-gray-500 text-sm mb-4">Please provide a reason for rejecting this booking (optional).</p>
            <textarea
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
              rows={3}
              placeholder="Reason for rejection..."
              className="input-field resize-none mb-4"
            />
            <div className="flex gap-3 justify-end">
              <button onClick={() => setRejectModal({ open: false, bookingId: null })} className="btn-secondary">Cancel</button>
              <button onClick={handleReject} className="btn-danger">Reject Booking</button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default HostBookings;
