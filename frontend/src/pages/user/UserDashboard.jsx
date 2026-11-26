import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FiCalendar, FiCreditCard, FiHeart, FiStar, FiBell, FiUser, FiMapPin } from 'react-icons/fi';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { userNavItems } from '../../utils/navItems';
import { bookingService, paymentService, wishlistService } from '../../services';
import StatusBadge from '../../components/common/StatusBadge';

const StatCard = ({ icon: Icon, label, value, color }) => (
  <div className="card p-5 flex items-center gap-4">
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
      <Icon size={22} className="text-white" />
    </div>
    <div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-sm text-gray-500">{label}</p>
    </div>
  </div>
);

const UserDashboard = () => {
  const { user } = useSelector(s => s.auth);
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      bookingService.getMyBookings({ size: 5 }),
      paymentService.getMyPayments({ size: 5 }),
      wishlistService.getWishlist(),
    ]).then(([bRes, pRes, wRes]) => {
      setBookings(bRes.data.data?.content || []);
      setPayments(pRes.data.data?.content || []);
      setWishlist(wRes.data.data || []);
    }).finally(() => setLoading(false));
  }, []);

  const confirmedBookings = bookings.filter(b => b.status === 'CONFIRMED').length;
  const pendingBookings = bookings.filter(b => b.status === 'PENDING').length;

  return (
    <DashboardLayout navItems={userNavItems} title="My Dashboard">
      {/* Welcome */}
      <div className="bg-gradient-brand rounded-2xl p-6 text-white mb-6">
        <h2 className="text-2xl font-bold">Welcome back, {user?.firstName}! 👋</h2>
        <p className="text-white/80 mt-1">Here's an overview of your rental activity.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={FiCalendar} label="Total Bookings" value={bookings.length} color="bg-blue-500" />
        <StatCard icon={FiCalendar} label="Confirmed" value={confirmedBookings} color="bg-green-500" />
        <StatCard icon={FiCalendar} label="Pending" value={pendingBookings} color="bg-yellow-500" />
        <StatCard icon={FiHeart} label="Wishlisted" value={wishlist.length} color="bg-pink-500" />
      </div>

      {/* Recent Bookings */}
      <div className="card p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="section-title">Recent Bookings</h3>
          <Link to="/dashboard/bookings" className="text-sm text-brand-blue font-medium hover:underline">View all →</Link>
        </div>
        {bookings.length === 0 ? (
          <p className="text-gray-400 text-sm py-6 text-center">No bookings yet. <Link to="/properties" className="text-brand-blue font-medium">Start exploring properties!</Link></p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-gray-100">
                <th className="text-left pb-3 text-gray-500 font-medium">Property</th>
                <th className="text-left pb-3 text-gray-500 font-medium">Dates</th>
                <th className="text-left pb-3 text-gray-500 font-medium">Amount</th>
                <th className="text-left pb-3 text-gray-500 font-medium">Status</th>
              </tr></thead>
              <tbody className="divide-y divide-gray-50">
                {bookings.slice(0, 5).map(b => (
                  <tr key={b.id}>
                    <td className="py-3 font-medium text-gray-900 max-w-[200px] truncate">{b.property?.title}</td>
                    <td className="py-3 text-gray-500">{b.checkInDate} → {b.checkOutDate}</td>
                    <td className="py-3 font-semibold">₹{Number(b.totalAmount).toLocaleString()}</td>
                    <td className="py-3"><StatusBadge status={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { to: '/dashboard/bookings', icon: FiCalendar, label: 'My Bookings', color: 'text-blue-600 bg-blue-50' },
          { to: '/dashboard/payments', icon: FiCreditCard, label: 'Payments', color: 'text-green-600 bg-green-50' },
          { to: '/dashboard/wishlist', icon: FiHeart, label: 'Wishlist', color: 'text-pink-600 bg-pink-50' },
          { to: '/dashboard/reviews', icon: FiStar, label: 'My Reviews', color: 'text-yellow-600 bg-yellow-50' },
        ].map(item => (
          <Link key={item.to} to={item.to}
            className="card p-5 flex flex-col items-center gap-3 hover:shadow-card-hover transition-shadow text-center">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${item.color}`}>
              <item.icon size={22} />
            </div>
            <span className="font-medium text-gray-800 text-sm">{item.label}</span>
          </Link>
        ))}
      </div>
    </DashboardLayout>
  );
};

export default UserDashboard;
