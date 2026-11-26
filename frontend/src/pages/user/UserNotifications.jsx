import React, { useEffect, useState } from 'react';
import { FiBell, FiCheck, FiCheckCircle } from 'react-icons/fi';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { userNavItems, hostNavItems, adminNavItems } from '../../utils/navItems';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { notificationService } from '../../services';
import { useDispatch, useSelector } from 'react-redux';
import { setUnreadCount } from '../../store/slices/notificationSlice';
import toast from 'react-hot-toast';

const UserNotifications = () => {
  const { user } = useSelector(s => s.auth);
  const dispatch = useDispatch();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const navItems = user?.role === 'ROLE_ADMIN' ? adminNavItems : user?.role === 'ROLE_HOST' ? hostNavItems : userNavItems;

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await notificationService.getAll({ page, size: 20 });
      setNotifications(res.data.data?.content || []);
      setTotalPages(res.data.data?.totalPages || 0);
    } catch { toast.error('Failed to load notifications'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchNotifications(); }, [page]);

  const handleMarkRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
      const countRes = await notificationService.getUnreadCount();
      dispatch(setUnreadCount(countRes.data.data));
    } catch {}
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      dispatch(setUnreadCount(0));
      toast.success('All notifications marked as read');
    } catch {}
  };

  const unread = notifications.filter(n => !n.isRead);

  return (
    <DashboardLayout navItems={navItems} title="Notifications">
      <div className="max-w-2xl">
        {unread.length > 0 && (
          <div className="flex justify-end mb-4">
            <button onClick={handleMarkAllRead} className="text-sm text-brand-blue font-medium flex items-center gap-1.5 hover:underline">
              <FiCheckCircle size={15} /> Mark all as read
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
        ) : notifications.length === 0 ? (
          <EmptyState icon={FiBell} title="No notifications" description="You're all caught up! Important updates will appear here." />
        ) : (
          <div className="space-y-2">
            {notifications.map(n => (
              <div key={n.id}
                className={`card p-4 flex items-start gap-3 cursor-pointer transition-all ${!n.isRead ? 'border-l-4 border-brand-blue bg-blue-50/40' : ''}`}
                onClick={() => !n.isRead && handleMarkRead(n.id)}>
                <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${!n.isRead ? 'bg-brand-blue text-white' : 'bg-gray-100 text-gray-500'}`}>
                  <FiBell size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-semibold ${!n.isRead ? 'text-gray-900' : 'text-gray-600'}`}>{n.title}</p>
                  <p className="text-sm text-gray-500 mt-0.5 leading-relaxed">{n.message}</p>
                  <p className="text-xs text-gray-400 mt-1">{new Date(n.createdAt).toLocaleString()}</p>
                </div>
                {!n.isRead && (
                  <div className="w-2 h-2 bg-brand-blue rounded-full flex-shrink-0 mt-1.5" />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default UserNotifications;
