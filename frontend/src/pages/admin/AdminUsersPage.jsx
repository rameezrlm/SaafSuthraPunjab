import React, { useEffect, useMemo, useState } from 'react';
import { Search, ShieldBan, UserRoundCog } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import { useConfirm } from '../../contexts/ConfirmContext.jsx';

function cx(...xs) {
  return xs.filter(Boolean).join(' ');
}

export function AdminUsersPage() {
  const { admin } = useAppData();
  const { pushToast } = useToast();
  const { confirm } = useConfirm();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);
  const [q, setQ] = useState('');
  const [role, setRole] = useState('');

  useEffect(() => {
    let alive = true;
    setLoading(true);
    admin
      .users()
      .then((u) => alive && setItems(u))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [admin]);

  const filtered = useMemo(() => {
    return items.filter((u) => {
      const okQ = !q || `${u.name} ${u.email}`.toLowerCase().includes(q.toLowerCase());
      const okRole = !role || u.role === role;
      return okQ && okRole;
    });
  }, [items, q, role]);



  const handleDelete = async (u) => {
    const targetId = u._id || u.id;
    const isConfirmed = await confirm({
      title: 'Delete User Account',
      message: `Are you sure you want to delete ${u.name}? All their products, reviews, and profile data will be permanently removed.`
    });
    if (!isConfirmed) return;
    try {
      await admin.deleteUser(targetId);
      setItems(prev => prev.filter(item => (item._id || item.id) !== targetId));
      pushToast({ type: 'success', title: 'User Deleted', message: 'Account has been removed.' });
    } catch (err) {
      pushToast({ type: 'error', title: 'Delete Failed', message: err.message });
    }
  };

  if (loading) return <Skeleton className="h-[520px] w-full" />;

  return (
    <div className="space-y-5">
      <header className="rounded-lg border border-[#e8e8e8] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-6">
        <div className="font-bold tracking-tight text-xl">Manage users</div>
        <div className="mt-1 text-sm text-[#6e6e6e]">Manage and moderate user accounts natively.</div>

        <div className="mt-4 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#999]" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by name or email"
              className="w-full h-11 rounded-md pl-9 pr-3 border border-[#e8e8e8] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#23b26d]/20"
            />
          </div>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="h-11 rounded-md border border-[#e8e8e8] bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#23b26d]/20"
          >
            <option value="">All roles</option>
            <option value="user">User</option>
            <option value="ngo">NGO</option>
            <option value="admin">Admin</option>
          </select>
        </div>
      </header>

      <section className="rounded-lg border border-[#e8e8e8] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)] overflow-hidden">
        <div className="overflow-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-[#fafafa] text-[#6e6e6e]">
              <tr>
                <th className="text-left font-semibold px-5 py-3">User</th>
                <th className="text-left font-semibold px-5 py-3">Role</th>
                <th className="text-left font-semibold px-5 py-3">Status</th>
                <th className="text-right font-semibold px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u._id || u.id} className="border-t border-[#e8e8e8] hover:bg-[#fafafa]/30 transition-colors">
                  <td className="px-5 py-4">
                    <div className="font-semibold text-[#002f34]">{u.name}</div>
                    <div className="text-xs text-[#6e6e6e]">{u.email}</div>
                  </td>
                  <td className="px-5 py-4">
                    <span className={cx(
                      'px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider',
                      u.role === 'admin' ? 'bg-amber-50 text-amber-800 border border-amber-200' :
                      u.role === 'ngo' ? 'bg-blue-50 text-blue-800 border border-blue-200' :
                      'bg-gray-100 text-gray-700 border border-gray-200'
                    )}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span className={cx('px-2 py-1 rounded-md text-xs font-semibold', (u.status || 'active') === 'active' ? 'bg-[#f0fdf7] text-[#002f34]' : 'bg-rose-500/10 text-rose-900')}>
                      {u.status || 'active'}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => handleDelete(u)}
                        className="h-10 px-4 rounded-md border border-rose-200 bg-rose-50 text-rose-600 font-semibold hover:bg-rose-100 hover:text-rose-700 hover:border-rose-300 transition-all duration-200 inline-flex items-center gap-2 shadow-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!filtered.length ? (
                <tr>
                  <td colSpan={4} className="px-5 py-10 text-center text-[#6e6e6e]">
                    No users match your search.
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

