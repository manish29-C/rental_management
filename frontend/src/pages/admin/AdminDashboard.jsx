import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiUsers, FiHome, FiCalendar, FiDollarSign,
  FiAlertCircle, FiStar, FiCheckCircle, FiClock,
  FiTrendingUp, FiShield
} from 'react-icons/fi';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { adminNavItems } from '../../utils/navItems';
import { userService } from '../../services';
import toast from 'react-hot-toast';

const StatCard = ({ label, value, icon: Icon, color, sub }) => (
  <div className="card p-5 flex items-center gap-4">
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
      <Icon size={22} className="text-white" />
    </div>
    <div>
      <p className="text-2xl font-bold text-gray-900">{value ?? '—'}</p>
      <p className="text-sm text-gray-500">{label}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  </div>
);

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    userService.getAdminStats()
      .then(res => setStats(res.data.data))
      .catch(() => toast.error('Failed to load stats'))
      .finally(() => setLoading(false));
  }, []);

  const statCards = stats ? [
    { label: 'Total Users', value: stats.totalUsers, icon: FiUsers, color: 'bg-blue-500', sub: `${stats.totalHosts} hosts` },
    { label: 'Total Properties', value: stats.totalProperties, icon: FiHome, color: 'bg-purple-500', sub: `${stats.approvedProperties} approved` },
    { label: 'Total Bookings', value: stats.totalBookings, icon: FiCalendar, color: 'bg-green-500', sub: `${stats.pendingBookings} pending` },
    { label: 'Total Revenue', value: `₹${(stats.totalRevenue || 0).toLocaleString()}`, icon: FiDollarSign, color: 'bg-yellow-500', sub: `${stats.completedBookings} completed` },
    { label: 'Pending Approval', value: stats.pendingProperties, icon: FiClock, color: 'bg-orange-500', sub: 'Properties awaiting review' },
    { label: 'Pending Reports', value: stats.pendingReports, icon: FiAlertCircle, color: 'bg-red-500', sub: 'Need attention' },
    { label: 'Total Reviews', value: stats.totalReviews, icon: FiStar, color: 'bg-indigo-500' },
    { label: 'Total Payments', value: stats.totalPayments, icon: FiTrendingUp, color: 'bg-teal-500' },
  ] : [];

  return (
    <DashboardLayout navItems={adminNavItems} title="Admin Dashboard">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-linear-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
            <FiShield className="text-white" size={20} />
          </div>
          <div>
            <h1 className="page-title">Platform Overview</h1>
            <p className="text-sm text-gray-500">Monitor and manage all platform activities</p>
          </div>
        </div>

        {/* Stats Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="card p-5 h-24 animate-pulse bg-gray-100" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {statCards.map((card, i) => <StatCard key={i} {...card} />)}
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link to="/admin/properties" className="card p-5 hover:shadow-lg transition-shadow group">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-800">Property Approvals</h3>
              <span className="badge-warning">{stats?.pendingProperties || 0} pending</span>
            </div>
            <p className="text-sm text-gray-500">Review and approve new property listings submitted by hosts.</p>
            <p className="text-brand-blue text-sm mt-3 font-medium group-hover:underline">Review now →</p>
          </Link>

          <Link to="/admin/reports" className="card p-5 hover:shadow-lg transition-shadow group">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-800">Report Queue</h3>
              <span className="badge-danger">{stats?.pendingReports || 0} pending</span>
            </div>
            <p className="text-sm text-gray-500">Handle reports submitted by users about properties, reviews, and users.</p>
            <p className="text-brand-blue text-sm mt-3 font-medium group-hover:underline">Handle reports →</p>
          </Link>

          <Link to="/admin/users" className="card p-5 hover:shadow-lg transition-shadow group">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-800">User Management</h3>
              <span className="badge-info">{stats?.totalUsers || 0} total</span>
            </div>
            <p className="text-sm text-gray-500">Manage user accounts, roles, and account statuses on the platform.</p>
            <p className="text-brand-blue text-sm mt-3 font-medium group-hover:underline">Manage users →</p>
          </Link>
        </div>

        {/* Summary Stats */}
        {stats && (
          <div className="card p-6">
            <h2 className="section-title mb-4">Platform Health</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-green-600">{stats.approvedProperties}</p>
                <p className="text-sm text-gray-500 mt-1">Live Listings</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-blue-600">{stats.totalHosts}</p>
                <p className="text-sm text-gray-500 mt-1">Active Hosts</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-purple-600">{stats.completedBookings}</p>
                <p className="text-sm text-gray-500 mt-1">Completed Stays</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-yellow-600">
                  ₹{((stats.totalRevenue || 0) / 1000).toFixed(1)}K
                </p>
                <p className="text-sm text-gray-500 mt-1">Total Revenue</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
