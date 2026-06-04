import React, { useEffect, useMemo, useState } from 'react';
import { Search, ShieldAlert, Plus, Edit, Trash2, X, Lock, Key, Mail, User, Phone, Check } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import { useConfirm } from '../../contexts/ConfirmContext.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';

function cx(...xs) {
  return xs.filter(Boolean).join(' ');
}

export function AdminManagementPage() {
  const { admin } = useAppData();
  const { user: currentUser } = useAuth();
  const { pushToast } = useToast();
  const { confirm } = useConfirm();

  const [loading, setLoading] = useState(true);
  const [admins, setAdmins] = useState([]);
  const [q, setQ] = useState('');
  
  // Modal & Form States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedAdminId, setSelectedAdminId] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [formLoading, setFormLoading] = useState(false);
  const [error, setError] = useState('');

  // Fetch admin accounts
  const fetchAdminsList = () => {
    setLoading(true);
    admin
      .getAdmins()
      .then((data) => setAdmins(data))
      .catch((err) => pushToast({ type: 'error', title: 'Fetch Failed', message: err.message }))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchAdminsList();
  }, []);

  // Filter admins
  const filteredAdmins = useMemo(() => {
    return admins.filter((u) => {
      const okQ = !q || `${u.name} ${u.email} ${u.phone || ''}`.toLowerCase().includes(q.toLowerCase());
      return okQ;
    });
  }, [admins, q]);

  // Open Modal for creation
  const handleOpenAddModal = () => {
    setIsEditing(false);
    setSelectedAdminId(null);
    setForm({ name: '', email: '', phone: '', password: '' });
    setError('');
    setIsModalOpen(true);
  };

  // Open Modal for editing
  const handleOpenEditModal = (a) => {
    setIsEditing(true);
    setSelectedAdminId(a._id || a.id);
    setForm({ name: a.name, email: a.email, phone: a.phone || '', password: '' }); // Password blank unless they want to reset it
    setError('');
    setIsModalOpen(true);
  };

  // Submit Admin Create/Update Form
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.name || !form.email) {
      setError('Name and Email are required.');
      return;
    }

    if (!isEditing && !form.password) {
      setError('Password is required for new admin accounts.');
      return;
    }

    if (!isEditing && form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setFormLoading(true);
    try {
      if (isEditing) {
        // Update credentials
        const payload = { name: form.name, email: form.email, phone: form.phone };
        if (form.password) payload.password = form.password; // Optional reset

        const res = await admin.updateAdmin(selectedAdminId, payload);
        pushToast({ type: 'success', title: 'Admin Updated', message: 'Credentials updated successfully.' });
        
        setAdmins(prev => prev.map(item => (item._id || item.id) === selectedAdminId ? { ...item, ...res.admin } : item));
      } else {
        // Create new admin
        const res = await admin.addAdmin(form);
        pushToast({ type: 'success', title: 'Admin Created', message: `Manually added admin ${res.admin.name}.` });
        setAdmins(prev => [...prev, res.admin]);
      }
      setIsModalOpen(false);
    } catch (err) {
      setError(err.message || 'Action failed.');
      pushToast({ type: 'error', title: 'Save Failed', message: err.message });
    } finally {
      setFormLoading(false);
    }
  };

  // Delete sub-admin account
  const handleDeleteAdmin = async (a) => {
    const targetId = a._id || a.id;
    if (a.isSuperAdmin) {
      pushToast({ type: 'error', title: 'Action Denied', message: 'The original Super Admin cannot be deleted.' });
      return;
    }

    const isConfirmed = await confirm({
      title: 'Remove Administrator Access',
      message: `Are you sure you want to delete ${a.name}? They will instantly lose access to the administrator panel.`
    });
    if (!isConfirmed) return;

    try {
      await admin.deleteAdmin(targetId);
      setAdmins(prev => prev.filter(item => (item._id || item.id) !== targetId));
      pushToast({ type: 'success', title: 'Admin Removed', message: 'Administrator account deleted successfully.' });
    } catch (err) {
      pushToast({ type: 'error', title: 'Delete Failed', message: err.message });
    }
  };

  if (loading) return <Skeleton className="h-[520px] w-full" />;

  return (
    <div className="space-y-5">
      {/* Header card */}
      <header className="rounded-lg border border-[#e8e8e8] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="font-bold tracking-tight text-xl text-[#002f34] flex items-center gap-2">
            <Lock className="h-5 w-5 text-[#23b26d]" /> Manage Admins
          </div>
          <div className="mt-1 text-sm text-[#6e6e6e]">Manually register, update, and manage administrative credentials.</div>
        </div>
        
        {currentUser?.isSuperAdmin && (
          <button
            type="button"
            onClick={handleOpenAddModal}
            className="h-10 px-4 rounded-md bg-[#23b26d] text-white text-sm font-semibold hover:bg-[#1a9058] transition-colors flex items-center gap-2 shadow-sm"
          >
            <Plus className="h-4 w-4" /> Add Admin
          </button>
        )}
      </header>

      {/* Search Filter and Grid info */}
      <section className="rounded-lg border border-[#e8e8e8] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-4 flex items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#999]" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search admins by name, email or phone"
            className="w-full h-11 rounded-md pl-9 pr-3 border border-[#e8e8e8] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#23b26d]/20"
          />
        </div>
      </section>

      {/* Main Table section */}
      <section className="rounded-lg border border-[#e8e8e8] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)] overflow-hidden">
        <div className="overflow-auto">
          <table className="min-w-full text-sm text-left">
            <thead className="bg-[#fafafa] text-[#6e6e6e] border-b border-[#e8e8e8]">
              <tr>
                <th className="font-semibold px-6 py-4">Administrator</th>
                <th className="font-semibold px-6 py-4">Phone Number</th>
                <th className="font-semibold px-6 py-4">Permission Level</th>
                <th className="font-semibold px-6 py-4">Status</th>
                <th className="font-semibold px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e8e8e8]">
              {filteredAdmins.map((a) => {
                const isAdminSelf = (a._id || a.id) === currentUser?.id;
                return (
                  <tr key={a._id || a.id} className="hover:bg-[#fafafa]/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-[#002f34] flex items-center gap-1.5">
                        {a.name}
                        {isAdminSelf && <span className="text-[10px] bg-[#f0fdf7] text-[#23b26d] border border-[#23b26d]/20 px-1.5 py-0.5 rounded font-bold">You</span>}
                      </div>
                      <div className="text-xs text-[#6e6e6e]">{a.email}</div>
                    </td>
                    <td className="px-6 py-4 text-[#444]">
                      {a.phone || <em className="text-gray-400">None</em>}
                    </td>
                    <td className="px-6 py-4">
                      {a.isSuperAdmin ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#f0fdf7] text-[#1a9058] border border-[#23b26d]/20">
                          <Check className="h-3 w-3" /> Super Admin
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
                          Sub-Admin
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={cx(
                        'px-2.5 py-0.5 rounded-full text-xs font-semibold',
                        (a.status || 'active') === 'active' ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'
                      )}>
                        {a.status || 'active'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {a.isSuperAdmin ? (
                        <span className="text-xs font-medium text-gray-400 select-none italic pr-3">Locked</span>
                      ) : (
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(a)}
                            className="h-8 w-8 rounded border border-[#e8e8e8] bg-white text-[#555] hover:bg-[#f5f5f5] transition flex items-center justify-center"
                            title="Edit Credentials"
                          >
                            <Edit className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteAdmin(a)}
                            className="h-8 w-8 rounded border border-[#e8e8e8] bg-white text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition flex items-center justify-center"
                            title="Delete Admin"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
              {!filteredAdmins.length && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-[#6e6e6e]">
                    No admins match your search terms.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Dialog Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-white border border-[#e8e8e8] rounded-xl shadow-2xl overflow-hidden p-6 relative">
            
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="absolute right-4 top-4 h-8 w-8 flex items-center justify-center rounded-full text-[#888] hover:bg-[#f5f5f5] transition"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-bold text-[#002f34] tracking-tight">
              {isEditing ? 'Edit Admin Credentials' : 'Add Manually Admin'}
            </h3>
            <p className="text-xs text-[#6e6e6e] mt-1 leading-relaxed">
              {isEditing ? 'Modify sub-admin fields. Leave password blank if you do not wish to reset it.' : 'Setup a new administrator account. Sub-admins have all rights except modifying the original admin.'}
            </p>

            <form onSubmit={handleFormSubmit} className="space-y-4 mt-6">
              {error && (
                <div className="rounded border border-rose-200 bg-rose-50 text-rose-800 p-3 text-xs">
                  {error}
                </div>
              )}

              {/* Name */}
              <label className="block">
                <div className="text-[11px] font-bold text-[#888] uppercase tracking-wider mb-1.5">Name</div>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#bbb]" />
                  <input
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    className="w-full h-10 rounded border border-[#e8e8e8] pl-9 pr-3 text-[13px] text-[#002f34] bg-white focus:outline-none focus:border-[#23b26d] transition placeholder:text-[#bbb]"
                    placeholder="Enter full name"
                    required
                  />
                </div>
              </label>

              {/* Email */}
              <label className="block">
                <div className="text-[11px] font-bold text-[#888] uppercase tracking-wider mb-1.5">Email Address</div>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#bbb]" />
                  <input
                    value={form.email}
                    onChange={e => setForm(f => ({ ...f, email: e.target.value.toLowerCase() }))}
                    className="w-full h-10 rounded border border-[#e8e8e8] pl-9 pr-3 text-[13px] text-[#002f34] bg-white focus:outline-none focus:border-[#23b26d] transition placeholder:text-[#bbb]"
                    placeholder="admin@example.com"
                    type="email"
                    required
                  />
                </div>
              </label>

              {/* Phone */}
              <label className="block">
                <div className="text-[11px] font-bold text-[#888] uppercase tracking-wider mb-1.5">Phone Number (Optional)</div>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#bbb]" />
                  <input
                    value={form.phone}
                    onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                    className="w-full h-10 rounded border border-[#e8e8e8] pl-9 pr-3 text-[13px] text-[#002f34] bg-white focus:outline-none focus:border-[#23b26d] transition placeholder:text-[#bbb]"
                    placeholder="e.g. +92 300 1234567"
                  />
                </div>
              </label>

              {/* Password */}
              <label className="block">
                <div className="text-[11px] font-bold text-[#888] uppercase tracking-wider mb-1.5">
                  {isEditing ? 'New Password (Optional)' : 'Password'}
                </div>
                <div className="relative">
                  <Key className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#bbb]" />
                  <input
                    value={form.password}
                    onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                    className="w-full h-10 rounded border border-[#e8e8e8] pl-9 pr-3 text-[13px] text-[#002f34] bg-white focus:outline-none focus:border-[#23b26d] transition placeholder:text-[#bbb]"
                    placeholder={isEditing ? '•••••• (Leave blank to keep current)' : 'Minimum 6 characters'}
                    type="password"
                    required={!isEditing}
                    minLength={6}
                  />
                </div>
              </label>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 h-10 rounded text-[13px] font-semibold border border-[#e8e8e8] text-[#555] hover:bg-[#f5f5f5] transition"
                  disabled={formLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 h-10 rounded text-[13px] font-semibold bg-[#23b26d] text-white hover:bg-[#1a9058] transition"
                  disabled={formLoading}
                >
                  {formLoading ? 'Saving...' : 'Save Admin'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
