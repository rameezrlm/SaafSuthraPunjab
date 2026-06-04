import React, { useEffect, useState } from 'react';
import { MapPin, Phone, User, Activity, Eye, LayoutGrid, CheckCircle, Clock, Heart, Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import { useAppData } from '../../contexts/AppDataContext.jsx';
import { apiClient } from '../../utils/apiClient.js';
import { validatePhone } from '../../utils/validators.js';

function cx(...xs) {
  return xs.filter(Boolean).join(' ');
}

export function UpdateProfilePage() {
  const { user, updateUser } = useAuth();
  const { pushToast } = useToast();
  const { user: appUser } = useAppData();
  const [form, setForm] = useState({
    name: user?.name || '',
    location: '',
    phone: '',
  });
  const [touched, setTouched] = useState({});
  const [saving, setSaving] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);

  // Real stats from backend
  const myAds = appUser?.ads || [];
  const activeAds = myAds.filter(a => a.status === 'active').length;
  const totalViews = myAds.reduce((sum, a) => sum + (a.views || 0), 0);
  const soldAds = myAds.filter(a => a.status === 'sold' || a.status === 'inactive').length;
  const pendingAds = myAds.filter(a => a.status === 'pending' || a.status === 'moderated').length;

  useEffect(() => {
    async function loadProfile() {
      try {
        setLoadingProfile(true);
        const data = await apiClient.get('/profile/me');
        if (data.user) {
          setForm({
            name: data.user.name || '',
            location: data.user.address || '',
            phone: data.user.phone || '',
          });
        }
      } catch (err) {
        console.error('Failed to load profile', err);
      } finally {
        setLoadingProfile(false);
      }
    }
    loadProfile();
  }, []);

  const nameOk = form.name.trim().length >= 2;
  const locationOk = form.location.trim().length >= 0; // optional
  const phoneOk = form.phone.trim().length === 0 || validatePhone(form.phone) === null;
  const canSave = nameOk && phoneOk;

  async function save(e) {
    e.preventDefault();
    setTouched({ name: true, location: true, phone: true });
    if (!canSave) return;
    setSaving(true);
    try {
      const res = await apiClient.put('/profile/me', {
        name: form.name.trim(),
        phone: form.phone.trim(),
        address: form.location.trim(),
      });
      updateUser({ name: res.user?.name || form.name });
      pushToast({ type: 'success', title: 'Profile updated', message: 'Your changes have been saved.' });
    } catch (err) {
      pushToast({ type: 'error', title: 'Error', message: err?.message || 'Could not update profile.' });
    } finally {
      setSaving(false);
    }
  }

  const stats = [
    { label: 'Active Listings', value: activeAds, icon: LayoutGrid, color: 'text-white/800' },
    { label: 'Total Views', value: totalViews, icon: Eye, color: 'text-blue-500' },
    { label: 'Sold Items', value: soldAds, icon: CheckCircle, color: 'text-[#23b26d]' },
    { label: 'Pending / Rejected', value: pendingAds, icon: Clock, color: 'text-orange-500' },
    { label: 'Wishlist Count', value: 0, icon: Heart, color: 'text-rose-500' },
    { label: 'Total Ads', value: myAds.length, icon: Activity, color: 'text-emerald-400' },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight text-[#002f34]">Your Dashboard</h1>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="card p-4 flex flex-col items-center justify-center text-center transition transform hover:-translate-y-1 hover:shadow-[0_4px_12px_rgba(0,0,0,0.10)] cursor-default">
            <stat.icon className={cx("h-6 w-6 mb-2", stat.color)} />
            <div className="text-2xl font-bold">{stat.value}</div>
            <div className="text-xs text-[#6e6e6e] mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mt-6">
        {/* Uploaded Items Overview */}
        <div className="lg:col-span-2 card p-6">
          <h2 className="text-lg font-bold mb-4 text-[#002f34]">Uploaded Items Overview</h2>
          {loadingProfile ? (
            <div className="flex items-center justify-center h-24">
              <Loader2 className="h-6 w-6 animate-spin text-[#23b26d]" />
            </div>
          ) : myAds.length === 0 ? (
            <div className="text-[#999] text-sm py-4 text-center">No ads posted yet. <a href="/post" className="text-[#23b26d] font-bold hover:underline">Post your first ad</a></div>
          ) : (
            <div className="space-y-4">
              {myAds.slice(0, 5).map((item) => {
                const statusMap = {
                  active: { label: 'Active', class: 'bg-[#d0ede0] text-[#23b26d] border-[#d0ede0]' },
                  pending: { label: 'Pending', class: 'bg-orange-100 text-orange-800 border-orange-200' },
                  moderated: { label: 'Moderated', class: 'bg-rose-100 text-rose-800 border-rose-200' },
                  inactive: { label: 'Inactive', class: 'bg-[#f5f5f5] text-[#444] border-[#e8e8e8]' },
                };
                const s = statusMap[item.status] || statusMap.pending;
                return (
                  <div key={item.id} className="bg-white border border-[#e8e8e8] bg-white p-4 rounded-xl flex sm:flex-row flex-col sm:items-center justify-between border border-[#e8e8e8] hover:bg-white transition cursor-pointer">
                    <div className="font-semibold text-[#002f34] truncate">{item.title}</div>
                    <div className={cx('px-3 py-1 text-xs font-bold rounded-full mt-2 sm:mt-0 border shrink-0', s.class)}>
                      {s.label}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Edit Profile Quick Form */}
        <div className="card p-6">
          <h2 className="text-lg font-bold mb-4 text-[#002f34]">Edit Profile</h2>
          {loadingProfile ? (
            <div className="flex items-center justify-center h-24">
              <Loader2 className="h-6 w-6 animate-spin text-[#23b26d]" />
            </div>
          ) : (
            <form onSubmit={save} className="space-y-4">
              <label className="block">
                <div className="text-xs font-semibold text-[#6e6e6e]">Name</div>
                <div className="relative mt-1">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#999]" />
                  <input
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                    className={cx(
                      'w-full h-11 rounded-md pl-9 pr-3 border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#23b26d]/20',
                      touched.name && !nameOk ? 'border-rose-300' : 'border-[#d0ede0]'
                    )}
                    placeholder="Your name"
                  />
                </div>
                {touched.name && !nameOk && <div className="mt-1 text-xs text-rose-600">Enter at least 2 characters.</div>}
              </label>

              <label className="block">
                <div className="text-xs font-semibold text-[#6e6e6e]">Location / Address</div>
                <div className="relative mt-1">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#999]" />
                  <input
                    value={form.location}
                    onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                    className="w-full h-11 rounded-md pl-9 pr-3 border border-[#d0ede0] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#23b26d]/20"
                    placeholder="e.g. Lahore, PK"
                  />
                </div>
              </label>

              <label className="block">
                <div className="text-xs font-semibold text-[#6e6e6e]">Phone</div>
                <div className="relative mt-1">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#999]" />
                  <input
                    value={form.phone}
                    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                    onBlur={() => setTouched((t) => ({ ...t, phone: true }))}
                    className={cx(
                      'w-full h-11 rounded-md pl-9 pr-3 border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#23b26d]/20',
                      touched.phone && !phoneOk ? 'border-rose-300' : 'border-[#d0ede0]'
                    )}
                    placeholder="03001234567"
                    inputMode="tel"
                  />
                </div>
                {touched.phone && !phoneOk && <div className="mt-1 text-xs text-rose-600">{validatePhone(form.phone)}</div>}
              </label>

              <button
                type="submit"
                disabled={!canSave || saving}
                className={cx(
                  'w-full h-11 rounded-md bg-white border border-[#e8e8e8]-button font-semibold transition mt-2 flex items-center justify-center gap-2',
                  canSave && !saving ? 'border border-emerald-600 bg-[#23b26d] text-white hover:bg-[#1a9058]' : 'bg-[#e8e8e8] text-[#999] cursor-not-allowed'
                )}
              >
                {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</> : 'Save changes'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
