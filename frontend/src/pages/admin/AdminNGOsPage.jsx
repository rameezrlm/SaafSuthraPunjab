import React, { useEffect, useState } from 'react';
import { 
  Check, XCircle, X, Building2, Globe, Calendar, MapPin, 
  Mail, Phone, User, FileText, Gift, Users, AlertCircle, Loader2 
} from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import { apiClient } from '../../utils/apiClient.js';

function cx(...xs) {
  return xs.filter(Boolean).join(' ');
}

export function AdminNGOsPage() {
  const { admin } = useAppData();
  const { pushToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);
  const [selectedNgo, setSelectedNgo] = useState(null);
  const [donations, setDonations] = useState([]);
  const [loadingDonations, setLoadingDonations] = useState(false);

  const fetchNgoDonations = async (ngo) => {
    setSelectedNgo(ngo);
    setLoadingDonations(true);
    setDonations([]);
    const ngoId = ngo._id || ngo.id;
    try {
      const res = await apiClient.get(`/admin/ngos/${ngoId}/donations`);
      if (res.success) {
        setDonations(res.donations || []);
      } else {
        setDonations([]);
      }
    } catch (err) {
      console.error("Failed to fetch NGO donations:", err);
      setDonations([]);
    } finally {
      setLoadingDonations(false);
    }
  };

  useEffect(() => {
    let alive = true;
    setLoading(true);
    admin
      .ngos()
      .then((d) => alive && setItems(d))
      .catch(() => alive && setItems([]))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [admin]);

  const handleVerify = async (ngo, status) => {
    const targetId = ngo._id || ngo.id;
    try {
      await admin.verifyNGO(targetId, status);
      setItems((prev) =>
        prev.map((item) =>
          (item._id || item.id) === targetId ? { ...item, verificationStatus: status } : item
        )
      );
      pushToast({ type: 'success', title: `NGO ${status}`, message: `The NGO profile has been ${status}.` });
    } catch (err) {
      pushToast({ type: 'error', title: 'Action Failed', message: err.message });
    }
  };

  if (loading) return <Skeleton className="h-[520px] w-full" />;

  return (
    <div className="space-y-5">
      <header className="rounded-lg border border-[#e8e8e8] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-6">
        <div className="font-bold tracking-tight text-xl">Manage NGOs</div>
        <div className="mt-1 text-sm text-[#6e6e6e]">Review and verify NGO profiles before they can request donations.</div>
      </header>

      <section className="rounded-lg border border-[#e8e8e8] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)] overflow-hidden">
        <div className="overflow-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-[#fafafa] text-[#6e6e6e]">
              <tr>
                <th className="text-left font-semibold px-5 py-3">Organization</th>
                <th className="text-left font-semibold px-5 py-3">Contact</th>
                <th className="text-left font-semibold px-5 py-3">Registration</th>
                <th className="text-left font-semibold px-5 py-3">Status</th>
                <th className="text-right font-semibold px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((d) => (
                <tr 
                  key={d._id || d.id} 
                  className="border-t border-[#e8e8e8] hover:bg-[#fafafa]/40 transition cursor-pointer"
                  onClick={() => fetchNgoDonations(d)}
                >
                  <td className="px-5 py-4">
                    <div className="min-w-0">
                      <div className="font-semibold truncate text-[#002f34]">{d.organizationName}</div>
                      <div className="text-xs text-[#999] truncate capitalize">{d.ngoType}</div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="font-medium text-[#444]">{d.contactName}</div>
                    <div className="text-xs text-[#999]">{d.contactEmail}</div>
                    <div className="text-xs text-[#999]">{d.contactPhone}</div>
                  </td>
                  <td className="px-5 py-4 text-[#6e6e6e]">
                    <div className="font-medium">{d.registrationNumber}</div>
                    <div className="text-xs">{d.city}, {d.country}</div>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={cx(
                        'px-2 py-1 rounded-md text-xs font-semibold',
                        d.verificationStatus === 'approved'
                          ? 'bg-[#f0fdf7] text-[#002f34]'
                          : d.verificationStatus === 'rejected'
                          ? 'bg-rose-500/10 text-rose-900'
                          : 'bg-amber-500/10 text-amber-900'
                      )}
                    >
                      {d.verificationStatus || 'pending'}
                    </span>
                  </td>
                  <td className="px-5 py-4" onClick={(e) => e.stopPropagation()}>
                    <div className="flex justify-end gap-2">
                      {d.verificationStatus !== 'approved' && (
                        <button
                          type="button"
                          onClick={() => handleVerify(d, 'approved')}
                          className="h-9 px-3 rounded-md border border-emerald-600 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-[0_1px_3px_rgba(0,0,0,0.08)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.10)] hover:-translate-y-0.5 transition inline-flex items-center gap-1.5"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Approve
                        </button>
                      )}
                      {d.verificationStatus !== 'rejected' && (
                        <button
                          type="button"
                          onClick={() => handleVerify(d, 'rejected')}
                          className="h-9 px-3 rounded-md border border-rose-200 bg-rose-50/80 hover:bg-rose-100 text-rose-900 font-semibold hover:-translate-y-0.5 transition inline-flex items-center gap-1.5"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {!items.length ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-[#6e6e6e]">
                    No NGOs found.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>

      {/* NGO Details Modal */}
      {selectedNgo && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-slate-900/60 " onClick={() => setSelectedNgo(null)} />
          
          {/* Modal Container */}
          <div className="relative w-full max-w-3xl bg-white rounded-lg shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh] animate-fadeIn">
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-[#f0fdf7] shrink-0">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-md bg-emerald-600 flex items-center justify-center">
                  <Building2 className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-[#002f34] text-[16px]">
                    NGO Organization Details
                  </h3>
                  <p className="text-[11px] text-[#999] font-semibold uppercase tracking-wider">
                    {selectedNgo.ngoType} • Verified Profile
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedNgo(null)} 
                className="h-8 w-8 rounded-full hover:bg-slate-200/50 flex items-center justify-center transition text-[#bbb] hover:text-[#444] active:scale-95"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Content (Scrollable) */}
            <div className="p-6 overflow-y-auto flex-1 space-y-6 scrollbar-thin">
              {/* Top Summary Info Card */}
              <div className="bg-[#fafafa]/50 rounded-md border border-slate-100 p-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-black text-[#bbb] uppercase tracking-wider">Focus Area</span>
                  <div className="text-sm font-bold text-[#002f34]">{selectedNgo.focusArea}</div>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[10px] font-black text-[#bbb] uppercase tracking-wider">Established</span>
                  <div className="text-sm font-bold text-[#002f34] flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-[#23b26d]" />
                    {selectedNgo.yearEstablished}
                  </div>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[10px] font-black text-[#bbb] uppercase tracking-wider">Beneficiaries</span>
                  <div className="text-sm font-bold text-[#002f34] flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-[#23b26d]" />
                    {selectedNgo.numberOfBeneficiaries.toLocaleString()}
                  </div>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[10px] font-black text-[#bbb] uppercase tracking-wider">Registration No.</span>
                  <div className="text-sm font-bold text-[#002f34] flex items-center gap-1">
                    <FileText className="h-3.5 w-3.5 text-[#23b26d]" />
                    {selectedNgo.registrationNumber}
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <h4 className="text-[12px] font-black text-[#bbb] uppercase tracking-wider">Organization Description</h4>
                <p className="text-sm text-[#6e6e6e] font-medium leading-relaxed bg-[#fafafa]/30 p-4 rounded-md border border-slate-100">
                  {selectedNgo.organizationDescription}
                </p>
              </div>

              {/* Grid: Contact and Address info */}
              <div className="grid md:grid-cols-2 gap-6">
                {/* Contact Info */}
                <div className="space-y-3">
                  <h4 className="text-[12px] font-black text-[#bbb] uppercase tracking-wider">Contact Representative</h4>
                  <div className="p-4 rounded-md border border-slate-100 bg-white shadow-sm space-y-2.5">
                    <div className="flex items-center gap-2.5 text-sm font-bold text-[#002f34]">
                      <User className="h-4.5 w-4.5 text-[#23b26d] shrink-0" />
                      <span>{selectedNgo.contactName} ({selectedNgo.contactRole})</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-[13px] font-medium text-[#6e6e6e]">
                      <Mail className="h-4 w-4 text-[#bbb] shrink-0" />
                      <a href={`mailto:${selectedNgo.contactEmail}`} className="hover:text-[#23b26d] transition truncate">{selectedNgo.contactEmail}</a>
                    </div>
                    <div className="flex items-center gap-2.5 text-[13px] font-medium text-[#6e6e6e]">
                      <Phone className="h-4 w-4 text-[#bbb] shrink-0" />
                      <a href={`tel:${selectedNgo.contactPhone}`} className="hover:text-[#23b26d] transition">{selectedNgo.contactPhone}</a>
                    </div>
                  </div>
                </div>

                {/* Location / Address */}
                <div className="space-y-3">
                  <h4 className="text-[12px] font-black text-[#bbb] uppercase tracking-wider">Office Address</h4>
                  <div className="p-4 rounded-md border border-slate-100 bg-white shadow-sm space-y-2.5">
                    <div className="flex items-start gap-2.5 text-sm font-bold text-[#002f34]">
                      <MapPin className="h-4.5 w-4.5 text-[#23b26d] shrink-0 mt-0.5" />
                      <span>
                        {selectedNgo.addressLine1}
                        {selectedNgo.addressLine2 && <div className="text-[12px] text-[#999] font-medium mt-0.5">{selectedNgo.addressLine2}</div>}
                      </span>
                    </div>
                    <div className="text-[13px] font-medium text-[#6e6e6e] pl-7">
                      {selectedNgo.city}, {selectedNgo.state} {selectedNgo.zipCode}
                    </div>
                    <div className="text-[13px] font-semibold text-[#999] pl-7">
                      {selectedNgo.country}
                    </div>
                  </div>
                </div>
              </div>

              {/* Website and Certificate */}
              <div className="grid sm:grid-cols-2 gap-4">
                {selectedNgo.website && (
                  <div className="space-y-2">
                    <h4 className="text-[12px] font-black text-[#bbb] uppercase tracking-wider">Website</h4>
                    <a 
                      href={selectedNgo.website}
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="h-11 px-4 rounded-xl border border-[#e8e8e8] bg-[#fafafa]/50 hover:bg-[#fafafa] flex items-center gap-2.5 text-[13px] font-bold text-[#23b26d] transition"
                    >
                      <Globe className="h-4 w-4 text-[#23b26d]" />
                      <span className="truncate">{selectedNgo.website}</span>
                    </a>
                  </div>
                )}
                {selectedNgo.registrationCertificate && (
                  <div className="space-y-2">
                    <h4 className="text-[12px] font-black text-[#bbb] uppercase tracking-wider">Registration Certificate</h4>
                    <a 
                      href={selectedNgo.registrationCertificate}
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="h-11 px-4 rounded-xl border border-[#e8e8e8] bg-[#fafafa]/50 hover:bg-[#fafafa] flex items-center gap-2.5 text-[13px] font-bold text-[#23b26d] transition"
                    >
                      <FileText className="h-4 w-4 text-[#23b26d]" />
                      <span>View Uploaded Certificate</span>
                    </a>
                  </div>
                )}
              </div>

              {/* -------------------- DONATIONS SECTION -------------------- */}
              <div className="border-t border-slate-100 pt-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-[13px] font-black text-slate-850 uppercase tracking-wider flex items-center gap-2">
                    <Gift className="h-4.5 w-4.5 text-[#23b26d]" />
                    Donations Received
                  </h4>
                  {!loadingDonations && (
                    <span className="bg-emerald-100 text-emerald-850 text-[11px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider border border-[#e8e8e8]">
                      {donations.length} Received
                    </span>
                  )}
                </div>

                {loadingDonations ? (
                  <div className="flex flex-col items-center justify-center py-10 space-y-2">
                    <Loader2 className="h-7 w-7 animate-spin text-[#23b26d]" />
                    <span className="text-xs text-[#999] font-bold">Loading received donations list...</span>
                  </div>
                ) : donations.length === 0 ? (
                  <div className="text-center py-12 bg-[#fafafa]/40 rounded-md border border-dashed border-[#e8e8e8]">
                    <Gift className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                    <p className="text-[#999] text-sm font-bold">No received donations found</p>
                    <p className="text-[#bbb] text-xs mt-1">This NGO hasn't requested or claimed any donation items on the platform yet.</p>
                  </div>
                ) : (
                  <div className="grid gap-3 max-h-72 overflow-y-auto pr-1 scrollbar-thin">
                    {donations.map((don) => (
                      <div key={don._id} className="p-4 border border-slate-100 rounded-md bg-white hover:shadow-[0_1px_3px_rgba(0,0,0,0.08)] transition flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5 min-w-0">
                          {/* Image */}
                          <div className="h-12 w-12 rounded-xl bg-[#fafafa] border border-slate-100 overflow-hidden shrink-0 flex items-center justify-center">
                            {don.images?.[0] ? (
                              <img src={don.images[0].url || don.images[0]} alt={don.title} className="h-full w-full object-cover" />
                            ) : (
                              <Gift className="h-5 w-5 text-[#bbb]" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <h5 className="text-sm font-bold text-[#002f34] truncate leading-snug">{don.title}</h5>
                            <div className="text-xs text-[#999] font-medium mt-0.5 flex items-center gap-1.5">
                              <span className="capitalize px-1.5 py-0.5 bg-[#f5f5f5] border border-[#e8e8e8] rounded-md text-[10px] font-semibold">{don.status}</span>
                              <span>•</span>
                              <span>Posted {new Date(don.createdAt).toLocaleDateString()}</span>
                            </div>
                          </div>
                        </div>

                        {/* Donor info */}
                        <div className="shrink-0 text-right min-w-0 max-w-[200px]">
                          <span className="text-[10px] font-black text-[#bbb] uppercase tracking-wider block mb-0.5">Donor Details</span>
                          {don.seller ? (
                            <>
                              <div className="text-[12px] font-bold text-[#444] truncate leading-none mb-1">{don.seller.name}</div>
                              <div className="text-[10px] font-medium text-[#999] truncate">{don.seller.email}</div>
                              {don.seller.phone && <div className="text-[10px] font-semibold text-[#23b26d]">{don.seller.phone}</div>}
                            </>
                          ) : (
                            <span className="text-xs text-[#bbb]">Anonymous Donor</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Footer / Actions */}
            <div className="px-6 py-4 border-t border-slate-100 bg-[#fafafa]/50 flex flex-wrap items-center justify-end gap-3 shrink-0">
              <button 
                onClick={() => setSelectedNgo(null)} 
                className="px-5 h-10 rounded-xl bg-white border border-[#e8e8e8] font-bold text-[13px] text-[#444] transition hover:bg-[#fafafa] active:scale-95 shadow-sm"
              >
                Close
              </button>
              {selectedNgo.verificationStatus !== 'approved' && (
                <button
                  onClick={() => {
                    handleVerify(selectedNgo, 'approved');
                    setSelectedNgo(prev => ({ ...prev, verificationStatus: 'approved' }));
                  }}
                  className="px-5 h-10 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[13px] flex items-center gap-1.5 transition active:scale-95 shadow-sm"
                >
                  <Check className="h-4 w-4" /> Approve NGO
                </button>
              )}
              {selectedNgo.verificationStatus !== 'rejected' && (
                <button
                  onClick={() => {
                    handleVerify(selectedNgo, 'rejected');
                    setSelectedNgo(prev => ({ ...prev, verificationStatus: 'rejected' }));
                  }}
                  className="px-5 h-10 rounded-xl bg-rose-50/80 border border-rose-200 hover:bg-rose-100 text-rose-950 font-bold text-[13px] flex items-center gap-1.5 transition active:scale-95 shadow-sm"
                >
                  <XCircle className="h-4 w-4" /> Reject NGO
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
