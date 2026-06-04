import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Zap, Plus, Trash2, Pencil, X, Check, Loader2,
  HandHeart, Calendar, Package, BarChart3, AlertCircle, Gift, HeartHandshake
} from 'lucide-react';
import { DonationsHeader } from '../../components/layout/DonationsHeader.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import { apiClient } from '../../utils/apiClient.js';

function cx(...xs) { return xs.filter(Boolean).join(' '); }

const URGENCY_CONFIG = {
  critical: { label: 'Critical', bg: 'bg-rose-50',    text: 'text-rose-600',    border: 'border-rose-200',   accent: 'bg-rose-400'    },
  high:     { label: 'High',     bg: 'bg-amber-50',   text: 'text-amber-700',   border: 'border-amber-200',  accent: 'bg-amber-400'   },
  medium:   { label: 'Medium',   bg: 'bg-[#f0fdf7]', text: 'text-[#23b26d]', border: 'border-[#d0ede0]',accent: 'bg-[#f0fdf7]0' },
  low:      { label: 'Low',      bg: 'bg-[#fafafa]',   text: 'text-[#6e6e6e]',   border: 'border-[#e8e8e8]',  accent: 'bg-slate-400'   },
};

const STATUS_CONFIG = {
  open:      { label: 'Open',      bg: 'bg-[#f0fdf7]', text: 'text-[#23b26d]', border: 'border-[#d0ede0]' },
  fulfilled: { label: 'Fulfilled', bg: 'bg-[#f5f5f5]',  text: 'text-[#999]',   border: 'border-[#e8e8e8]'  },
  closed:    { label: 'Closed',    bg: 'bg-[#f5f5f5]',  text: 'text-[#bbb]',   border: 'border-[#e8e8e8]'  },
};

const CATEGORY_OPTIONS = [
  'General', 'Electronics', 'Furniture', 'Clothes & Shoes', 'Books',
  'Food & Groceries', 'Medical Supplies', 'Sports & Recreation', 'Home & Kitchen', 'Toys & Games'
];

const EMPTY_FORM = {
  title: '', description: '', category: 'General',
  quantity: 1, urgency: 'high', expiresAt: ''
};

