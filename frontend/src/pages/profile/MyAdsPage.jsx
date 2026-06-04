import React, { useState } from 'react';
import { Search, ChevronRight, LayoutList, MoreHorizontal, Pencil, PowerOff, Power, PackageCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppData } from '../../contexts/AppDataContext.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import { useConfirm } from '../../contexts/ConfirmContext.jsx';

export function MyAdsPage() {
  const { user } = useAppData();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('all');
  const [menuOpenId, setMenuOpenId] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const { pushToast } = useToast();
  const { confirm } = useConfirm();

  const [hasDraft, setHasDraft] = useState(false);
  const [draftAd, setDraftAd] = useState(null);

  React.useEffect(() => {
    const savedDraft = localStorage.getItem('relife_ad_draft');
    if (savedDraft) {
      try {
        const parsed = JSON.parse(savedDraft);
        if (parsed && parsed.form) {
          setHasDraft(true);
          setDraftAd({
            id: 'draft',
            title: parsed.form.title || 'Untitled Draft',
            price: parsed.form.price || 0,
            currency: parsed.form.currency || 'PKR',
            mode: parsed.form.mode || 'sale',
            status: 'draft',
            postedAt: new Date().toISOString(),
            images: parsed.draftImages || [],
            views: 0
          });
        }
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const handleEdit = (ad) => {
    if (ad.id === 'draft') {
      navigate('/post');
    } else {
      navigate('/post', { state: { editMode: true, ad } });
    }
    setMenuOpenId(null);
  };

  const handleDelete = async (id) => {
    const isConfirmed = await confirm({
      title: id === 'draft' ? 'Discard Draft' : 'Delete Ad',
      message: id === 'draft'
        ? 'Are you sure you want to discard this draft? This action cannot be undone.'
        : 'Are you sure you want to delete this ad? This action cannot be undone.'
    });
    if (!isConfirmed) return;
    try {
      if (id === 'draft') {
        localStorage.removeItem('relife_ad_draft');
        setHasDraft(false);
        setDraftAd(null);
        setActiveTab('all');
        pushToast({ type: 'success', title: 'Draft Discarded', message: 'Your listing draft has been removed.' });
      } else {
        const res = await user.deleteAd(id);
        if (res.success) {
          pushToast({ type: 'success', title: 'Deleted', message: 'Your ad has been removed.' });
        }
      }
    } catch (err) {
      pushToast({ type: 'error', title: 'Error', message: id === 'draft' ? 'Failed to discard draft.' : 'Failed to delete ad.' });
    }
    setMenuOpenId(null);
  };

  const handleToggleStatus = async (ad) => {
    setMenuOpenId(null);
    setTogglingId(ad.id);
    try {
      const res = await user.toggleAdStatus(ad.id);
      if (res.success) {
        const newStatus = ad.status === 'active' ? 'inactive' : 'active';
        pushToast({
          type: 'success',
          title: newStatus === 'active' ? 'Ad Activated' : 'Ad Deactivated',
          message: newStatus === 'active'
            ? 'Your ad is now live and visible to buyers.'
            : 'Your ad has been hidden from the marketplace.',
        });
      } else {
        pushToast({ type: 'error', title: 'Error', message: res.message || 'Failed to update ad status.' });
      }
    } catch (err) {
      pushToast({ type: 'error', title: 'Error', message: 'Failed to update ad status.' });
    } finally {
      setTogglingId(null);
    }
  };

  const collectedIds = React.useMemo(() => {
    try {
      const pickups = JSON.parse(localStorage.getItem('relife.ngo.pickups') || '[]');
      return pickups.filter(p => p.status === 'collected').map(p => p.donationId);
    } catch {
      return [];
    }
  }, []);

  const processedAds = user.ads.map(ad => {
    if (collectedIds.includes(ad.id)) {
      return { ...ad, status: 'donated' };
    }
    return ad;
  });

  const visibleAds = activeTab === 'drafts'
    ? (draftAd ? [draftAd] : [])
    : processedAds.filter(ad => {
        if (activeTab === 'all') return true;
        return ad.status === activeTab;
      });

  if (hasDraft && draftAd && activeTab === 'all') {
    visibleAds.push(draftAd);
  }

  const tabs = [
    { id: 'all',      label: `View all (${processedAds.length + (hasDraft ? 1 : 0)})` },
    { id: 'active',   label: `Active Ads (${processedAds.filter(a => a.status === 'active').length})` },
    { id: 'inactive', label: `Inactive Ads (${processedAds.filter(a => a.status === 'inactive').length})` },
    { id: 'donated',  label: `Donated (${processedAds.filter(a => a.status === 'donated').length})` },
    { id: 'drafts',   label: `Drafts (${hasDraft ? 1 : 0})` },
  ];

  return (
    <div className="max-w-5xl mx-auto page-fade">
      <div className="text-sm font-semibold text-[#999] mb-2 uppercase tracking-wide">Profile</div>
      <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#002f34] mb-7">Manage and view your Ads</h1>

      {/* Search Bar */}
      <div className="relative max-w-md mb-8">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#bbb]" />
        <input
          type="text"
          placeholder="Search by Ad Title"
          className="w-full h-12 pl-11 pr-4 rounded-xl border border-[#e8e8e8] bg-white focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 shadow-sm transition"
        />
      </div>

      {/* Tabs — only View All, Active, Inactive */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-5 py-2.5 rounded-full text-sm font-bold border transition duration-300 ${
              activeTab === tab.id
                ? 'bg-[#f0fdf7] border-[#e8e8e8]0 text-[#23b26d] shadow-sm'
                : 'bg-white border-[#e8e8e8] text-[#6e6e6e] hover:border-[#23b26d] hover:text-[#23b26d]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Packages Banner */}
      <div className="mb-10 text-[13px] font-semibold text-[#6e6e6e] flex items-center gap-1.5">
        Heavy discount on Packages
        <Link to="/packages" className="text-[#23b26d] hover:text-[#23b26d] hover:underline inline-flex items-center transition">
          View Packages <ChevronRight className="h-4 w-4 ml-0.5 relative top-[1px]" />
        </Link>
      </div>

      {/* Ads List Content */}
      {visibleAds.length === 0 ? (
        <div className="rounded-lg border border-[#e8e8e8] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-12 sm:p-20 text-center flex flex-col items-center justify-center">
          <div className="h-20 w-20 rounded-full bg-[#f5f5f5] flex items-center justify-center mb-5">
            <LayoutList className="h-10 w-10 text-slate-300" />
          </div>
          <h2 className="text-xl font-bold text-[#002f34] mb-2">No ads found</h2>
          <p className="text-[#999] max-w-sm mb-7">You don't have any ads matching this filter. Start selling items to populate this list.</p>
          <Link to="/post" className="border border-emerald-600 bg-[#23b26d] hover:bg-[#1a9058] text-white font-bold h-12 px-8 rounded-full flex items-center justify-center shadow-[0_1px_3px_rgba(0,0,0,0.08)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.10)] transition">
            Post an Ad
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4 animate-fadeIn">
          {visibleAds.map(ad => {
            const isActive = ad.status === 'active';
            const isDraft = ad.status === 'draft';
            const isToggling = togglingId === ad.id;

            return (
              <div key={ad.id} className="rounded-md border border-[#e8e8e8] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)] overflow-hidden group hover:border-[#23b26d] transition relative flex flex-col">
                {/* Image */}
                <div className="relative aspect-[4/3] w-full bg-[#f5f5f5] flex-shrink-0 overflow-hidden">
                  <Link to={isDraft ? "/post" : `/product/${ad.id}`} className="block h-full w-full">
                    {ad.images && ad.images.length > 0 ? (
                      <img src={ad.images[0]} alt={ad.title} className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-300" />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-[#bbb] text-xs">No Image</div>
                    )}
                  </Link>

                  {/* Mode badge */}
                  <div className="absolute top-2 left-2 bg-white/95 px-2 py-0.5 rounded-full text-[9px] font-black text-emerald-700 shadow-sm capitalize pointer-events-none border border-emerald-100/50">
                    {ad.mode}
                  </div>

                  {/* Status badge */}
                  <div className={`absolute top-2 right-9 px-2 py-0.5 rounded-full text-[9px] font-black shadow-sm capitalize pointer-events-none border ${
                    isDraft 
                      ? 'bg-amber-500 text-white border-amber-600/15'
                      : ad.status === 'donated'
                        ? 'bg-[#f0fdf7] text-[#23b26d] border-[#d0ede0]'
                        : isActive
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-slate-400 text-white border-slate-500/15'
                  }`}>
                    {isDraft ? 'Draft' : ad.status === 'donated' ? 'Donated' : isActive ? 'Active' : 'Inactive'}
                  </div>

                  {/* Three-dot menu */}
                  <div className="absolute top-2 right-2 flex flex-col items-end">
                    <button
                      onClick={() => setMenuOpenId(menuOpenId === ad.id ? null : ad.id)}
                      className="h-6 w-6 rounded-full bg-white/95 flex items-center justify-center text-[#6e6e6e] hover:text-[#23b26d] shadow-sm hover:scale-105 transition"
                    >
                      <MoreHorizontal className="h-3.5 w-3.5" />
                    </button>

                    {menuOpenId === ad.id && (
                      <div className="mt-1 w-32 bg-white rounded-lg shadow-[0_4px_16px_rgba(0,0,0,0.12)] border border-[#f0f0f0] py-0.5 z-10 animate-scaleIn origin-top-right">
                        <button onClick={() => handleEdit(ad)} className="w-full px-3 py-1.5 text-left text-xs font-bold text-[#444] hover:bg-[#f0fdf7] hover:text-[#23b26d] transition flex items-center gap-1.5">
                          <Pencil className="h-2.5 w-2.5" /> {isDraft ? 'Resume' : 'Edit'}
                        </button>
                        <button onClick={() => handleDelete(ad.id)} className="w-full px-3 py-1.5 text-left text-xs font-bold text-rose-600 hover:bg-rose-50 transition">
                          {isDraft ? 'Discard' : 'Delete'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Card body */}
                <div className="p-3.5 flex flex-col flex-1">
                  <Link to={isDraft ? "/post" : `/product/${ad.id}`} className="block mb-0.5 group-hover:text-[#23b26d]">
                    <h3 className="font-bold text-[13px] text-[#002f34] truncate mb-0.5 group-hover:text-[#23b26d] transition">{ad.title}</h3>
                    <div className="text-emerald-700 text-[12px] font-black mb-2.5">
                      {ad.mode === 'donate' ? 'Donation' : `${ad.currency || 'PKR'} ${ad.price}`}
                    </div>
                  </Link>

                  {/* Views row */}
                  <Link to={isDraft ? "/post" : `/product/${ad.id}`} className="block">
                    <div className="flex justify-between items-center bg-[#fafafa] p-2 rounded-lg text-[10px] font-extrabold text-[#444] mb-3 hover:bg-[#f5f5f5]/70 transition">
                      <span className="flex items-center gap-1">
                        <div className={`h-1.5 w-1.5 rounded-full shadow-sm ${isDraft ? 'bg-amber-500' : isActive ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                        <span className="capitalize">{ad.status}</span>
                      </span>
                      <span className="text-[#999]">{ad.views || 0} Views</span>
                    </div>
                  </Link>

                  {/* Deactivate / Activate or Continue button */}
                  {isDraft ? (
                    <button
                      onClick={() => handleEdit(ad)}
                      className="mt-auto w-full h-8.5 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 border border-emerald-600 bg-[#23b26d] hover:bg-[#1a9058] text-white shadow-sm transition active:scale-95"
                    >
                      <Pencil className="h-3.5 w-3.5" /> Continue Editing
                    </button>
                  ) : ad.status === 'donated' ? (
                    <div className="mt-auto w-full h-8.5 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 border border-[#d0ede0] bg-[#f0fdf7] text-[#23b26d] shadow-sm cursor-default">
                      <PackageCheck className="h-3.5 w-3.5" /> Donated
                    </div>
                  ) : (
                    <button
                      onClick={() => handleToggleStatus(ad)}
                      disabled={isToggling}
                      className={`mt-auto w-full h-8.5 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 transition active:scale-95 ${
                        isToggling
                          ? 'bg-[#f5f5f5] text-[#bbb] cursor-not-allowed'
                          : isActive
                            ? 'border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                            : 'border border-[#d0ede0] bg-[#f0fdf7] text-[#23b26d] hover:bg-[#d0ede0]'
                      }`}
                    >
                      {isToggling ? (
                        <span className="h-3.5 w-3.5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
                      ) : isActive ? (
                        <><PowerOff className="h-3.5 w-3.5" /> Deactivate</>
                      ) : (
                        <><Power className="h-3.5 w-3.5" /> Activate</>
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
