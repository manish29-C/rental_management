import React, { useEffect, useState, useCallback } from 'react';
import { FiCalendar, FiFilter } from 'react-icons/fi';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { adminNavItems } from '../../utils/navItems';
import { bookingService } from '../../services';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import StatusBadge from '../../components/common/StatusBadge';
import toast from 'react-hot-toast';

const STATUS_TABS = ['ALL', 'PENDING', 'CONFIRMED', 'REJECTED', 'CANCELLED', 'COMPLETED'];

const AdminBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('ALL');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, size: 15 };
      if (tab !== 'ALL') params.status = tab;
      const res = await bookingService.getAllBookingsAdmin(params);
      const data = res.data.data;
      setBookings(data.content || data || []);
      setTotalPages(data.totalPages || 1);
    } catch {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  }, [tab, page]);

  useEffect(() => { fetchBookings(); }, [fetchBookings]);

  const statusColor = (s) => {
    const map = {
      PENDING: 'badge-warning',
      CONFIRMED: 'badge-info',
      REJECTED: 'badge-danger',
      CANCELLED: 'badge-gray',
      COMPLETED: 'badge-success',
    };
    return map[s] || 'badge-gray';
  };

  return (
    <DashboardLayout navItems={adminNavItems} title="Bookings Management">
      <div className="space-y-5">
        <div>
          <h1 className="page-title">All Bookings</h1>
          <p className="text-sm text-gray-500">Monitor all property bookings across the platform</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-gray-200 overflow-x-auto">
          {STATUS_TABS.map(t => (
            <button
              key={t}
              onClick={() => { setTab(t); setPage(0); }}
              className={`px-4 py-2 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                tab === t ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="card overflow-hidden">
            {[...Array(6)].map((_, i) => <div key={i} className="h-16 border-b border-gray-100 animate-pulse bg-gray-50" />)}
          </div>
        ) : bookings.length === 0 ? (
          <EmptyState icon={FiCalendar} title="No bookings found" message="No bookings match this filter." />
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px]">
                <thead>
                  <tr>
                    <th className="table-header">ID</th>
                    <th className="table-header">Property</th>
                    <th className="table-header">Guest</th>
                    <th className="table-header">Dates</th>
                    <th className="table-header">Amount</th>
                    <th className="table-header">Status</th>
                    <th className="table-header">Booked On</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {bookings.map(b => (
                    <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                      <td className="table-cell text-gray-400 text-xs font-mono">#{b.id}</td>
                      <td className="table-cell">
                        <p className="font-medium text-gray-900 truncate max-w-[180px]">{b.propertyTitle || b.property?.title}</p>
                        <p className="text-xs text-gray-400">{b.property?.city}</p>
                      </td>
                      <td className="table-cell">
                        <p className="text-gray-900">{b.userFirstName} {b.userLastName}</p>
                        <p className="text-xs text-gray-400">{b.userEmail}</p>
                      </td>
                      <td className="table-cell text-sm text-gray-600">
                        {b.checkInDate && new Date(b.checkInDate).toLocaleDateString()}
                        {' — '}
                        {b.checkOutDate && new Date(b.checkOutDate).toLocaleDateString()}
                      </td>
                      <td className="table-cell font-semibold text-gray-900">
                        ₹{(b.totalAmount || 0).toLocaleString()}
                      </td>
                      <td className="table-cell">
                        <span className={`badge ${statusColor(b.status)}`}>{b.status}</span>
                      </td>
                      <td className="table-cell text-gray-400 text-xs">
                        {b.createdAt && new Date(b.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </div>
    </DashboardLayout>
  );
};

export default AdminBookings;
