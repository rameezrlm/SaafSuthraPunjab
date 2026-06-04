import React, { useEffect, useMemo, useState } from 'react';
import { Check, Search, X, Sparkles, Eye, Image as ImageIcon, AlertCircle, Clock } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import { useConfirm } from '../../contexts/ConfirmContext.jsx';
import { formatPricePKR } from '../../utils/format.js';

function cx(...xs) {
  return xs.filter(Boolean).join(' ');
}

export function AdminListingsPage() {
  const { admin } = useAppData();
  const { pushToast } = useToast();
  const { confirm } = useConfirm();
  
  // All Listings states
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);
  const [q, setQ] = useState('');
  
  // Premium Ad requests states
  const [activeTab, setActiveTab] = useState('simple'); // 'simple' | 'premium' | 'active_premium'
  const [premiumRequests, setPremiumRequests] = useState([]);
  const [loadingPremium, setLoadingPremium] = useState(false);
  const [zoomReceiptUrl, setZoomReceiptUrl] = useState(null);

  // Fetch all listings
  const fetchAllListings = () => {
    setLoading(true);
    admin
      .listings()
      .then((l) => setItems(l))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchAllListings();
  }, [admin]);

  // Fetch premium requests when tab shifts
  useEffect(() => {
    if (activeTab === 'premium') {
      setLoadingPremium(true);
      admin
        .getPremiumRequests()
        .then((l) => setPremiumRequests(l))
        .catch(() => setPremiumRequests([]))
        .finally(() => setLoadingPremium(false));
    }
  }, [activeTab, admin]);

  // Filter listings based on categories/types
  const simpleAds = useMemo(() => {
    return items.filter((p) => !p.isFeatured && p.premiumStatus !== 'pending');
  }, [items]);

  const activePremiumAds = useMemo(() => {
    return items.filter((p) => p.isFeatured);
  }, [items]);

  const filteredSimple = useMemo(() => {
    return simpleAds.filter((p) => !q || p.title.toLowerCase().includes(q.toLowerCase()));
  }, [simpleAds, q]);

  const filteredActivePremium = useMemo(() => {
    return activePremiumAds.filter((p) => !q || p.title.toLowerCase().includes(q.toLowerCase()));
  }, [activePremiumAds, q]);

  // Approve normal listings status to live
  const handleApprove = async (p) => {
    const targetId = p._id || p.id;
    try {
      await admin.updateProductStatus(targetId, 'available');
      setItems(prev => prev.map(item => (item._id || item.id) === targetId ? { ...item, status: 'available' } : item));
      pushToast({ type: 'success', title: 'Listing Approved', message: 'Product is now live on the marketplace.' });
    } catch (err) {
      pushToast({ type: 'error', title: 'Action Failed', message: err.message });
    }
  };

  // Delete listings
  const handleDelete = async (p) => {
    const targetId = p._id || p.id;
    const isConfirmed = await confirm({
      title: 'Delete Listing',
      message: `Are you sure you want to delete "${p.title}"? This action cannot be undone.`
    });
    if (!isConfirmed) return;
    try {
      await admin.deleteProduct(targetId);
      setItems(prev => prev.filter(item => (item._id || item.id) !== targetId));
      setPremiumRequests(prev => prev.filter(item => (item._id || item.id) !== targetId));
      pushToast({ type: 'success', title: 'Listing Deleted', message: 'The product has been removed.' });
    } catch (err) {
      pushToast({ type: 'error', title: 'Action Failed', message: err.message });
    }
  };

  // Expire Premium status manually
  const handleExpirePremium = async (p) => {
    const targetId = p._id || p.id;
    const isConfirmed = await confirm({
      title: 'Expire Premium Ad',
      message: `Are you sure you want to expire the premium featured status for "${p.title}"? This will return it to a standard listing.`,
      confirmText: 'Expire',
      type: 'danger',
    });
    if (!isConfirmed) return;

    try {
      await admin.verifyPremiumAd(targetId, 'expired');
      pushToast({ type: 'success', title: 'Premium Expired', message: `"${p.title}" has been successfully returned to standard status.` });
      fetchAllListings();
    } catch (err) {
      pushToast({ type: 'error', title: 'Action Failed', message: err.message });
    }
  };

  // Premium Verification Actions
  const handleApprovePremium = async (p) => {
    const targetId = p._id || p.id;
    const isConfirmed = await confirm({
      title: 'Approve Premium Ad',
      message: `Verify transaction slip and promote "${p.title}" to Featured status?`,
      confirmText: 'Approve',
      type: 'success',
    });
    if (!isConfirmed) return;

    try {
      await admin.verifyPremiumAd(targetId, 'approved');
      setPremiumRequests(prev => prev.filter(item => (item._id || item.id) !== targetId));
      // Refresh all listings to sync states
      fetchAllListings();
      pushToast({ type: 'success', title: 'Ad Promoted!', message: `"${p.title}" is now featured on top preferences.` });
    } catch (err) {
      pushToast({ type: 'error', title: 'Verification Failed', message: err.message });
    }
  };

  const handleRejectPremium = async (p) => {
    const targetId = p._id || p.id;
    const isConfirmed = await confirm({
      title: 'Reject Premium Request',
      message: `Reject slip verification for "${p.title}"? This will return it to standard status.`,
      confirmText: 'Reject',
      type: 'danger',
    });
    if (!isConfirmed) return;

    try {
      await admin.verifyPremiumAd(targetId, 'rejected');
      setPremiumRequests(prev => prev.filter(item => (item._id || item.id) !== targetId));
      fetchAllListings();
      pushToast({ type: 'info', title: 'Request Rejected', message: 'Payment verification rejected.' });
    } catch (err) {
      pushToast({ type: 'error', title: 'Rejection Failed', message: err.message });
    }
  };

  if (loading && activeTab !== 'premium') return <Skeleton className="h-[520px] w-full" />;

  return (
    <div className="space-y-5">
      
      {/* ── Header ── */}
      <header className="rounded-lg border border-[#e8e8e8] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-bold tracking-tight text-xl">Manage listings</h1>
            <p className="mt-1 text-sm text-[#6e6e6e]">Review, verify premium requests, and moderate active platform listings.</p>
          </div>
        </div>

        {activeTab !== 'premium' && (
          <div className="mt-4 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#999]" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={`Search ${activeTab === 'active_premium' ? 'premium' : 'standard'} listings...`}
              className="w-full h-11 rounded-md pl-9 pr-3 border border-[#e8e8e8] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#23b26d]/20"
            />
          </div>
        )}
      </header>

      {/* ── Tab Switcher ── */}
      <div className="flex gap-6 border-b border-[#e8e8e8] pb-1 px-1">
        <button
          onClick={() => setActiveTab('simple')}
          className={cx(
            "pb-2 text-sm font-bold border-b-2 transition-all duration-150 outline-none",
            activeTab === 'simple' ? "border-[#23b26d] text-[#23b26d]" : "border-transparent text-[#6e6e6e] hover:text-[#002f34]"
          )}
        >
          Simple Ads ({filteredSimple.length})
        </button>
        <button
          onClick={() => setActiveTab('premium')}
          className={cx(
            "pb-2 text-sm font-bold border-b-2 transition-all duration-150 flex items-center gap-1.5 outline-none",
            activeTab === 'premium' ? "border-[#23b26d] text-[#23b26d]" : "border-transparent text-[#6e6e6e] hover:text-[#002f34]"
          )}
        >
          Premium Requests
          {premiumRequests.length > 0 && (
            <span className="h-4.5 min-w-4.5 px-1.5 py-0.5 rounded-full bg-rose-500 text-[9px] font-black text-white animate-pulse">
              {premiumRequests.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('active_premium')}
          className={cx(
            "pb-2 text-sm font-bold border-b-2 transition-all duration-150 flex items-center gap-1.5 outline-none",
            activeTab === 'active_premium' ? "border-[#23b26d] text-[#23b26d]" : "border-transparent text-[#6e6e6e] hover:text-[#002f34]"
          )}
        >
          Active Premium Ads ({filteredActivePremium.length})
        </button>
      </div>

      {/* ── Main Tab Content ── */}
      {activeTab === 'simple' ? (
        <section className="rounded-lg border border-[#e8e8e8] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)] overflow-hidden animate-fadeIn">
          <div className="overflow-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-[#fafafa] text-[#6e6e6e]">
                <tr>
                  <th className="text-left font-semibold px-5 py-3">Listing</th>
                  <th className="text-left font-semibold px-5 py-3">Price</th>
                  <th className="text-left font-semibold px-5 py-3">Status</th>
                  <th className="text-right font-semibold px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSimple.map((p) => (
                  <tr key={p._id || p.id} className="border-t border-[#e8e8e8]">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <img src={p.images?.[0]?.url || p.images?.[0]} alt="" className="h-12 w-12 rounded-md object-cover border border-[#e8e8e8]" />
                        <div className="min-w-0">
                          <div className="font-semibold truncate flex items-center gap-1.5">
                            {p.title}
                          </div>
                          <div className="text-xs text-[#6e6e6e] truncate">{p.seller?.name || 'Seller'}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 font-semibold">{formatPricePKR(p.price)}</td>
                    <td className="px-5 py-4">
                      <span className={cx(
                        'px-2 py-1 rounded-md text-xs font-semibold uppercase tracking-wider',
                        p.status === 'available' ? 'bg-[#f0fdf7] text-[#002f34]' : 
                        p.status === 'pending' ? 'bg-amber-500/10 text-amber-900' : 'bg-[#f5f5f5] text-[#6e6e6e]'
                      )}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        {p.status === 'pending' && (
                          <button
                            type="button"
                            onClick={() => handleApprove(p)}
                            className="h-10 px-3 rounded-md border border-emerald-600 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-[0_1px_3px_rgba(0,0,0,0.08)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.10)] hover:-translate-y-0.5 transition inline-flex items-center gap-2 cursor-pointer"
                          >
                            <Check className="h-4 w-4" />
                            Approve
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDelete(p)}
                          className="h-10 px-3 rounded-md border border-rose-200 bg-rose-50/80 text-rose-900 font-semibold hover:-translate-y-0.5 transition inline-flex items-center gap-2 cursor-pointer"
                        >
                          <X className="h-4 w-4" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!filteredSimple.length && (
                  <tr>
                    <td colSpan={4} className="px-5 py-10 text-center text-[#6e6e6e]">
                      No standard listings found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      ) : activeTab === 'premium' ? (
        /* PREMIUM VERIFICATION QUEUE VIEW */
        <section className="rounded-lg border border-[#e8e8e8] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)] overflow-hidden animate-fadeIn">
          {loadingPremium ? (
            <div className="p-16 text-center">
              <span className="w-10 h-10 border-4 border-[#23b26d] border-t-transparent rounded-full animate-spin inline-block mb-3" />
              <div className="text-sm font-bold text-[#002f34]">Loading premium requests...</div>
            </div>
          ) : premiumRequests.length === 0 ? (
            <div className="text-center py-20 text-[#999] bg-[#fafafa]/50">
              <Sparkles className="h-12 w-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-[#444] mb-1">No Premium Requests Pending</h3>
              <p className="text-xs max-w-sm mx-auto leading-relaxed font-medium">When standard users pay and upload payment transaction receipts to promote their listings, requests will populate here.</p>
            </div>
          ) : (
            <div className="overflow-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-[#fafafa] text-[#6e6e6e]">
                  <tr>
                    <th className="text-left font-semibold px-5 py-3">Listing Details</th>
                    <th className="text-left font-semibold px-5 py-3">Price</th>
                    <th className="text-left font-semibold px-5 py-3">Transaction Slip</th>
                    <th className="text-right font-semibold px-5 py-3">Premium Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {premiumRequests.map((p) => (
                    <tr key={p._id || p.id} className="border-t border-[#e8e8e8]">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <img src={p.images?.[0]?.url || p.images?.[0]} alt="" className="h-12 w-12 rounded-md object-cover border border-[#e8e8e8]" />
                          <div className="min-w-0">
                            <div className="font-semibold truncate">{p.title}</div>
                            <div className="text-xs text-[#23b26d] font-bold">Seller: {p.seller?.name || 'Seller'} ({p.seller?.email})</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 font-semibold">{formatPricePKR(p.price)}</td>
                      <td className="px-5 py-4">
                        {p.premiumReceipt ? (
                          <button
                            type="button"
                            onClick={() => setZoomReceiptUrl(p.premiumReceipt)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50/50 hover:bg-emerald-100/60 text-emerald-800 text-xs font-bold transition shadow-sm cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" /> View Slip
                          </button>
                        ) : (
                          <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-md border border-rose-100 flex items-center gap-1 w-max">
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" /> Missing Slip
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            disabled={!p.premiumReceipt}
                            onClick={() => handleApprovePremium(p)}
                            className="h-9 px-3.5 rounded-lg border border-emerald-600 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm hover:shadow transition inline-flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                          >
                            <Check className="h-3.5 w-3.5" /> Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRejectPremium(p)}
                            className="h-9 px-3.5 rounded-lg border border-rose-200 bg-rose-50/80 hover:bg-rose-100 text-rose-950 text-xs font-bold transition inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <X className="h-3.5 w-3.5" /> Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : (
        /* ACTIVE PREMIUM ADS VIEW */
        <section className="rounded-lg border border-[#e8e8e8] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)] overflow-hidden animate-fadeIn">
          <div className="overflow-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-[#fafafa] text-[#6e6e6e]">
                <tr>
                  <th className="text-left font-semibold px-5 py-3">Featured Listing</th>
                  <th className="text-left font-semibold px-5 py-3">Price</th>
                  <th className="text-left font-semibold px-5 py-3">Transaction Slip</th>
                  <th className="text-right font-semibold px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredActivePremium.map((p) => (
                  <tr key={p._id || p.id} className="border-t border-[#e8e8e8]">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <img src={p.images?.[0]?.url || p.images?.[0]} alt="" className="h-12 w-12 rounded-md object-cover border border-[#e8e8e8]" />
                        <div className="min-w-0">
                          <div className="font-semibold truncate flex items-center gap-1.5">
                            {p.title}
                            <span className="inline-flex items-center gap-0.5 text-[9px] font-extrabold uppercase tracking-wide text-amber-600 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded-md animate-pulse">
                              Premium
                            </span>
                          </div>
                          <div className="text-xs text-[#23b26d] font-bold">Seller: {p.seller?.name || 'Seller'} ({p.seller?.email})</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 font-semibold">{formatPricePKR(p.price)}</td>
                    <td className="px-5 py-4">
                      {p.premiumReceipt ? (
                        <button
                          type="button"
                          onClick={() => setZoomReceiptUrl(p.premiumReceipt)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50/50 hover:bg-emerald-100/60 text-emerald-800 text-xs font-bold transition shadow-sm cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" /> View Slip
                        </button>
                      ) : (
                        <span className="text-xs text-slate-500 font-bold">No receipt uploaded</span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleExpirePremium(p)}
                          className="h-10 px-3 rounded-md border border-amber-600 bg-amber-50/80 hover:bg-amber-100 text-amber-900 font-bold transition inline-flex items-center gap-1.5 cursor-pointer shadow-sm hover:scale-95"
                        >
                          <Clock className="h-4 w-4 text-amber-600" /> Expire Premium
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(p)}
                          className="h-10 px-3 rounded-md border border-rose-200 bg-rose-50/80 text-rose-900 font-semibold hover:-translate-y-0.5 transition inline-flex items-center gap-2 cursor-pointer animate-fadeIn"
                        >
                          <X className="h-4 w-4" /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!filteredActivePremium.length && (
                  <tr>
                    <td colSpan={4} className="px-5 py-10 text-center text-[#6e6e6e]">
                      No active premium ads found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* ── Transaction Slip Zoom Overlay Modal ── */}
      {zoomReceiptUrl && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/80 animate-fadeIn" onClick={() => setZoomReceiptUrl(null)} />
          <div className="relative w-full max-w-lg bg-white rounded-xl shadow-[0_4px_24px_rgba(0,0,0,0.18)] overflow-hidden flex flex-col max-h-[85vh] animate-slideUp">
            
            {/* Header */}
            <div className="px-5 py-4 border-b border-[#f0f0f0] bg-[#f0fdf7] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <ImageIcon className="h-5 w-5 text-[#23b26d]" />
                <h3 className="font-bold text-[#002f34] text-sm">Payment Slip Verification</h3>
              </div>
              <button 
                onClick={() => setZoomReceiptUrl(null)} 
                className="h-7 w-7 rounded-full bg-white flex items-center justify-center border border-[#e8e8e8] text-[#999] hover:text-[#444] shadow-sm transition"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Receipt Image Display */}
            <div className="p-4 flex-1 overflow-auto bg-slate-900 flex items-center justify-center max-h-[60vh]">
              <img src={zoomReceiptUrl} alt="Transaction Slip" className="max-w-full max-h-full object-contain rounded border border-slate-800" />
            </div>

            {/* Footer */}
            <div className="px-5 py-3 border-t border-[#f0f0f0] bg-[#fafafa]/60 text-right shrink-0">
              <button
                onClick={() => setZoomReceiptUrl(null)}
                className="px-5 py-2 bg-[#f5f5f5] hover:bg-[#e8e8e8] text-[#444] font-bold text-xs rounded-lg border border-[#e8e8e8] transition active:scale-95"
              >
                Close View
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
