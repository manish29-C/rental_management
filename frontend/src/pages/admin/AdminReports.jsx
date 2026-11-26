import React, { useEffect, useState, useCallback } from 'react';
import { FiAlertCircle, FiCheckCircle, FiXCircle, FiEye } from 'react-icons/fi';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { adminNavItems } from '../../utils/navItems';
import { reportService } from '../../services';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import toast from 'react-hot-toast';

const STATUS_TABS = ['PENDING', 'UNDER_REVIEW', 'RESOLVED', 'DISMISSED'];

const AdminReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('PENDING');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [modal, setModal] = useState({ open: false, type: '', report: null, note: '' });

  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const res = await reportService.getAllReports({ status: tab, page, size: 10 });
      const data = res.data.data;
      setReports(data.content || data || []);
      setTotalPages(data.totalPages || 1);
    } catch {
      toast.error('Failed to load reports');
    } finally {
      setLoading(false);
    }
  }, [tab, page]);

  useEffect(() => { fetchReports(); }, [fetchReports]);

  const handleAction = async () => {
    const { type, report, note } = modal;
    try {
      if (type === 'resolve') {
        await reportService.resolveReport(report.id, { note, action: note });
        toast.success('Report resolved');
      } else {
        await reportService.dismissReport(report.id, { note });
        toast.success('Report dismissed');
      }
      setModal({ open: false, type: '', report: null, note: '' });
      fetchReports();
    } catch {
      toast.error('Action failed');
    }
  };

  const typeBadge = (type) => {
    const map = { PROPERTY: 'badge-info', USER: 'badge-purple', REVIEW: 'badge-warning', COMMENT: 'badge-gray' };
    return <span className={`badge ${map[type] || 'badge-gray'}`}>{type}</span>;
  };

  const statusBadge = (status) => {
    const map = { PENDING: 'badge-warning', UNDER_REVIEW: 'badge-info', RESOLVED: 'badge-success', DISMISSED: 'badge-gray' };
    return <span className={`badge ${map[status] || 'badge-gray'}`}>{status?.replace('_', ' ')}</span>;
  };

  return (
    <DashboardLayout navItems={adminNavItems} title="Report Management">
      <div className="space-y-5">
        <div>
          <h1 className="page-title">Report Management</h1>
          <p className="text-sm text-gray-500">Review and act on user-submitted reports</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-gray-200">
          {STATUS_TABS.map(t => (
            <button
              key={t}
              onClick={() => { setTab(t); setPage(0); }}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                tab === t ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {t.replace('_', ' ')}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => <div key={i} className="card h-24 animate-pulse bg-gray-100" />)}
          </div>
        ) : reports.length === 0 ? (
          <EmptyState
            icon={FiAlertCircle}
            title="No reports"
            message={`No ${tab.toLowerCase().replace('_', ' ')} reports at this time.`}
          />
        ) : (
          <div className="space-y-3">
            {reports.map(r => (
              <div key={r.id} className="card p-5">
                <div className="flex flex-col sm:flex-row sm:items-start gap-3 justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      {typeBadge(r.reportType)}
                      {statusBadge(r.status)}
                      <span className="text-xs text-gray-400">
                        #{r.id} · {r.createdAt && new Date(r.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="font-semibold text-gray-900">{r.reason}</p>
                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">{r.description}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                      <span>Reporter: {r.reporterName || r.reporter?.firstName}</span>
                      {r.reportedPropertyTitle && <span>Property: {r.reportedPropertyTitle}</span>}
                      {r.reportedUserName && <span>User: {r.reportedUserName}</span>}
                    </div>
                  </div>
                  {r.status === 'PENDING' || r.status === 'UNDER_REVIEW' ? (
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => setModal({ open: true, type: 'resolve', report: r, note: '' })}
                        className="flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-lg bg-green-50 text-green-700 hover:bg-green-100"
                      >
                        <FiCheckCircle size={15} /> Resolve
                      </button>
                      <button
                        onClick={() => setModal({ open: true, type: 'dismiss', report: r, note: '' })}
                        className="flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200"
                      >
                        <FiXCircle size={15} /> Dismiss
                      </button>
                    </div>
                  ) : (
                    <div className="text-sm text-gray-400">
                      {r.adminNote && <p className="italic">"{r.adminNote}"</p>}
                    </div>
                  )}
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
              {modal.type === 'resolve' ? 'Resolve Report' : 'Dismiss Report'}
            </h3>
            <p className="text-gray-600 text-sm mb-4">
              {modal.type === 'resolve'
                ? 'Mark this report as resolved and describe the action taken.'
                : 'Dismiss this report as invalid or not actionable.'}
            </p>
            <div className="mb-4">
              <label className="form-label">Admin Note</label>
              <textarea
                rows={3}
                className="input-field resize-none"
                placeholder="Describe the action taken or reason for dismissal..."
                value={modal.note}
                onChange={e => setModal(m => ({ ...m, note: e.target.value }))}
              />
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setModal({ open: false, type: '', report: null, note: '' })} className="btn-secondary">
                Cancel
              </button>
              <button
                onClick={handleAction}
                className={modal.type === 'resolve' ? 'btn-success' : 'btn-secondary'}
              >
                {modal.type === 'resolve' ? 'Resolve' : 'Dismiss'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default AdminReports;
