import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarRange, Plus, Trash2, Pencil, X, Check, Loader2,
  Users, MapPin, Search, ArrowRight, AlertCircle, Filter, HandHeart, Calendar, Gift
} from 'lucide-react';
import { DonationsHeader } from '../../components/layout/DonationsHeader.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import { apiClient } from '../../utils/apiClient.js';

function cx(...xs) { return xs.filter(Boolean).join(' '); }

const CATEGORY_CONFIG = {
  sorting:      { label: 'Sorting',      bg: 'bg-[#f0fdf7]',  text: 'text-[#23b26d]', border: 'border-[#d0ede0]' },
  organizing:   { label: 'Organizing',   bg: 'bg-teal-50',     text: 'text-teal-700',    border: 'border-teal-200' },
  transporting: { label: 'Transporting', bg: 'bg-cyan-50',     text: 'text-cyan-700',    border: 'border-cyan-200' },
  other:        { label: 'Other',        bg: 'bg-[#fafafa]',    text: 'text-[#6e6e6e]',   border: 'border-[#e8e8e8]' },
};

const STATUS_CONFIG = {
  open:      { label: 'Open',      bg: 'bg-[#f0fdf7]', text: 'text-[#23b26d]', border: 'border-[#d0ede0]' },
  completed: { label: 'Completed', bg: 'bg-[#f5f5f5]',  text: 'text-[#999]',   border: 'border-[#e8e8e8]'  },
  cancelled: { label: 'Cancelled', bg: 'bg-rose-50',     text: 'text-rose-600',    border: 'border-rose-200'   },
};

const EMPTY_FORM = {
  title: '', description: '', category: 'sorting',
  location: '', date: '', volunteersNeeded: 1
};

