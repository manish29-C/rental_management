import React, { useEffect, useState, useCallback } from 'react';
import { FiHome, FiCheck, FiX, FiEye, FiSearch } from 'react-icons/fi';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { adminNavItems } from '../../utils/navItems';
import { propertyService } from '../../services';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import toast from 'react-hot-toast';

const STATUS_TABS = ['ALL', 'PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'SUSPENDED'];

const AdminProperties = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('PENDING_APPROVAL');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [modal, setModal] = useState({ open: false, type: '', property: null, note: '' });

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, size: 10 };
      if (tab !== 'ALL') params.status = tab;
      const res = await propertyService.getAllPropertiesAdmin(params);
      const data = res.data.data;
      setProperties(data.content || data || []);
      setTotalPages(data.totalPages || 1);
    } catch {
      toast.error('Failed to load properties');
    } finally {
      setLoading(false);
    }
  }, [tab, page]);

  useEffect(() => { fetchProperties(); }, [fetchProperties]);

  const handleAction = async () => {
    const { type, property, note } = modal;
    try {
      if (type === 'approve') {
        await propertyService.approveProperty(property.id);
        toast.success('Property approved!');
      } else {
        await propertyService.rejectProperty(property.id, { note });
        toast.success('Property rejected.');
      }
      setModal({ open: false, type: '', property: null, note: '' });
      fetchProperties();
    } catch {
      toast.error('Action failed');
    }
  };

  const statusBadge = (status) => {
    const map = {
      APPROVED: 'badge-success',
      PENDING_APPROVAL: 'badge-warning',
      REJECTED: 'badge-danger',
      SUSPENDED: 'badge-gray',
    };
    return <span className={`badge ${map[status] || 'badge-gray'}`}>{status?.replace('_', ' ')}</span>;
  };

  return (
    <DashboardLayout navItems={adminNavItems} title="Property Management">
      <div className="space-y-5">
        <div>
          <h1 className="page-title">Property Management</h1>
          <p className="text-sm text-gray-500">Review, approve, or reject property listings</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-gray-200 overflow-x-auto">
          {STATUS_TABS.map(t => (
            <button
              key={t}
              onClick={() => { setTab(t); setPage(0); }}
              className={`px-4 py-2 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                tab === t ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {t.replace('_', ' ')}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => <div key={i} className="card h-48 animate-pulse bg-gray-100" />)}
          </div>
        ) : properties.length === 0 ? (
          <EmptyState icon={FiHome} title="No properties found" message="No properties match this filter." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {properties.map(p => (
              <div key={p.id} className="card overflow-hidden">
                <div className="relative h-40">
                  <img
                    src={p.images?.[0]?.url || 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=600'}
                    className="w-full h-full object-cover"
                    alt={p.title}
                  />
                  <div className="absolute top-2 right-2">{statusBadge(p.status)}</div>
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 truncate">{p.title}</h3>
                  <p className="text-sm text-gray-500 truncate">{p.address}, {p.city}</p>
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-sm text-gray-600">Host: {p.host?.firstName} {p.host?.lastName}</p>
                    <p className="font-semibold text-blue-600">₹{p.pricePerNight}/night</p>
                  </div>
                  <div className="flex items-center gap-2 mt-3">
                    {p.status === 'PENDING_APPROVAL' && (
                      <>
                        <button
                          onClick={() => setModal({ open: true, type: 'approve', property: p, note: '' })}
                          className="btn-success flex items-center gap-1.5 text-sm py-1.5 px-3"
                        >
                          <FiCheck size={15} /> Approve
                        </button>
                        <button
                          onClick={() => setModal({ open: true, type: 'reject', property: p, note: '' })}
                          className="btn-danger flex items-center gap-1.5 text-sm py-1.5 px-3"
                        >
                          <FiX size={15} /> Reject
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      {/* Action Modal */}
      {modal.open && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-lg font-bold text-gray-900 mb-2">
              {modal.type === 'approve' ? 'Approve Property' : 'Reject Property'}
            </h3>
            <p className="text-gray-600 text-sm mb-4">
              {modal.type === 'approve'
                ? `Approve "${modal.property?.title}" and make it live on the platform?`
                : `Reject "${modal.property?.title}". The host will be notified.`}
            </p>
            {modal.type === 'reject' && (
              <div className="mb-4">
                <label className="form-label">Rejection Note (optional)</label>
                <textarea
                  rows={3}
                  className="input-field resize-none"
                  placeholder="Explain why the property is rejected..."
                  value={modal.note}
                  onChange={e => setModal(m => ({ ...m, note: e.target.value }))}
                />
              </div>
            )}
            <div className="flex gap-3 justify-end">
              <button onClick={() => setModal({ open: false, type: '', property: null, note: '' })} className="btn-secondary">
                Cancel
              </button>
              <button
                onClick={handleAction}
                className={modal.type === 'approve' ? 'btn-success' : 'btn-danger'}
              >
                {modal.type === 'approve' ? 'Approve' : 'Reject'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default AdminProperties;
