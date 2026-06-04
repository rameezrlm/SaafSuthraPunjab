import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Sparkles, Plus, Trash2, X, Check, Loader2,
  HeartHandshake, ImageIcon, Calendar, AlertCircle, Gift, Upload
} from 'lucide-react';
import { DonationsHeader } from '../../components/layout/DonationsHeader.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import { apiClient } from '../../utils/apiClient.js';

function cx(...xs) { return xs.filter(Boolean).join(' '); }

const EMPTY_FORM = {
  title: '', description: '', imageUrl: '', donationId: ''
};

// Modal for NGO to post success stories
function StoryFormModal({ onClose, onSave }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [donations, setDonations] = useState([]);
  const [loadingDonations, setLoadingDonations] = useState(true);
  const [saving, setSaving] = useState(false);
  const { pushToast } = useToast();

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        pushToast({ type: 'warning', title: 'File Too Large', message: 'Image must be under 10MB.' });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        set('imageUrl', reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  useEffect(() => {
    apiClient.get('/impact-updates/my-donations')
      .then(res => setDonations(res.donations || []))
      .catch(() => setDonations([]))
      .finally(() => setLoadingDonations(false));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      pushToast({ type: 'warning', title: 'Missing Fields', message: 'Title and description are required.' });
      return;
    }
    setSaving(true);
    try {
      await onSave(form);
      onClose();
    } catch (err) {
      pushToast({ type: 'error', title: 'Error', message: err?.message || 'Could not save success story.' });
    } finally {
      setSaving(false);
    }
  }

  const inputCls = "w-full h-11 rounded-xl border border-[#e8e8e8] px-3 text-[14px] font-medium focus:outline-none focus:border-[#e8e8e8]0 focus:ring-2 focus:ring-[#23b26d]-400/20 transition bg-white";
  const labelCls = "block text-[12px] font-bold text-[#444] mb-1.5";

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/50 " onClick={onClose} />
      <div className="relative w-full max-w-lg bg-white rounded-md shadow-[0_4px_20px_rgba(0,0,0,0.14)] border border-[#f0f0f0] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#f0f0f0] flex items-center justify-between bg-[#f0fdf7] shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-[#23b26d] flex items-center justify-center">
              <Sparkles className="h-4.5 w-4.5 text-white" />
            </div>
            <h3 className="font-bold text-[#002f34] text-[16px]">
              Post Success Story
            </h3>
          </div>
          <button onClick={onClose} className="h-8 w-8 rounded-full hover:bg-[#f5f5f5] flex items-center justify-center transition text-[#bbb] hover:text-[#444]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1 scrollbar-thin">
          {/* Title */}
          <div>
            <label className={labelCls}>Story Title <span className="text-rose-500">*</span></label>
            <input
              value={form.title}
              onChange={e => set('title', e.target.value)}
              placeholder='e.g. "Furniture Delivered to Local School"'
              maxLength={120}
              className={inputCls}
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className={labelCls}>Impact Details <span className="text-rose-500">*</span></label>
            <textarea
              value={form.description}
              onChange={e => set('description', e.target.value)}
              placeholder="Explain how this donation was used and who benefited from it..."
              maxLength={1500}
              rows={4}
              className="w-full rounded-xl border border-[#e8e8e8] px-3 py-2.5 text-[14px] font-medium focus:outline-none focus:border-[#e8e8e8]0 focus:ring-2 focus:ring-[#23b26d]-400/20 transition resize-none bg-white"
              required
            />
          </div>

          {/* File Upload Selector */}
          <div>
            <label className={labelCls}>Impact Photo (optional)</label>
            <div className="relative group aspect-[16/7] rounded-md border-2 border-dashed border-[#e8e8e8] bg-white overflow-hidden flex flex-col items-center justify-center transition hover:border-[#23b26d]">
              {form.imageUrl ? (
                <>
                  <img src={form.imageUrl} alt="Preview" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => set('imageUrl', '')}
                    className="absolute top-2.5 right-2.5 h-8 w-8 rounded-full bg-rose-500/90 hover:bg-rose-600 text-white flex items-center justify-center shadow-lg transition active:scale-95 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </>
              ) : (
                <label className="cursor-pointer flex flex-col items-center p-4 text-center w-full h-full justify-center">
                  <Upload className="h-7 w-7 text-[#bbb] mb-2 group-hover:text-white/800 transition" />
                  <span className="text-[13px] font-bold text-[#999] group-hover:text-[#23b26d] transition">
                    Click to upload photo
                  </span>
                  <span className="text-[10px] text-[#bbb] mt-0.5">
                    PNG, JPG, or WEBP (Max 10MB)
                  </span>
                  <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                </label>
              )}
            </div>
          </div>

          {/* Linked Donation */}
          <div>
            <label className={labelCls}>Link to Received Donation (optional)</label>
            {loadingDonations ? (
              <div className="flex items-center gap-2 text-xs text-[#999]">
                <Loader2 className="h-3 w-3 animate-spin text-[#23b26d]" /> Loading donations...
              </div>
            ) : donations.length === 0 ? (
              <div className="text-[12px] text-amber-600 bg-amber-50 p-2.5 rounded-xl border border-amber-200 font-semibold">
                No received donations found. Linked donors will get automated notifications.
              </div>
            ) : (
              <select
                value={form.donationId}
                onChange={e => set('donationId', e.target.value)}
                className={inputCls}
              >
                <option value="">-- Select a Donation --</option>
                {donations.map(d => (
                  <option key={d._id} value={d._id}>
                    {d.title} ({new Date(d.createdAt).toLocaleDateString()})
                  </option>
                ))}
              </select>
            )}
            <p className="text-[10px] text-[#bbb] font-semibold mt-1">
              Selecting a donation will instantly notify the donor saying: "See how your donation made a difference!"
            </p>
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
              {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</> : <><Check className="h-4 w-4" /> Share Story</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function SuccessStoriesPage() {
  const { role, ngoStatus, user } = useAuth();
  const { pushToast } = useToast();
  const navigate = useNavigate();

  const isNgo = role === 'ngo';

  // State
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const fetchStories = () => {
    setLoading(true);
    const endpoint = isNgo ? '/impact-updates/me' : '/impact-updates/public';
    apiClient.get(endpoint)
      .then(res => setStories(res.updates || []))
      .catch(() => setStories([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchStories();
  }, [role]);

  async function handleCreate(form) {
    const res = await apiClient.post('/impact-updates', form);
    if (res.success) {
      pushToast({ type: 'success', title: 'Story Posted!', message: 'Your success story has been published to the public wall.' });
      fetchStories();
    } else throw new Error(res.message);
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this success story?')) return;
    setDeletingId(id);
    try {
      const res = await apiClient.delete(`/impact-updates/${id}`);
      if (res.success) {
        pushToast({ type: 'info', title: 'Deleted', message: 'Success story removed.' });
        setStories(prev => prev.filter(s => s._id !== id));
      }
    } catch {
      pushToast({ type: 'error', title: 'Error', message: 'Could not delete story.' });
    } finally {
      setDeletingId(null);
    }
  }

  // NGO Pending approval check
  if (isNgo && ngoStatus !== 'approved') {
    return (
      <div className="max-w-xl mx-auto text-center py-20 px-4">
        <AlertCircle className="h-12 w-12 text-slate-300 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-[#444] mb-2">NGO Approval Required</h2>
        <p className="text-[#999] text-sm">Your account must be approved before you can post success stories.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto pb-20 px-4 sm:px-0 space-y-6">
      
      <DonationsHeader />

      {/* NGO Control Header */}
      {isNgo && (
        <div className="bg-white border border-[#f0f0f0] p-6 rounded-lg shadow-sm mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#002f34] tracking-tight flex items-center gap-2">
              <Sparkles className="h-5.5 w-5.5 text-[#23b26d]" /> Share Your Impact
            </h2>
            <p className="text-xs text-[#999] font-semibold mt-0.5">Publish photos and stories of how donations helped communities.</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="h-10 px-5 rounded-xl bg-[#23b26d] hover:bg-[#1a9058] text-white font-bold text-[13px] flex items-center gap-2 transition shrink-0 active:scale-95 shadow-sm cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Post Success Story
          </button>
        </div>
      )}

      {/* Content Feed */}
      {loading ? (
        <div className="max-w-4xl mx-auto w-full space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-32 rounded-xl bg-[#f5f5f5] animate-pulse" />
          ))}
        </div>
      ) : stories.length === 0 ? (
        <div className="text-center py-20 bg-white border border-[#f0f0f0] rounded-md shadow-sm">
          <HeartHandshake className="h-14 w-14 text-slate-200 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-[#6e6e6e] mb-1">No success stories shared yet</h3>
          <p className="text-sm text-[#bbb] px-4">
            {isNgo
              ? "Share your first impact story to build community trust and notify your donors!"
              : "NGOs will share beautiful updates here as donations get delivered to families."
            }
          </p>
          {isNgo && (
            <button
              onClick={() => setShowModal(true)}
              className="mt-5 h-10 px-5 rounded-xl bg-[#23b26d] text-white font-bold text-xs hover:bg-[#1a9058] transition"
            >
              Share Your First Impact Story
            </button>
          )}
        </div>
      ) : (
        <div className="max-w-4xl mx-auto w-full space-y-4">
          {stories.map(story => (
            <div key={story._id} className="bg-white rounded-xl border border-[#f0f0f0] shadow-sm overflow-hidden flex flex-col md:flex-row hover:shadow-md transition duration-300 animate-fadeIn">
              {/* Photo (on left on desktop, top on mobile) */}
              <div className="relative h-32 md:h-32 md:w-52 bg-[#fafafa] flex items-center justify-center overflow-hidden border-b md:border-b-0 md:border-r border-[#f0f0f0] shrink-0 group">
                {story.imageUrl ? (
                  <img
                    src={story.imageUrl}
                    alt={story.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-300"
                  />
                ) : (
                  <div className="w-full h-32 md:h-full bg-gradient-to-br from-emerald-50 to-teal-100/50 flex flex-col items-center justify-center text-[#23b26d] p-4 text-center">
                    <HeartHandshake className="h-7 w-7 mb-1 opacity-80" />
                    <span className="text-[9px] font-bold uppercase tracking-wider text-[#23b26d]">Relife Impact Update</span>
                  </div>
                )}
                
                {/* Date badge */}
                <div className="absolute right-2 top-2 bg-white/95 border border-[#f0f0f0] rounded-xl px-2 py-0.5 text-[9px] font-bold text-[#999] shadow-sm flex items-center gap-1">
                  <Calendar className="h-3 w-3 text-[#23b26d]" />
                  {new Date(story.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </div>
              </div>

              {/* Text Info (on right on desktop) */}
              <div className="p-4 flex-1 flex flex-col gap-2 justify-between">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#23b26d] bg-[#f0fdf7] px-2 py-0.5 rounded-lg border border-[#e8e8e8]">
                      <HeartHandshake className="h-3 w-3 shrink-0" />
                      {story.ngoName}
                    </span>
                    
                    {/* Delete button (NGO Owner only) */}
                    {isNgo && (
                      <button
                        disabled={deletingId === story._id}
                        onClick={() => handleDelete(story._id)}
                        className="text-[#bbb] hover:text-rose-600 p-1 rounded-lg hover:bg-rose-50 transition"
                        title="Delete Story"
                      >
                        {deletingId === story._id ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
                        )}
                      </button>
                    )}
                  </div>

                  <div className="space-y-0.5">
                    <h3 className="font-bold text-[#002f34] text-[15px] leading-snug">{story.title}</h3>
                    <p className="text-[12px] text-[#6e6e6e] font-medium leading-relaxed">{story.description}</p>
                  </div>
                </div>

                {/* Associated Donation Item */}
                {story.donation && (
                  <div className="pt-2 border-t border-[#f0f0f0] flex items-center justify-between">
                    <span className="text-[10px] font-black text-[#bbb] uppercase tracking-wider">Associated Donation</span>
                    <span className="text-[12px] font-bold text-[#23b26d] flex items-center gap-1">
                      <Gift className="h-3.5 w-3.5 shrink-0 text-[#23b26d]" />
                      {story.donation?.title || 'Donated Item'}
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Form Modal */}
      {showModal && (
        <StoryFormModal
          onClose={() => setShowModal(false)}
          onSave={handleCreate}
        />
      )}
    </div>
  );
}