// Modal for NGO to create/edit opportunity
function OpportunityFormModal({ initial, onClose, onSave }) {
  const [form, setForm] = useState(initial
    ? {
        title: initial.title,
        description: initial.description,
        category: initial.category || 'sorting',
        location: initial.location,
        date: initial.date ? new Date(initial.date).toISOString().slice(0, 16) : '',
        volunteersNeeded: initial.volunteersNeeded
      }
    : EMPTY_FORM
  );
  const [saving, setSaving] = useState(false);
  const { pushToast } = useToast();

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim() || !form.location.trim() || !form.date || !form.volunteersNeeded) {
      pushToast({ type: 'warning', title: 'Missing Fields', message: 'Please fill in all required fields.' });
      return;
    }
    setSaving(true);
    try {
      await onSave(form);
      onClose();
    } catch (err) {
      pushToast({ type: 'error', title: 'Error', message: err?.message || 'Could not save opportunity.' });
    } finally {
      setSaving(false);
    }
  }

  const inputCls = "w-full h-11 rounded-xl border border-[#e8e8e8] px-3 text-[14px] font-medium focus:outline-none focus:border-[#e8e8e8]0 focus:ring-2 focus:ring-[#23b26d]-400/20 transition bg-white";
  const labelCls = "block text-[12px] font-bold text-[#444] mb-1.5";

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/50 " onClick={onClose} />
      <div className="relative w-full max-w-lg bg-white rounded-md shadow-[0_4px_20px_rgba(0,0,0,0.14)] border border-[#f0f0f0] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#f0f0f0] flex items-center justify-between bg-[#f0fdf7]">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-[#23b26d] flex items-center justify-center">
              <CalendarRange className="h-4.5 w-4.5 text-white" />
            </div>
            <h3 className="font-bold text-[#002f34] text-[16px]">
              {initial?._id ? 'Edit Volunteer Opportunity' : 'New Volunteer Opportunity'}
            </h3>
          </div>
          <button onClick={onClose} className="h-8 w-8 rounded-full hover:bg-[#f5f5f5] flex items-center justify-center transition text-[#bbb] hover:text-[#444]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Title */}
          <div>
            <label className={labelCls}>Opportunity Title <span className="text-rose-500">*</span></label>
            <input
              value={form.title}
              onChange={e => set('title', e.target.value)}
              placeholder='e.g. "Sorting Clothes Donations at Central Warehouse"'
              maxLength={120}
              className={inputCls}
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className={labelCls}>Details & Duties <span className="text-rose-500">*</span></label>
            <textarea
              value={form.description}
              onChange={e => set('description', e.target.value)}
              placeholder="Describe what help you need and what volunteers will be doing..."
              maxLength={500}
              rows={3}
              className="w-full rounded-xl border border-[#e8e8e8] px-3 py-2.5 text-[14px] font-medium focus:outline-none focus:border-[#e8e8e8]0 focus:ring-2 focus:ring-[#23b26d]-400/20 transition resize-none bg-white"
              required
            />
          </div>

          {/* Location */}
          <div>
            <label className={labelCls}>Location <span className="text-rose-500">*</span></label>
            <input
              value={form.location}
              onChange={e => set('location', e.target.value)}
              placeholder='e.g. "GreenHope Warehouse, Suite 10, Lahore"'
              maxLength={120}
              className={inputCls}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Category</label>
              <select value={form.category} onChange={e => set('category', e.target.value)} className={inputCls}>
                <option value="sorting">Sorting</option>
                <option value="organizing">Organizing</option>
                <option value="transporting">Transporting</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Volunteers Needed <span className="text-rose-500">*</span></label>
              <input
                type="number"
                min={1}
                value={form.volunteersNeeded}
                onChange={e => set('volunteersNeeded', Number(e.target.value))}
                className={inputCls}
                required
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>Date & Time <span className="text-rose-500">*</span></label>
            <input
              type="datetime-local"
              value={form.date}
              min={new Date().toISOString().slice(0, 16)}
              onChange={e => set('date', e.target.value)}
              className={inputCls}
              required
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 h-11 rounded-xl border border-[#e8e8e8] font-bold text-[14px] hover:bg-[#fafafa] transition text-[#444]">
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 h-11 rounded-xl bg-[#23b26d] hover:bg-[#1a9058] text-white font-bold text-[14px] flex items-center justify-center gap-2 transition shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</> : <><Check className="h-4 w-4" /> {initial?._id ? 'Save Changes' : 'Post Opportunity'}</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Modal for NGO to view contact details of signed up volunteers
function VolunteerListModal({ opportunity, onClose }) {
  const list = opportunity.volunteers || [];

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/50 " onClick={onClose} />
      <div className="relative w-full max-w-lg bg-white rounded-md shadow-[0_4px_20px_rgba(0,0,0,0.14)] border border-[#f0f0f0] overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#f0f0f0] flex items-center justify-between bg-[#f0fdf7] shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-[#23b26d] flex items-center justify-center">
              <Users className="h-4.5 w-4.5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-[#002f34] text-[15px]">
                Registered Volunteers
              </h3>
              <p className="text-[11px] text-[#999] font-medium">
                {list.length} registered of {opportunity.volunteersNeeded} spots needed
              </p>
            </div>
          </div>
          <button onClick={onClose} className="h-8 w-8 rounded-full hover:bg-[#f5f5f5] flex items-center justify-center transition text-[#bbb] hover:text-[#444]">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-3">
          {list.length === 0 ? (
            <div className="text-center py-12">
              <Users className="h-10 w-10 text-slate-300 mx-auto mb-2" />
              <p className="text-[#999] text-sm font-bold">No registered volunteers yet</p>
              <p className="text-[#bbb] text-xs mt-1">When normal users sign up, their contact info will show up here.</p>
            </div>
          ) : (
            list.map((vol, i) => (
              <div key={vol._id || i} className="p-4 border border-[#f0f0f0] rounded-xl bg-[#fafafa]/50 flex items-start gap-3">
                <div className="h-10 w-10 rounded-full bg-[#d0ede0] text-[#23b26d] font-bold flex items-center justify-center shrink-0 uppercase">
                  {vol.name?.substring(0, 2) || 'VO'}
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-bold text-[#002f34]">{vol.name}</h4>
                  <div className="text-[12px] text-[#6e6e6e] font-medium mt-0.5">Email: {vol.email}</div>
                  <div className="text-[12px] text-[#6e6e6e] font-medium">Phone: {vol.phone || 'Not provided'}</div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#f0f0f0] text-right shrink-0">
          <button onClick={onClose} className="px-5 h-10 rounded-xl bg-[#f5f5f5] hover:bg-[#e8e8e8] text-[#444] font-bold text-[13px] transition">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export function VolunteerOpportunitiesPanel() {
  const { role, ngoStatus, user } = useAuth();
  const { pushToast } = useToast();
  const navigate = useNavigate();

  const isNgo = role === 'ngo';

  // State
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingOpp, setEditingOpp] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [signingId, setSigningId] = useState(null);
  const [selectedVolOpportunity, setSelectedVolOpportunity] = useState(null);

  // Filters for User/Guest Side
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');

  const fetchOpportunities = () => {
    setLoading(true);
    const endpoint = isNgo ? '/volunteer-opportunities/me' : '/volunteer-opportunities/public';
    apiClient.get(endpoint)
      .then(res => setOpportunities(res.opportunities || []))
      .catch(() => setOpportunities([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOpportunities();
  }, [role]);

  // NGO Handlers
  async function handleCreate(form) {
    const res = await apiClient.post('/volunteer-opportunities', form);
    if (res.success) {
      pushToast({ type: 'success', title: 'Opportunity Posted', message: 'Your volunteer opportunity is now live.' });
      fetchOpportunities();
    } else throw new Error(res.message);
  }

  async function handleUpdate(form) {
    const res = await apiClient.patch(`/volunteer-opportunities/${editingOpp._id}`, form);
    if (res.success) {
      pushToast({ type: 'success', title: 'Updated', message: 'Opportunity details updated successfully.' });
      fetchOpportunities();
    } else throw new Error(res.message);
  }

  async function handleDelete(id) {
    if (!window.confirm('Are you sure you want to delete this volunteer opportunity?')) return;
    setDeletingId(id);
    try {
      const res = await apiClient.delete(`/volunteer-opportunities/${id}`);
      if (res.success) {
        pushToast({ type: 'info', title: 'Deleted', message: 'Volunteer opportunity removed.' });
        setOpportunities(prev => prev.filter(o => o._id !== id));
      }
    } catch {
      pushToast({ type: 'error', title: 'Error', message: 'Could not delete opportunity.' });
    } finally {
      setDeletingId(null);
    }
  }

  async function handleToggleStatus(opp, newStatus) {
    try {
      const res = await apiClient.patch(`/volunteer-opportunities/${opp._id}`, { status: newStatus });
      if (res.success) {
        setOpportunities(prev => prev.map(o => o._id === opp._id ? { ...o, status: newStatus } : o));
        pushToast({ type: 'success', title: 'Updated', message: `Opportunity marked as ${newStatus}.` });
      }
    } catch {
      pushToast({ type: 'error', title: 'Error', message: 'Could not update status.' });
    }
  }

  // User Handlers (Signup / Leave)
  async function handleVolunteerToggle(opp) {
    if (!user) {
      pushToast({ type: 'warning', title: 'Login Required', message: 'Please log in to sign up as a volunteer.' });
      navigate('/login');
      return;
    }

    const isSignedUp = opp.volunteers?.includes(user.id);
    const action = isSignedUp ? 'leave' : 'signup';
    setSigningId(opp._id);

    try {
      const res = await apiClient.post(`/volunteer-opportunities/${opp._id}/${action}`);
      if (res.success) {
        pushToast({
          type: 'success',
          title: isSignedUp ? 'Cancelled Sign Up' : 'Signed Up Successfully!',
          message: res.message || (isSignedUp ? 'You have removed your signup.' : 'Thank you for volunteering!')
        });
        // Update local state list
        setOpportunities(prev => prev.map(o => {
          if (o._id === opp._id) {
            const nextVolunteers = isSignedUp
              ? o.volunteers.filter(id => id !== user.id)
              : [...(o.volunteers || []), user.id];
            return { ...o, volunteers: nextVolunteers };
          }
          return o;
        }));
      } else {
        pushToast({ type: 'error', title: 'Action Failed', message: res.message || 'Could not complete operation.' });
      }
    } catch (err) {
      pushToast({ type: 'error', title: 'Error', message: err.message || 'An error occurred.' });
    } finally {
      setSigningId(null);
    }
  }

  // Helpers
  const formatEventDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
      weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  // Filter logic on user side
  const filtered = opportunities.filter(opp => {
    const isStillActive = opp.status === 'open' && new Date(opp.date) >= new Date();
    if (!isStillActive) return false;

    const matchesSearch = opp.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          opp.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          opp.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          opp.ngoName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'all' || opp.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  // NGO Pending / Approval Check
  if (isNgo && ngoStatus !== 'approved') {
    return (
      <div className="max-w-xl mx-auto text-center py-20 px-4">
        <AlertCircle className="h-12 w-12 text-slate-300 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-[#444] mb-2">NGO Approval Required</h2>
        <p className="text-[#999] text-sm">Your account must be approved before you can post volunteer opportunities.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto pb-20 px-4 sm:px-0 space-y-6">
      <DonationsHeader />

      {/* ------------------- NGO ADMIN BOARD ------------------- */}
      {isNgo && (
        <>
          {/* NGO Control Header */}
          <div className="bg-white border border-[#f0f0f0] p-6 rounded-lg shadow-sm mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-[#002f34] tracking-tight flex items-center gap-2">
                <CalendarRange className="h-5.5 w-5.5 text-[#23b26d]" /> Manage Opportunities
              </h2>
              <p className="text-xs text-[#999] font-semibold mt-0.5">Post new sessions and track signed-up helpers.</p>
            </div>
            <button
              onClick={() => { setEditingOpp(null); setShowModal(true); }}
              className="h-10 px-5 rounded-xl bg-[#23b26d] hover:bg-[#1a9058] text-white font-bold text-[13px] flex items-center gap-2 transition shrink-0 active:scale-95 shadow-sm"
            >
              <Plus className="h-4 w-4" /> New Opportunity
            </button>
          </div>

          {/* NGO Stats */}
          {!loading && (
            <div className="mt-5 grid grid-cols-3 gap-3 mb-6">
              {[
                { label: 'Total Posts',    value: opportunities.length, icon: CalendarRange },
                { label: 'Open Opportunities', value: opportunities.filter(o => o.status === 'open').length, icon: Calendar },
                { label: 'Total Signups', value: opportunities.reduce((acc, curr) => acc + (curr.volunteers?.length || 0), 0), icon: Users },
              ].map(({ label, value, icon: Icon }) => (
                <div key={label} className="bg-white rounded-xl p-3 text-center border border-[#e8e8e8]">
                  <div className="text-2xl font-bold text-[#002f34]">{value}</div>
                  <div className="text-[11px] font-semibold text-[#999] uppercase tracking-wider mt-0.5">{label}</div>
                </div>
              ))}
            </div>
          )}

          {/* Opportunities List for NGO */}
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-28 rounded-md bg-[#f5f5f5] animate-pulse" />)}
            </div>
          ) : opportunities.length === 0 ? (
            <div className="text-center py-20">
              <Users className="h-14 w-14 text-slate-200 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-[#6e6e6e] mb-2">No volunteer requests posted yet</h3>
              <p className="text-sm text-[#bbb] mb-6">Create opportunity sessions to get volunteer assistance organizing or transporting donations.</p>
              <button
                onClick={() => setShowModal(true)}
                className="h-11 px-6 rounded-md bg-[#23b26d] hover:bg-[#1a9058] text-white font-bold text-[14px] flex items-center gap-2 mx-auto transition shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
              >
                <Plus className="h-4 w-4" /> Post Your First Request
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {opportunities.map(opp => {
                const catCfg = CATEGORY_CONFIG[opp.category] || CATEGORY_CONFIG.other;
                const statusCfg = STATUS_CONFIG[opp.status] || STATUS_CONFIG.open;
                const volCount = opp.volunteers?.length || 0;
                const pct = Math.min(100, Math.round((volCount / opp.volunteersNeeded) * 100));

                return (
                  <div key={opp._id} className={cx('bg-white rounded-md border shadow-sm p-5 transition', opp.status !== 'open' ? 'opacity-60 border-[#f0f0f0]' : 'border-[#f0f0f0] hover:shadow-md')}>
                    <div className="flex items-start gap-4">
                      {/* Urgency/Category accent bar */}
                      <div className="h-full w-1 rounded-full bg-emerald-400 shrink-0 self-stretch" style={{ minHeight: '60px' }} />

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <span className={cx('px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border', catCfg.bg, catCfg.text, catCfg.border)}>
                            {catCfg.label}
                          </span>
                          <span className={cx('px-2.5 py-0.5 rounded-full text-[10px] font-bold border', statusCfg.bg, statusCfg.text, statusCfg.border)}>
                            {statusCfg.label}
                          </span>
                          <span className="text-[11px] text-[#bbb] font-semibold ml-auto flex items-center gap-1">
                            <MapPin className="h-3 w-3" /> {opp.location}
                          </span>
                        </div>

                        <h3 className="font-bold text-[#002f34] text-[15px] leading-snug mb-1">{opp.title}</h3>
                        <p className="text-[13px] text-[#999] line-clamp-2 mb-3">{opp.description}</p>

                        <div className="flex items-center gap-2 text-[11px] text-[#6e6e6e] font-bold mb-3">
                          <CalendarRange className="h-3.5 w-3.5 text-[#23b26d]" />
                          <span>{formatEventDate(opp.date)}</span>
                        </div>

                        {/* Progress */}
                        <div className="flex items-center gap-4 mb-2">
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-[11px] font-semibold text-[#999]">Volunteers Registered</span>
                              <span className="text-[11px] font-bold text-[#444]">{volCount} / {opp.volunteersNeeded} ({pct}%)</span>
                            </div>
                            <div className="h-1.5 bg-[#f5f5f5] rounded-full overflow-hidden">
                              <div className="h-full bg-[#f0fdf7]0 transition-all duration-300" style={{ width: `${pct}%` }} />
                            </div>
                          </div>

                          <button
                            onClick={() => setSelectedVolOpportunity(opp)}
                            className="px-3 h-8 rounded-lg border border-[#d0ede0] hover:bg-[#f0fdf7] text-[11px] font-bold text-[#23b26d] transition shrink-0"
                          >
                            View Volunteers
                          </button>
                        </div>
                      </div>

                      {/* NGO Action Buttons */}
                      <div className="flex flex-col gap-1.5 shrink-0">
                        <button
                          onClick={() => { setEditingOpp(opp); setShowModal(true); }}
                          className="h-8 w-8 rounded-xl border border-[#e8e8e8] flex items-center justify-center text-[#999] hover:text-[#23b26d] hover:border-[#d0ede0] hover:bg-[#f0fdf7] transition"
                          title="Edit"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        {opp.status === 'open' ? (
                          <button
                            onClick={() => handleToggleStatus(opp, 'completed')}
                            className="h-8 w-8 rounded-xl border border-[#e8e8e8] flex items-center justify-center text-[#999] hover:text-[#23b26d] hover:border-[#d0ede0] hover:bg-[#f0fdf7] transition"
                            title="Mark Completed"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleToggleStatus(opp, 'open')}
                            className="h-8 w-8 rounded-xl border border-[#d0ede0] text-[#23b26d] bg-[#f0fdf7] flex items-center justify-center transition"
                            title="Reopen"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(opp._id)}
                          disabled={deletingId === opp._id}
                          className="h-8 w-8 rounded-xl border border-[#e8e8e8] flex items-center justify-center text-[#bbb] hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 transition disabled:opacity-50"
                          title="Delete"
                        >
                          {deletingId === opp._id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {!isNgo && (
        <>

          {/* Search & Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-[#bbb]" />
              <input
                type="text"
                placeholder="Search volunteer opportunities..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full h-11 pl-11 pr-4 rounded-md border border-[#e8e8e8] bg-white font-medium text-[#002f34] text-[14px] focus:outline-none focus:border-[#e8e8e8]0 focus:ring-2 focus:ring-[#23b26d]-400/20 transition"
              />
            </div>
            {/* Category tabs */}
            <div className="flex gap-2 overflow-x-auto hide-scrollbar shrink-0">
              {['all', 'sorting', 'organizing', 'transporting', 'other'].map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={cx(
                    'h-11 px-4 rounded-md text-[13px] font-bold border transition capitalize shrink-0',
                    activeCategory === cat
                      ? 'bg-[#23b26d] border-emerald-600 text-white shadow-sm'
                      : 'bg-white border-[#e8e8e8] text-[#6e6e6e] hover:bg-[#fafafa]'
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* List of Opportunities */}
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-28 rounded-md bg-[#f5f5f5] animate-pulse" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 bg-white border border-[#f0f0f0] rounded-md shadow-sm">
              <CalendarRange className="h-14 w-14 text-slate-200 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-[#6e6e6e] mb-1">No opportunities found</h3>
              <p className="text-sm text-[#bbb] px-4">There are currently no active volunteer requests matching your filters.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map(opp => {
                const catCfg = CATEGORY_CONFIG[opp.category] || CATEGORY_CONFIG.other;
                const volCount = opp.volunteers?.length || 0;
                const pct = Math.min(100, Math.round((volCount / opp.volunteersNeeded) * 100));

                const isSignedUp = user && opp.volunteers?.includes(user.id);
                const isFull = volCount >= opp.volunteersNeeded;

                return (
                  <div key={opp._id} className="bg-white rounded-md border border-[#f0f0f0] shadow-sm p-6 hover:shadow-md transition">
                    <div className="flex flex-col md:flex-row md:items-start gap-4 justify-between">
                      <div className="flex-1 min-w-0">
                        {/* Upper row details */}
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <span className={cx('px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border', catCfg.bg, catCfg.text, catCfg.border)}>
                            {catCfg.label}
                          </span>
                          <span className="text-[12px] font-bold text-[#23b26d] bg-[#f0fdf7] px-2 py-0.5 rounded-lg border border-[#e8e8e8] flex items-center gap-1.5">
                            <HandHeart className="h-3.5 w-3.5 shrink-0" />
                            {opp.ngoName}
                          </span>
                        </div>

                        {/* Title & Desc */}
                        <h3 className="text-lg font-bold text-[#002f34] leading-snug mb-1">{opp.title}</h3>
                        <p className="text-sm text-[#6e6e6e] mb-4">{opp.description}</p>

                        {/* Location and Date */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4 text-[12px] text-[#6e6e6e] font-bold">
                          <div className="flex items-center gap-2 bg-[#fafafa] p-2.5 rounded-xl border border-[#f0f0f0]">
                            <MapPin className="h-4 w-4 text-[#23b26d] shrink-0" />
                            <span className="truncate">{opp.location}</span>
                          </div>
                          <div className="flex items-center gap-2 bg-[#fafafa] p-2.5 rounded-xl border border-[#f0f0f0]">
                            <Calendar className="h-4 w-4 text-[#23b26d] shrink-0" />
                            <span>{formatEventDate(opp.date)}</span>
                          </div>
                        </div>

                        {/* Progress */}
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-[11px] font-bold">
                            <span className="text-[#999]">Spots filled</span>
                            <span className="text-[#444]">{volCount} of {opp.volunteersNeeded} spots filled ({pct}%)</span>
                          </div>
                          <div className="h-2 w-full bg-[#f5f5f5] rounded-full overflow-hidden">
                            <div className="h-full bg-[#f0fdf7]0 transition-all duration-500" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      </div>

                      {/* Volunteer Signup Action */}
                      <div className="shrink-0 flex items-center md:items-end justify-end pt-2 md:pt-0 md:self-center">
                        <button
                          disabled={signingId === opp._id || (isFull && !isSignedUp)}
                          onClick={() => handleVolunteerToggle(opp)}
                          className={cx(
                            "h-10 px-5 rounded-xl font-bold text-[13px] flex items-center gap-2 transition active:scale-[0.98] shrink-0 border shadow-sm",
                            isSignedUp
                              ? "bg-[#f5f5f5] border-[#e8e8e8] text-[#6e6e6e] hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200"
                              : isFull
                                ? "bg-[#f5f5f5] border-[#e8e8e8] text-[#bbb] cursor-not-allowed"
                                : "bg-[#23b26d] border-emerald-600 text-white hover:bg-[#1a9058]"
                          )}
                        >
                          {signingId === opp._id ? (
                            <><Loader2 className="h-4 w-4 animate-spin" /> processing…</>
                          ) : isSignedUp ? (
                            <><Check className="h-4 w-4 shrink-0" /> Registered</>
                          ) : isFull ? (
                            "Opportunity Full"
                          ) : (
                            <>Sign Up <ArrowRight className="h-4 w-4 shrink-0" /></>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* ------------------- MODALS ------------------- */}
      {showModal && (
        <OpportunityFormModal
          initial={editingOpp}
          onClose={() => { setShowModal(false); setEditingOpp(null); }}
          onSave={editingOpp?._id ? handleUpdate : handleCreate}
        />
      )}

      {selectedVolOpportunity && (
        <VolunteerListModal
          opportunity={selectedVolOpportunity}
          onClose={() => setSelectedVolOpportunity(null)}
        />
      )}
    </div>
  );
}
