import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FiGrid, FiCalendar, FiStar, FiPlusCircle, FiClock, FiCheck, FiX } from 'react-icons/fi';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { hostNavItems } from '../../utils/navItems';
import StatusBadge from '../../components/common/StatusBadge';
import { propertyService, bookingService } from '../../services';

const HostDashboard = () => {
  const { user } = useSelector(s => s.auth);
  const [properties, setProperties] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      propertyService.getMyProperties({ size: 5 }),
      bookingService.getHostBookings({ size: 5 }),
    ]).then(([pRes, bRes]) => {
      setProperties(pRes.data.data?.content || []);
      setBookings(bRes.data.data?.content || []);
    }).finally(() => setLoading(false));
  }, []);

  const pending = bookings.filter(b => b.status === 'PENDING').length;
  const confirmed = bookings.filter(b => b.status === 'CONFIRMED').length;
  const totalRevenue = bookings
    .filter(b => b.payment?.status === 'SUCCESS')
    .reduce((acc, b) => acc + Number(b.totalAmount || 0), 0);

  const stats = [
    { label: 'Total Properties', value: properties.length, icon: FiGrid, color: 'bg-blue-500' },
    { label: 'Total Bookings', value: bookings.length, icon: FiCalendar, color: 'bg-purple-500' },
    { label: 'Pending Requests', value: pending, icon: FiClock, color: 'bg-yellow-500' },
    { label: 'Revenue Earned', value: `₹${totalRevenue.toLocaleString()}`, icon: FiCheck, color: 'bg-green-500' },
  ];

  return (
    <DashboardLayout navItems={hostNavItems} title="Host Dashboard">
      <div className="bg-gradient-brand rounded-2xl p-6 text-white mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Welcome, {user?.firstName}! 🏠</h2>
          <p className="text-white/80 mt-1">Manage your properties and bookings from here.</p>
        </div>
        <Link to="/host/properties/new" className="bg-white text-brand-blue font-bold px-5 py-2.5 rounded-xl hover:shadow-lg transition-all flex items-center gap-2 text-sm flex-shrink-0">
          <FiPlusCircle size={16} /> New Property
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map(s => (
          <div key={s.label} className="card p-5 flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${s.color} flex-shrink-0`}>
              <s.icon size={20} className="text-white" />
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900">{s.value}</p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Properties */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title">My Properties</h3>
            <Link to="/host/properties" className="text-sm text-brand-blue font-medium hover:underline">View all →</Link>
          </div>
          {properties.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-400 text-sm mb-3">No properties listed yet.</p>
              <Link to="/host/properties/new" className="btn-primary text-sm py-2">List Your First Property</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {properties.map(p => (
                <div key={p.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <div className="w-12 h-10 rounded-lg overflow-hidden bg-gray-200 flex-shrink-0">
                    {p.images?.[0]?.imageUrl && <img src={p.images[0].imageUrl} className="w-full h-full object-cover" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 text-sm truncate">{p.title}</p>
                    <p className="text-xs text-gray-500">{p.city}</p>
                  </div>
                  <StatusBadge status={p.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Bookings */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title">Recent Bookings</h3>
            <Link to="/host/bookings" className="text-sm text-brand-blue font-medium hover:underline">View all →</Link>
          </div>
          {bookings.length === 0 ? (
            <p className="text-gray-400 text-sm py-8 text-center">No booking requests yet.</p>
          ) : (
            <div className="space-y-3">
              {bookings.map(b => (
                <div key={b.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 text-sm truncate">{b.user?.firstName} {b.user?.lastName}</p>
                    <p className="text-xs text-gray-500 truncate">{b.property?.title} · {b.checkInDate}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-sm font-bold text-gray-900">₹{Number(b.totalAmount).toLocaleString()}</span>
                    <StatusBadge status={b.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default HostDashboard;
