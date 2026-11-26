import React, { useEffect, useState } from 'react';
import { FiCreditCard } from 'react-icons/fi';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { userNavItems } from '../../utils/navItems';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { paymentService } from '../../services';
import toast from 'react-hot-toast';

const UserPayments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    setLoading(true);
    paymentService.getMyPayments({ page, size: 10 })
      .then(res => {
        setPayments(res.data.data?.content || []);
        setTotalPages(res.data.data?.totalPages || 0);
      })
      .catch(() => toast.error('Failed to load payments'))
      .finally(() => setLoading(false));
  }, [page]);

  return (
    <DashboardLayout navItems={userNavItems} title="Payment History">
      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : payments.length === 0 ? (
        <EmptyState icon={FiCreditCard} title="No payments yet" description="Your payment history will appear here after you complete bookings." />
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="table-header">Payment ID</th>
                <th className="table-header">Amount</th>
                <th className="table-header">Status</th>
                <th className="table-header">Razorpay ID</th>
                <th className="table-header">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {payments.map(p => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="table-cell font-mono text-xs text-gray-500">#{p.id}</td>
                  <td className="table-cell font-bold text-gray-900">₹{Number(p.amount).toLocaleString()}</td>
                  <td className="table-cell"><StatusBadge status={p.status} /></td>
                  <td className="table-cell font-mono text-xs text-gray-400">{p.razorpayPaymentId || '—'}</td>
                  <td className="table-cell text-gray-500">{new Date(p.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="p-4"><Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} /></div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default UserPayments;
