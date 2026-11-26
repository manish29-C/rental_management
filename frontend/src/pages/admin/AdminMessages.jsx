import React, { useEffect, useState, useCallback } from 'react';
import { FiMail, FiClock, FiUser } from 'react-icons/fi';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { adminNavItems } from '../../utils/navItems';
import { contactService } from '../../services';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import toast from 'react-hot-toast';

const AdminMessages = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [expanded, setExpanded] = useState(null);

  const fetchMessages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await contactService.getAll({ page, size: 15 });
      const data = res.data.data;
      setMessages(data.content || data || []);
      setTotalPages(data.totalPages || 1);
    } catch {
      toast.error('Failed to load messages');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { fetchMessages(); }, [fetchMessages]);

  return (
    <DashboardLayout navItems={adminNavItems} title="Contact Messages">
      <div className="space-y-5">
        <div>
          <h1 className="page-title">Contact Messages</h1>
          <p className="text-sm text-gray-500">View all messages submitted through the contact form</p>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => <div key={i} className="card h-20 animate-pulse bg-gray-100" />)}
          </div>
        ) : messages.length === 0 ? (
          <EmptyState icon={FiMail} title="No messages" message="No contact messages have been received yet." />
        ) : (
          <div className="space-y-3">
            {messages.map(m => (
              <div key={m.id} className="card p-5 cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => setExpanded(expanded === m.id ? null : m.id)}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-linear-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                      {m.name?.[0]?.toUpperCase() || <FiUser size={16} />}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-900">{m.name}</p>
                      <p className="text-sm text-gray-500">{m.email}</p>
                      <p className="text-sm font-medium text-gray-700 mt-1">{m.subject}</p>
                      {expanded === m.id && (
                        <p className="text-sm text-gray-600 mt-2 leading-relaxed whitespace-pre-wrap">{m.message}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    <div className="flex items-center gap-1 text-xs text-gray-400">
                      <FiClock size={12} />
                      {m.createdAt && new Date(m.createdAt).toLocaleDateString()}
                    </div>
                    <span className="text-xs text-blue-500">
                      {expanded === m.id ? 'Collapse ▲' : 'Read more ▼'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </div>
    </DashboardLayout>
  );
};

export default AdminMessages;
