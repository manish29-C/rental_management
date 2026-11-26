import React, { useEffect, useState, useCallback } from 'react';
import { FiSearch, FiToggleLeft, FiToggleRight, FiUser, FiHome, FiMail } from 'react-icons/fi';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { adminNavItems } from '../../utils/navItems';
import { userService } from '../../services';
import StatusBadge from '../../components/common/StatusBadge';
import Pagination from '../../components/common/Pagination';
import EmptyState from '../../components/common/EmptyState';
import ConfirmModal from '../../components/common/ConfirmModal';
import toast from 'react-hot-toast';

const TAB_FILTERS = ['ALL', 'ROLE_USER', 'ROLE_HOST'];

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('ALL');
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [confirmModal, setConfirmModal] = useState({ open: false, user: null });

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, size: 10 };
      if (tab !== 'ALL') params.role = tab;
      if (keyword) params.keyword = keyword;
      const res = await userService.getAllUsers(params);
      const data = res.data.data;
      setUsers(data.content || data || []);
      setTotalPages(data.totalPages || 1);
    } catch {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [tab, keyword, page]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleToggle = async () => {
    const u = confirmModal.user;
    if (!u) return;
    try {
      await userService.toggleUserStatus(u.id);
      toast.success(`User ${u.isActive ? 'suspended' : 'activated'} successfully`);
      setConfirmModal({ open: false, user: null });
      fetchUsers();
    } catch {
      toast.error('Action failed');
    }
  };

  const tabLabel = (t) => {
    if (t === 'ALL') return 'All';
    if (t === 'ROLE_USER') return 'Users';
    return 'Hosts';
  };

  return (
    <DashboardLayout navItems={adminNavItems} title="User Management">
      <div className="space-y-5">
        {/* Header + Search */}
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div>
            <h1 className="page-title">User Management</h1>
            <p className="text-sm text-gray-500">View and manage all registered users and hosts</p>
          </div>
          <div className="relative w-full sm:w-72">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={keyword}
              onChange={e => { setKeyword(e.target.value); setPage(0); }}
              className="input-field pl-9 text-sm"
            />
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-gray-200">
          {TAB_FILTERS.map(t => (
            <button
              key={t}
              onClick={() => { setTab(t); setPage(0); }}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                tab === t
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tabLabel(t)}
            </button>
          ))}
        </div>

        {/* Table */}
        {loading ? (
          <div className="card overflow-hidden">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 border-b border-gray-100 animate-pulse bg-gray-50" />
            ))}
          </div>
        ) : users.length === 0 ? (
          <EmptyState icon={FiUser} title="No users found" message="Try adjusting your search or filter." />
        ) : (
          <div className="card overflow-hidden">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="table-header">User</th>
                  <th className="table-header">Email</th>
                  <th className="table-header">Role</th>
                  <th className="table-header">Status</th>
                  <th className="table-header">Joined</th>
                  <th className="table-header">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                    <td className="table-cell">
                      <div className="flex items-center gap-3">
                        {u.profileImage ? (
                          <img src={u.profileImage} className="w-9 h-9 rounded-full object-cover" alt="" />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-linear-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-sm font-semibold">
                            {u.firstName?.[0]}{u.lastName?.[0]}
                          </div>
                        )}
                        <div>
                          <p className="font-medium text-gray-900">{u.firstName} {u.lastName}</p>
                          {u.businessName && <p className="text-xs text-gray-400">{u.businessName}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="table-cell text-gray-600">{u.email}</td>
                    <td className="table-cell">
                      <span className={`badge ${
                        u.role === 'ROLE_ADMIN' ? 'badge-purple' :
                        u.role === 'ROLE_HOST' ? 'badge-info' : 'badge-gray'
                      }`}>
                        {u.role?.replace('ROLE_', '')}
                      </span>
                    </td>
                    <td className="table-cell">
                      <span className={`badge ${u.isActive ? 'badge-success' : 'badge-danger'}`}>
                        {u.isActive ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td className="table-cell text-gray-500 text-xs">
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                    </td>
                    <td className="table-cell">
                      {u.role !== 'ROLE_ADMIN' && (
                        <button
                          onClick={() => setConfirmModal({ open: true, user: u })}
                          className={`flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-lg transition-colors ${
                            u.isActive
                              ? 'text-red-600 bg-red-50 hover:bg-red-100'
                              : 'text-green-600 bg-green-50 hover:bg-green-100'
                          }`}
                        >
                          {u.isActive ? <FiToggleRight size={16} /> : <FiToggleLeft size={16} />}
                          {u.isActive ? 'Suspend' : 'Activate'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      <ConfirmModal
        isOpen={confirmModal.open}
        onClose={() => setConfirmModal({ open: false, user: null })}
        onConfirm={handleToggle}
        title={confirmModal.user?.isActive ? 'Suspend User' : 'Activate User'}
        message={`Are you sure you want to ${confirmModal.user?.isActive ? 'suspend' : 'activate'} ${confirmModal.user?.firstName} ${confirmModal.user?.lastName}?`}
        confirmLabel={confirmModal.user?.isActive ? 'Suspend' : 'Activate'}
        confirmClass={confirmModal.user?.isActive ? 'btn-danger' : 'btn-success'}
      />
    </DashboardLayout>
  );
};

export default AdminUsers;
