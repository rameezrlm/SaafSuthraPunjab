import React, { useEffect, useState } from 'react';
import { ShieldAlert, Check, Trash2 } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import { useConfirm } from '../../contexts/ConfirmContext.jsx';

function cx(...xs) {
  return xs.filter(Boolean).join(' ');
}

export function AdminReportsPage() {
  const { admin } = useAppData();
  const { pushToast } = useToast();
  const { confirm } = useConfirm();
  const [loading, setLoading] = useState(true);
  const [reports, setReports] = useState([]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    admin
      .reports()
      .then((data) => alive && setReports(data))
      .catch(() => alive && setReports([]))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [admin]);

  const handleResolve = async (reportId) => {
    try {
      await admin.resolveReport(reportId, 'resolve');
      setReports((prev) =>
        prev.map((r) => (r._id === reportId ? { ...r, status: 'resolved' } : r))
      );
      pushToast({ type: 'success', title: 'Report Resolved', message: 'Report marked as resolved.' });
    } catch (err) {
      pushToast({ type: 'error', title: 'Action Failed', message: err.message });
    }
  };

  const handleDeleteUser = async (reportId, userName) => {
    const isConfirmed = await confirm({
      title: 'Delete Reported User',
      message: `Are you sure you want to delete ${userName} and resolve this report? All their products, reviews, and profile data will be permanently removed.`
    });
    if (!isConfirmed) return;
    try {
      await admin.resolveReport(reportId, 'delete_user');
      setReports((prev) =>
        prev.map((r) => (r._id === reportId ? { ...r, status: 'resolved' } : r))
      );
      pushToast({ type: 'success', title: 'User Deleted', message: 'User has been removed and report resolved.' });
    } catch (err) {
      pushToast({ type: 'error', title: 'Action Failed', message: err.message });
    }
  };

  if (loading) return <Skeleton className="h-[520px] w-full" />;

  return (
    <div className="space-y-5">
      <header className="rounded-lg border border-[#e8e8e8] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-6">
        <div className="font-bold tracking-tight text-xl flex items-center gap-2">
          <ShieldAlert className="h-6 w-6 text-rose-500" />
          User Reports
        </div>
        <div className="mt-1 text-sm text-[#6e6e6e]">Review user reports and take necessary actions against reported users.</div>
      </header>

      <section className="rounded-lg border border-[#e8e8e8] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)] overflow-hidden">
        <div className="overflow-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-[#fafafa] text-[#6e6e6e]">
              <tr>
                <th className="text-left font-semibold px-5 py-3">Reported User</th>
                <th className="text-left font-semibold px-5 py-3">Reported By</th>
                <th className="text-left font-semibold px-5 py-3">Reason & Details</th>
                <th className="text-left font-semibold px-5 py-3">Status</th>
                <th className="text-right font-semibold px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((r) => (
                <tr key={r._id} className="border-t border-[#e8e8e8]">
                  <td className="px-5 py-4">
                    {r.reportedUser ? (
                      <div className="min-w-0">
                        <div className="font-semibold text-rose-900">{r.reportedUser.name}</div>
                        <div className="text-xs text-[#999]">{r.reportedUser.email}</div>
                      </div>
                    ) : (
                      <div className="text-[#bbb] italic">User Deleted</div>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    {r.reporter ? (
                      <>
                        <div className="font-medium text-[#444]">{r.reporter.name}</div>
                        <div className="text-xs text-[#999]">{r.reporter.email}</div>
                      </>
                    ) : (
                      <div className="text-[#bbb] italic">Unknown</div>
                    )}
                  </td>
                  <td className="px-5 py-4 max-w-[250px]">
                    <div className="font-medium text-[#002f34]">{r.reason}</div>
                    {r.details && <div className="text-xs text-[#999] mt-1 line-clamp-2">{r.details}</div>}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={cx(
                        'px-2 py-1 rounded-md text-xs font-semibold',
                        r.status === 'resolved'
                          ? 'bg-[#f0fdf7] text-[#002f34]'
                          : 'bg-amber-500/10 text-amber-900'
                      )}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      {r.status !== 'resolved' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleResolve(r._id)}
                            className="h-9 px-3 rounded-md border border-emerald-600 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-[0_1px_3px_rgba(0,0,0,0.08)] transition inline-flex items-center gap-1.5"
                          >
                            <Check className="h-3.5 w-3.5" />
                            Resolve
                          </button>
                          {r.reportedUser && (
                            <button
                              type="button"
                              onClick={() => handleDeleteUser(r._id, r.reportedUser.name)}
                              className="h-9 px-3 rounded-md border border-rose-200 bg-rose-50/80 hover:bg-rose-100 text-rose-900 font-semibold transition inline-flex items-center gap-1.5"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Delete User
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {!reports.length ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-[#6e6e6e]">
                    No reports found.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
