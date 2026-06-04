import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, MapPin } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { formatRelativeTime } from '../../utils/format.js';

function cx(...xs) {
  return xs.filter(Boolean).join(' ');
}

function statusBadge(status) {
  if (status === 'critical') return 'bg-red-50 text-red-700 border border-red-200';
  if (status === 'warning') return 'bg-amber-50 text-amber-700 border border-amber-200';
  return 'bg-[#f0fdf7] text-[#23b26d] border border-[#d1fae5]';
}

export function SmartBinsListPage() {
  const { smartBins } = useAppData();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    smartBins
      .list()
      .then((b) => alive && setItems(b))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [smartBins]);

  return (
    <div className="space-y-5">
      <header className="rounded-md border border-[#e8e8e8] bg-white shadow-sm p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-full bg-[#f0fdf7] border border-[#e8e8e8] flex items-center justify-center text-[#23b26d]">
            <Activity className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#002f34]">Smart bins monitoring</h1>
            <p className="mt-1 text-sm text-[#6e6e6e]">Fill levels, statuses, and last updated signals.</p>
          </div>
        </div>
      </header>

      <section className="rounded-md border border-[#e8e8e8] bg-white shadow-sm overflow-hidden">
        <div className="overflow-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-[#6e6e6e]">
              <tr>
                <th className="text-left font-semibold px-5 py-3">Bin</th>
                <th className="text-left font-semibold px-5 py-3">Location</th>
                <th className="text-left font-semibold px-5 py-3">Fill level</th>
                <th className="text-left font-semibold px-5 py-3">Status</th>
                <th className="text-left font-semibold px-5 py-3">Updated</th>
              </tr>
            </thead>
            <tbody>
              {(loading ? Array.from({ length: 3 }) : items).map((b, i) =>
                loading ? (
                  <tr key={i} className="border-t border-[#e8e8e8]">
                    <td className="px-5 py-4" colSpan={5}>
                      <Skeleton className="h-10 w-full" />
                    </td>
                  </tr>
                ) : (
                  <tr key={b.id} className="border-t border-[#e8e8e8] hover:bg-slate-50 transition">
                    <td className="px-5 py-4 font-semibold text-[#002f34]">
                      <Link className="hover:underline hover:text-[#23b26d]" to={`/admin/smart-bins/${b.id}`}>
                        {b.id}
                      </Link>
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-1.5 text-[#6e6e6e]">
                        <MapPin className="h-4 w-4 text-[#23b26d]" />
                        {b.location}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="min-w-[220px]">
                        <div className="flex items-center justify-between text-xs text-[#6e6e6e]">
                          <span>{b.fillLevel}%</span>
                          <span className="font-semibold">{b.fillLevel >= 80 ? 'High' : b.fillLevel >= 50 ? 'Medium' : 'Low'}</span>
                        </div>
                        <div className="mt-2 h-2.5 rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className={cx('h-full rounded-full', b.fillLevel >= 80 ? 'bg-rose-500' : b.fillLevel >= 60 ? 'bg-amber-500' : 'bg-[#23b26d]')}
                            style={{ width: `${b.fillLevel}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className={cx('px-2.5 py-0.5 rounded-md text-xs font-semibold capitalize border', statusBadge(b.status))}>{b.status}</span>
                    </td>
                    <td className="px-5 py-4 text-[#6e6e6e]">{formatRelativeTime(b.lastUpdated)}</td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

