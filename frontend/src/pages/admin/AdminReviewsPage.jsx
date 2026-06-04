import React, { useEffect, useMemo, useState } from 'react';
import { Search, Star, Trash2, User } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import { useConfirm } from '../../contexts/ConfirmContext.jsx';

function cx(...xs) {
  return xs.filter(Boolean).join(' ');
}

function StarRating({ value = 0 }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={cx(
            'h-3.5 w-3.5',
            i < value ? 'fill-amber-400 text-amber-400' : 'fill-slate-200 text-slate-200'
          )}
        />
      ))}
    </div>
  );
}

export function AdminReviewsPage() {
  const { admin } = useAppData();
  const { pushToast } = useToast();
  const { confirm } = useConfirm();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);
  const [q, setQ] = useState('');

  useEffect(() => {
    let alive = true;
    setLoading(true);
    admin
      .reviews()
      .then((r) => alive && setItems(r))
      .catch(() => alive && setItems([]))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [admin]);

  const filtered = useMemo(() => {
    if (!q) return items;
    return items.filter(
      (r) =>
        (r.user?.name || '').toLowerCase().includes(q.toLowerCase()) ||
        (r.product?.title || '').toLowerCase().includes(q.toLowerCase()) ||
        (r.comment || '').toLowerCase().includes(q.toLowerCase())
    );
  }, [items, q]);

  const handleDelete = async (r) => {
    const targetId = r._id || r.id;
    const isConfirmed = await confirm({
      title: 'Delete Review',
      message: `Are you sure you want to delete the review by "${r.user?.name || 'Unknown'}"? This action cannot be undone.`
    });
    if (!isConfirmed) return;
    try {
      await admin.deleteReview(targetId);
      setItems((prev) => prev.filter((item) => (item._id || item.id) !== targetId));
      pushToast({ type: 'success', title: 'Review Deleted', message: 'The review has been removed.' });
    } catch (err) {
      pushToast({ type: 'error', title: 'Action Failed', message: err.message });
    }
  };

  if (loading) return <Skeleton className="h-[520px] w-full" />;

  return (
    <div className="space-y-5">
      <header className="rounded-lg border border-[#e8e8e8] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-6">
        <div className="font-bold tracking-tight text-xl">Manage reviews</div>
        <div className="mt-1 text-sm text-[#6e6e6e]">Moderate user-generated reviews on listings.</div>
        <div className="mt-4 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#999]" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by user, product, or comment"
            className="w-full h-11 rounded-md pl-9 pr-3 border border-[#e8e8e8] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#23b26d]/20"
          />
        </div>
      </header>

      <section className="rounded-lg border border-[#e8e8e8] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)] overflow-hidden">
        <div className="overflow-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-[#fafafa] text-[#6e6e6e]">
              <tr>
                <th className="text-left font-semibold px-5 py-3">Reviewer</th>
                <th className="text-left font-semibold px-5 py-3">Product</th>
                <th className="text-left font-semibold px-5 py-3">Rating</th>
                <th className="text-left font-semibold px-5 py-3">Comment</th>
                <th className="text-right font-semibold px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r._id || r.id} className="border-t border-[#e8e8e8]">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                        <User className="h-4 w-4 text-[#23b26d]" />
                      </div>
                      <div className="font-semibold text-[#002f34]">{r.user?.name || 'Unknown'}</div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="font-medium text-[#444] max-w-[160px] truncate">
                      {r.product?.title || 'Unknown listing'}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <StarRating value={r.rating} />
                    <div className="text-xs text-[#999] mt-0.5">{r.rating}/5</div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="text-[#6e6e6e] max-w-[220px] truncate">{r.comment || '—'}</div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleDelete(r)}
                        className="h-10 px-3 rounded-md border border-rose-200 bg-rose-50/80 text-rose-900 font-semibold hover:-translate-y-0.5 transition inline-flex items-center gap-2"
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!filtered.length ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-[#6e6e6e]">
                    No reviews found.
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
