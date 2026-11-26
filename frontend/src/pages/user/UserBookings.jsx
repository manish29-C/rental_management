import React, { useEffect, useState } from 'react';
import { FiCalendar, FiX, FiCreditCard, FiEye } from 'react-icons/fi';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { userNavItems } from '../../utils/navItems';
import StatusBadge from '../../components/common/StatusBadge';
import ConfirmModal from '../../components/common/ConfirmModal';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { bookingService, paymentService } from '../../services';
import toast from 'react-hot-toast';

const UserBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [cancelModal, setCancelModal] = useState({ open: false, bookingId: null });
  const [payModal, setPayModal] = useState({ open: false, booking: null });
  const [payLoading, setPayLoading] = useState(false);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await bookingService.getMyBookings({ page, size: 10 });
      setBookings(res.data.data?.content || []);
      setTotalPages(res.data.data?.totalPages || 0);
    } catch { toast.error('Failed to load bookings'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchBookings(); }, [page]);

  const handleCancel = async () => {
    try {
      await bookingService.cancel(cancelModal.bookingId, 'Cancelled by user');
      toast.success('Booking cancelled');
      setCancelModal({ open: false, bookingId: null });
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cancel failed');
    }
  };

  const handlePay = async (booking) => {
    setPayLoading(true);
    try {
      const res = await paymentService.createOrder(booking.id);
      const orderData = res.data.data;

      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'Escape Rentals',
        description: `Booking: ${booking.property?.title}`,
        order_id: orderData.orderId,
        handler: async (response) => {
          try {
            await paymentService.verify({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            toast.success('Payment successful! Booking confirmed.');
            fetchBookings();
          } catch {
            toast.error('Payment verification failed');
          }
        },
        theme: { color: '#667eea' },
      };

      if (window.Razorpay) {
        const rzp = new window.Razorpay(options);
        rzp.open();
      } else {
        toast.error('Payment gateway not loaded. Please refresh.');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to initiate payment');
    } finally {
      setPayLoading(false);
    }
  };

  return (
    <DashboardLayout navItems={userNavItems} title="My Bookings">
      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : bookings.length === 0 ? (
        <EmptyState icon={FiCalendar} title="No bookings yet" description="Start exploring properties and make your first booking!" />
      ) : (
        <div className="space-y-4">
          {bookings.map(b => (
            <div key={b.id} className="card p-5 flex flex-col md:flex-row md:items-center gap-4">
              {/* Property thumbnail */}
              <div className="w-full md:w-24 h-20 md:h-16 rounded-xl overflow-hidden bg-gray-200 flex-shrink-0">
                {b.property?.images?.[0]?.imageUrl ? (
                  <img src={b.property.images[0].imageUrl} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">No image</div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 truncate">{b.property?.title}</p>
                <p className="text-sm text-gray-500">{b.property?.city}, {b.property?.state}</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {b.checkInDate} → {b.checkOutDate} · {b.totalNights} nights · {b.guestCount} guest(s)
                </p>
              </div>

              <div className="flex flex-col sm:flex-row md:flex-col lg:flex-row items-start sm:items-center gap-3 flex-shrink-0">
                <div className="text-right">
                  <p className="font-bold text-gray-900">₹{Number(b.totalAmount).toLocaleString()}</p>
                  <StatusBadge status={b.status} />
                </div>

                <div className="flex gap-2">
                  {/* Pay button for confirmed but unpaid */}
                  {b.status === 'CONFIRMED' && (!b.payment || b.payment?.status !== 'SUCCESS') && (
                    <button onClick={() => handlePay(b)} disabled={payLoading}
                      className="btn-success flex items-center gap-1.5 text-sm py-2 px-3">
                      <FiCreditCard size={15} /> Pay Now
                    </button>
                  )}

                  {(b.status === 'PENDING' || b.status === 'CONFIRMED') && (
                    <button onClick={() => setCancelModal({ open: true, bookingId: b.id })}
                      className="btn-danger flex items-center gap-1.5 text-sm py-2 px-3">
                      <FiX size={15} /> Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
          <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      )}

      <ConfirmModal
        isOpen={cancelModal.open}
        title="Cancel Booking"
        message="Are you sure you want to cancel this booking? This action cannot be undone."
        confirmText="Yes, Cancel"
        onConfirm={handleCancel}
        onCancel={() => setCancelModal({ open: false, bookingId: null })}
      />
    </DashboardLayout>
  );
};

export default UserBookings;
