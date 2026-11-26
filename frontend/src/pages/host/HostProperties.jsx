import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiPlus, FiEdit, FiTrash2, FiImage, FiEye } from 'react-icons/fi';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { hostNavItems } from '../../utils/navItems';
import StatusBadge from '../../components/common/StatusBadge';
import ConfirmModal from '../../components/common/ConfirmModal';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { propertyService } from '../../services';
import toast from 'react-hot-toast';

const FALLBACK = 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=400&q=60';

const HostProperties = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [deleteModal, setDeleteModal] = useState({ open: false, id: null });

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const res = await propertyService.getMyProperties({ page, size: 10 });
      setProperties(res.data.data?.content || []);
      setTotalPages(res.data.data?.totalPages || 0);
    } catch { toast.error('Failed to load properties'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchProperties(); }, [page]);

  const handleDelete = async () => {
    try {
      await propertyService.delete(deleteModal.id);
      toast.success('Property deleted');
      setDeleteModal({ open: false, id: null });
      fetchProperties();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <DashboardLayout navItems={hostNavItems} title="My Properties">
      <div className="flex justify-end mb-4">
        <Link to="/host/properties/new" className="btn-primary flex items-center gap-2">
          <FiPlus size={16} /> Add New Property
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : properties.length === 0 ? (
        <EmptyState
          icon={FiImage}
          title="No properties yet"
          description="Start listing your properties to earn income and host guests."
          action={<Link to="/host/properties/new" className="btn-primary flex items-center gap-2"><FiPlus size={16} /> Add Property</Link>}
        />
      ) : (
        <div className="space-y-4">
          {properties.map(p => (
            <div key={p.id} className="card p-4 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="w-full sm:w-28 h-20 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                <img
                  src={p.images?.find(i => i.isPrimary)?.imageUrl || p.images?.[0]?.imageUrl || FALLBACK}
                  className="w-full h-full object-cover"
                  onError={e => { e.target.src = FALLBACK; }}
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <p className="font-semibold text-gray-900 truncate">{p.title}</p>
                  <StatusBadge status={p.status} />
                </div>
                <p className="text-sm text-gray-500">{p.city}, {p.state} · ₹{Number(p.pricePerNight).toLocaleString()}/night</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {p.maxGuests} guests · {p.bedrooms} bed · {p.bathrooms} bath ·
                  <span className={p.isAvailable ? ' text-green-600 font-medium' : ' text-red-500 font-medium'}>
                    {p.isAvailable ? ' Available' : ' Unavailable'}
                  </span>
                </p>
                {p.adminNote && <p className="text-xs text-orange-600 mt-1 italic">Admin note: {p.adminNote}</p>}
              </div>

              <div className="flex gap-2 flex-shrink-0">
                <Link to={`/properties/${p.id}`} className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-600" title="View">
                  <FiEye size={16} />
                </Link>
                <Link to={`/host/properties/${p.id}/edit`} className="p-2 rounded-lg border border-brand-blue text-brand-blue hover:bg-blue-50" title="Edit">
                  <FiEdit size={16} />
                </Link>
                <button onClick={() => setDeleteModal({ open: true, id: p.id })}
                  className="p-2 rounded-lg border border-red-300 text-red-500 hover:bg-red-50" title="Delete">
                  <FiTrash2 size={16} />
                </button>
              </div>
            </div>
          ))}
          <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      )}

      <ConfirmModal
        isOpen={deleteModal.open}
        title="Delete Property"
        message="Are you sure you want to delete this property? All associated images and data will be permanently removed."
        confirmText="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteModal({ open: false, id: null })}
      />
    </DashboardLayout>
  );
};

export default HostProperties;