function RequestFormModal({ initial, onClose, onSave }) {
  const [form, setForm] = useState(initial
    ? { title: initial.title, description: initial.description, category: initial.category || 'General', quantity: initial.quantity, urgency: initial.urgency, expiresAt: initial.expiresAt ? new Date(initial.expiresAt).toISOString().split('T')[0] : '' }
    : EMPTY_FORM
  );
  const [saving, setSaving] = useState(false);
  const { pushToast } = useToast();

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim() || !form.quantity) {
      pushToast({ type: 'warning', title: 'Missing Fields', message: 'Please fill in title, description, and quantity.' });
      return;
    }
    setSaving(true);
    try {
      await onSave(form);
      onClose();
    } catch (err) {
      pushToast({ type: 'error', title: 'Error', message: err?.message || 'Could not save request.' });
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
              <Zap className="h-4 w-4 text-white" strokeWidth={2.5} />
            </div>
            <h3 className="font-bold text-[#002f34] text-[16px]">
              {initial?._id ? 'Edit Urgent Request' : 'New Urgent Request'}
            </h3>
          </div>
          <button onClick={onClose} className="h-8 w-8 rounded-full hover:bg-[#f5f5f5] flex items-center justify-center transition text-[#bbb] hover:text-[#444]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Title */}
          <div>
            <label className={labelCls}>What do you need? <span className="text-rose-500">*</span></label>
            <input
              value={form.title}
              onChange={e => set('title', e.target.value)}
              placeholder='e.g. "50 winter coats for flood victims"'
              maxLength={120}
              className={inputCls}
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className={labelCls}>More details <span className="text-rose-500">*</span></label>
            <textarea
              value={form.description}
              onChange={e => set('description', e.target.value)}
              placeholder="Explain why you need this and who will benefit..."
              maxLength={500}
              rows={3}
              className="w-full rounded-xl border border-[#e8e8e8] px-3 py-2.5 text-[14px] font-medium focus:outline-none focus:border-[#e8e8e8]0 focus:ring-2 focus:ring-[#23b26d]-400/20 transition resize-none bg-white"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Category</label>
              <select value={form.category} onChange={e => set('category', e.target.value)} className={inputCls}>
                {CATEGORY_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Quantity needed <span className="text-rose-500">*</span></label>
              <input type="number" min={1} value={form.quantity} onChange={e => set('quantity', Number(e.target.value))} className={inputCls} required />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Urgency level</label>
              <select value={form.urgency} onChange={e => set('urgency', e.target.value)} className={inputCls}>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Expires on (optional)</label>
              <input
                type="date"
                value={form.expiresAt}
                min={new Date().toISOString().split('T')[0]}
                onChange={e => set('expiresAt', e.target.value)}
                className={inputCls}
              />
            </div>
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
              {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</> : <><Check className="h-4 w-4" /> {initial?._id ? 'Save Changes' : 'Post Request'}</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function UrgentRequestsPanel() {
  const { role, ngoStatus } = useAuth();
  const { pushToast } = useToast();
  const navigate = useNavigate();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingReq, setEditingReq] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [updatingFulfilledId, setUpdatingFulfilledId] = useState(null);

  const isNgo = role === 'ngo';

  const fetchRequests = () => {
    setLoading(true);
    const endpoint = isNgo ? '/urgent-requests/me' : '/urgent-requests/public';
    apiClient.get(endpoint)
      .then(res => setRequests(res.requests || []))
      .catch(() => setRequests([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchRequests(); }, []);

  async function handleCreate(form) {
    const res = await apiClient.post('/urgent-requests', form);
    if (res.success) {
      pushToast({ type: 'success', title: 'Request Posted', message: 'Your urgent request is now visible on the homepage.' });
      fetchRequests();
    } else throw new Error(res.message);
  }

  async function handleUpdate(form) {
    const res = await apiClient.patch(`/urgent-requests/${editingReq._id}`, form);
    if (res.success) {
      pushToast({ type: 'success', title: 'Updated', message: 'Urgent request has been updated.' });
      fetchRequests();
    } else throw new Error(res.message);
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this urgent request?')) return;
    setDeletingId(id);
    try {
      const res = await apiClient.delete(`/urgent-requests/${id}`);
      if (res.success) {
        pushToast({ type: 'info', title: 'Deleted', message: 'Urgent request removed.' });
        setRequests(prev => prev.filter(r => r._id !== id));
      }
    } catch {
      pushToast({ type: 'error', title: 'Error', message: 'Could not delete request.' });
    } finally {
      setDeletingId(null);
    }
  }

  async function handleToggleStatus(req) {
    const newStatus = req.status === 'open' ? 'closed' : 'open';
    try {
      const res = await apiClient.patch(`/urgent-requests/${req._id}`, { status: newStatus });
      if (res.success) {
        setRequests(prev => prev.map(r => r._id === req._id ? { ...r, status: newStatus } : r));
        pushToast({ type: 'success', title: 'Updated', message: `Request marked as ${newStatus}.` });
      }
    } catch {
      pushToast({ type: 'error', title: 'Error', message: 'Could not update status.' });
    }
  }

  async function handleUpdateFulfilled(req, delta) {
    const next = Math.max(0, Math.min(req.quantity, (req.quantityFulfilled || 0) + delta));
    if (next === (req.quantityFulfilled || 0)) return;
    setUpdatingFulfilledId(req._id);
    try {
      const newStatus = next >= req.quantity ? 'fulfilled' : req.status === 'fulfilled' ? 'open' : req.status;
      const res = await apiClient.patch(`/urgent-requests/${req._id}`, { quantityFulfilled: next, status: newStatus });
      if (res.success) {
        setRequests(prev => prev.map(r => r._id === req._id ? { ...r, quantityFulfilled: next, status: newStatus } : r));
        if (next >= req.quantity) pushToast({ type: 'success', title: 'Fully Fulfilled!', message: 'This request has been marked as fulfilled.' });
      }
    } catch {
      pushToast({ type: 'error', title: 'Error', message: 'Could not update fulfilled count.' });
    } finally {
      setUpdatingFulfilledId(null);
    }
  }

  if (ngoStatus !== 'approved') {
    return (
      <div className="max-w-xl mx-auto text-center py-20 px-4">
        <AlertCircle className="h-12 w-12 text-slate-300 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-[#444] mb-2">NGO Approval Required</h2>
        <p className="text-[#999] text-sm">Your account must be approved before you can post urgent requests.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto pb-20 px-4 sm:px-0 space-y-6">
      <DonationsHeader />
      {/* NGO Control Header */}
      {isNgo && (
        <>
          <div className="bg-white border border-[#f0f0f0] p-6 rounded-lg shadow-sm mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-[#002f34] tracking-tight flex items-center gap-2">
                <Zap className="h-5.5 w-5.5 text-[#23b26d]" /> Manage Urgent Requests
              </h2>
              <p className="text-xs text-[#999] font-semibold mt-0.5">Post items your NGO urgently needs — visible on the public homepage.</p>
            </div>
            <button
              onClick={() => { setEditingReq(null); setShowModal(true); }}
              className="h-10 px-5 rounded-xl bg-[#23b26d] hover:bg-[#1a9058] text-white font-bold text-[13px] flex items-center gap-2 transition shrink-0 active:scale-95 shadow-sm cursor-pointer"
            >
              <Plus className="h-4 w-4" /> New Request
            </button>
          </div>

          {/* NGO Stats */}
          {!loading && (
            <div className="mt-5 grid grid-cols-3 gap-3 mb-6">
              {[
                { label: 'Total',     value: requests.length,                                  icon: Package   },
                { label: 'Open',      value: requests.filter(r => r.status === 'open').length, icon: Zap       },
                { label: 'Fulfilled', value: requests.filter(r => r.status === 'fulfilled').length, icon: BarChart3 },
              ].map(({ label, value, icon: Icon }) => (
                <div key={label} className="bg-white rounded-xl p-3 text-center border border-[#e8e8e8]">
                  <div className="text-2xl font-bold text-[#002f34]">{value}</div>
                  <div className="text-[11px] font-semibold text-[#999] uppercase tracking-wider mt-0.5">{label}</div>
                </div>
              ))}
            </div>
          )}

          {/* NGO List */}
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-28 rounded-md bg-[#f5f5f5] animate-pulse" />)}
            </div>
          ) : requests.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-md border border-[#f0f0f0]">
              <HandHeart className="h-14 w-14 text-slate-200 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-[#6e6e6e] mb-2">No urgent requests yet</h3>
              <p className="text-sm text-[#bbb] mb-6">Post your first request so donors can see what you need.</p>
              <button
                onClick={() => setShowModal(true)}
                className="h-11 px-6 rounded-md bg-[#23b26d] hover:bg-[#1a9058] text-white font-bold text-[14px] flex items-center gap-2 mx-auto transition shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
              >
                <Plus className="h-4 w-4" /> Post Your First Request
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {requests.map(req => {
                const cfg = URGENCY_CONFIG[req.urgency] || URGENCY_CONFIG.medium;
                const stCfg = STATUS_CONFIG[req.status] || STATUS_CONFIG.open;
                const fulfilled = req.quantityFulfilled || 0;
                const pct = Math.min(100, Math.round((fulfilled / req.quantity) * 100));

                return (
                  <div key={req._id} className={cx('bg-white rounded-md border shadow-sm p-5 transition', req.status !== 'open' ? 'opacity-60 border-[#f0f0f0]' : 'border-[#f0f0f0] hover:shadow-md')}>
                    <div className="flex items-start gap-4">
                      {/* Urgency accent bar */}
                      <div className={cx('h-full w-1 rounded-full shrink-0 self-stretch', cfg.accent)} style={{ minHeight: '60px' }} />

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <span className={cx('px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border', cfg.bg, cfg.text, cfg.border)}>
                            {cfg.label}
                          </span>
                          <span className={cx('px-2.5 py-0.5 rounded-full text-[10px] font-bold border', stCfg.bg, stCfg.text, stCfg.border)}>
                            {stCfg.label}
                          </span>
                          <span className="text-[11px] text-[#bbb] font-medium ml-auto">{req.category}</span>
                        </div>

                        <h3 className="font-bold text-[#002f34] text-[15px] leading-snug mb-1">{req.title}</h3>
                        <p className="text-[13px] text-[#999] line-clamp-1 mb-2">{req.description}</p>

                        {/* Progress bar */}
                        <div className="flex items-center gap-3 mb-2">
                          <div className="flex-1 h-1.5 bg-[#f5f5f5] rounded-full overflow-hidden">
                            <div className="h-full rounded-full bg-[#f0fdf7]0 transition-all" style={{ width: `${pct}%` }} />
                          </div>
                          <span className="text-[12px] font-bold text-[#6e6e6e] shrink-0">{fulfilled}/{req.quantity}</span>
                        </div>

                        {/* Fulfilled stepper */}
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-semibold text-[#999] mr-1">Items received:</span>
                          <button
                            disabled={fulfilled <= 0 || updatingFulfilledId === req._id}
                            onClick={() => handleUpdateFulfilled(req, -1)}
                            className="h-7 w-7 rounded-lg border border-[#e8e8e8] flex items-center justify-center text-[#999] hover:bg-[#fafafa] hover:text-[#002f34] disabled:opacity-40 disabled:cursor-not-allowed transition font-bold text-lg leading-none"
                          >
                            -
                          </button>
                          <span className="text-[14px] font-bold text-[#002f34] min-w-[28px] text-center">
                            {updatingFulfilledId === req._id ? <Loader2 className="h-3.5 w-3.5 animate-spin mx-auto text-[#23b26d]" /> : fulfilled}
                          </span>
                          <button
                            disabled={fulfilled >= req.quantity || updatingFulfilledId === req._id}
                            onClick={() => handleUpdateFulfilled(req, 1)}
                            className="h-7 w-7 rounded-lg border border-[#d0ede0] bg-[#f0fdf7] flex items-center justify-center text-[#23b26d] hover:bg-[#d0ede0] disabled:opacity-40 disabled:cursor-not-allowed transition font-bold text-lg leading-none"
                          >
                            +
                          </button>
                          <span className={cx('ml-1 text-[11px] font-bold', pct >= 100 ? 'text-[#23b26d]' : 'text-[#bbb]')}>{pct}%</span>
                        </div>

                        {req.expiresAt && (
                          <div className="mt-1.5 flex items-center gap-1 text-[11px] text-[#bbb] font-medium">
                            <Calendar className="h-3 w-3" />
                            Expires {new Date(req.expiresAt).toLocaleDateString()}
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex flex-col gap-1.5 shrink-0">
                        <button
                          onClick={() => { setEditingReq(req); setShowModal(true); }}
                          className="h-8 w-8 rounded-xl border border-[#e8e8e8] flex items-center justify-center text-[#999] hover:text-[#23b26d] hover:border-[#d0ede0] hover:bg-[#f0fdf7] transition"
                          title="Edit"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleToggleStatus(req)}
                          className={cx('h-8 w-8 rounded-xl border flex items-center justify-center transition', req.status === 'open' ? 'border-[#e8e8e8] text-[#999] hover:text-[#444] hover:bg-[#fafafa]' : 'border-[#d0ede0] text-[#23b26d] hover:bg-[#f0fdf7]')}
                          title={req.status === 'open' ? 'Close request' : 'Reopen request'}
                        >
                          {req.status === 'open' ? <X className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5" />}
                        </button>
                        <button
                          onClick={() => handleDelete(req._id)}
                          disabled={deletingId === req._id}
                          className="h-8 w-8 rounded-xl border border-[#e8e8e8] flex items-center justify-center text-[#bbb] hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 transition disabled:opacity-50"
                          title="Delete"
                        >
                          {deletingId === req._id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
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

      {/* Public View */}
      {!isNgo && (
        <div className="bg-white border border-[#f0f0f0] p-6 rounded-lg shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-[#002f34] tracking-tight flex items-center gap-2">
                <Zap className="h-5.5 w-5.5 text-[#23b26d]" /> Urgent Needs
              </h2>
              <p className="text-xs text-[#999] font-medium mt-0.5">Verified NGOs are urgently looking for these items in your community.</p>
            </div>
          </div>

          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-32 rounded-md bg-[#f5f5f5] animate-pulse" />)}
            </div>
          ) : requests.length === 0 ? (
            <div className="text-center py-20">
              <HandHeart className="h-14 w-14 text-slate-200 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-[#6e6e6e] mb-2">No urgent requests currently</h3>
              <p className="text-sm text-[#bbb]">Check back later. NGOs will post here when they are in critical need.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {requests.map(req => {
                const cfg = URGENCY_CONFIG[req.urgency] || URGENCY_CONFIG.medium;
                const fulfilled = req.quantityFulfilled || 0;
                const pct = Math.min(100, Math.round((fulfilled / req.quantity) * 100));

                return (
                  <div key={req._id} className="bg-white rounded-md border border-[#f0f0f0] shadow-sm hover:shadow-md transition p-5 flex flex-col group">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-2">
                        <span className={cx('px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border', cfg.bg, cfg.text, cfg.border)}>
                          {cfg.label}
                        </span>
                        <span className="text-[11px] text-[#999] font-medium bg-[#f5f5f5] px-2 py-0.5 rounded flex items-center gap-1 truncate max-w-[150px]">
                          <HeartHandshake className="h-3 w-3 shrink-0" /> {req.ngoName}
                        </span>
                      </div>
                      <span className="text-[11px] font-bold text-[#bbb] bg-white border border-[#e8e8e8] px-2 rounded-full">{req.category}</span>
                    </div>

                    <h3 className="font-bold text-[#002f34] text-[16px] leading-snug mb-1">{req.title}</h3>
                    <p className="text-[13px] text-[#999] line-clamp-2 flex-1 mb-4">{req.description}</p>

                    <div className="mt-auto">
                      <div className="flex items-center justify-between mb-1.5 text-[11px] font-bold">
                        <span className="text-[#999]">{fulfilled} / {req.quantity} fulfilled</span>
                        <span className={pct >= 75 ? 'text-[#23b26d]' : 'text-[#bbb]'}>{pct}%</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[#f5f5f5] overflow-hidden mb-4">
                        <div className="h-full rounded-full bg-[#f0fdf7]0 transition-all" style={{ width: `${pct}%` }} />
                      </div>

                      <button
                        onClick={() => navigate(`/messages?chatId=${req.ngoName}&message=Hi! I want to help with your urgent request for ${encodeURIComponent(req.title)}`)}
                        className="w-full h-10 rounded-xl bg-[#23b26d] hover:bg-[#1a9058] text-white text-[13px] font-bold flex items-center justify-center gap-2 transition"
                      >
                        Donate This <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {showModal && (
        <RequestFormModal
          initial={editingReq}
          onClose={() => { setShowModal(false); setEditingReq(null); }}
          onSave={editingReq?._id ? handleUpdate : handleCreate}
        />
      )}
    </div>
  );
}
