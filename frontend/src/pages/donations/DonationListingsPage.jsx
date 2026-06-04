import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HandHeart, MapPin, Search, Gift, Users, Sparkles, Truck, PackageCheck, CheckCircle2, X, MessageCircle, Package } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import { DonationsHeader } from '../../components/layout/DonationsHeader.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { formatRelativeTime } from '../../utils/format.js';
import { UrgentRequestsSection } from '../../components/marketplace/UrgentRequestsSection.jsx';
import { VolunteerOpportunitiesSection } from '../../components/marketplace/VolunteerOpportunitiesSection.jsx';

const PICKUP_STEPS = [
  { key: 'received',  label: 'Received',  icon: Package },
  { key: 'accepted',  label: 'Accepted',  icon: CheckCircle2 },
  { key: 'pickup',    label: 'Pickup',    icon: Truck },
  { key: 'collected', label: 'Collected', icon: PackageCheck },
];

function PickupStepperMini({ status }) {
  const currentIdx = PICKUP_STEPS.findIndex(s => s.key === status);
  return (
    <div className="flex items-center w-full gap-0 mt-2">
      {PICKUP_STEPS.map((step, i) => {
        const Icon = step.icon;
        const done = i <= currentIdx;
        const isCurrent = i === currentIdx;
        return (
          <React.Fragment key={step.key}>
            <div className="flex flex-col items-center gap-0.5">
              <div className={`h-6 w-6 rounded-full flex items-center justify-center transition-all duration-300 ${
                done
                  ? isCurrent
                    ? 'bg-[#23b26d] text-white ring-2 ring-[#23b26d]/30'
                    : 'bg-[#23b26d] text-white'
                  : 'bg-[#f5f5f5] text-[#bbb] border border-[#e8e8e8]'
              }`}>
                <Icon className="h-3 w-3" />
              </div>
              <span className={`text-[8px] font-bold uppercase tracking-wider ${
                done ? 'text-[#23b26d]' : 'text-[#bbb]'
              }`}>{step.label}</span>
            </div>
            {i < PICKUP_STEPS.length - 1 && (
              <div className={`flex-1 h-[2px] rounded-full mx-0.5 transition-all duration-500 ${
                i < currentIdx ? 'bg-[#23b26d]' : 'bg-[#e8e8e8]'
              }`} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

function PickupScheduledModal({ item, onViewLogistics, onStay }) {
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/50" onClick={onStay} />
      <div className="relative w-full max-w-sm bg-white rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.18)] border border-[#f0f0f0] overflow-hidden animate-fadeIn">
        <div className="p-6 text-center flex flex-col items-center">
          <div className="h-16 w-16 bg-[#f0fdf7] rounded-full flex items-center justify-center mb-4 border border-[#d0ede0] shadow-inner text-[#23b26d]">
            <Truck className="h-8 w-8" />
          </div>
          <h3 className="text-xl font-bold text-[#002f34] mb-2">Pickup Scheduled!</h3>
          <p className="text-sm text-[#6e6e6e] leading-relaxed">
            Item moved to Logistics. The donor has been notified.
          </p>
        </div>
        <div className="flex border-t border-[#f0f0f0]">
          <button
            onClick={onViewLogistics}
            className="flex-1 py-3.5 text-[13px] font-bold text-[#23b26d] hover:bg-[#f0fdf7] transition uppercase tracking-wider"
          >
            View Logistics
          </button>
          <div className="w-px bg-[#f0f0f0]" />
          <button
            onClick={onStay}
            className="flex-1 py-3.5 text-[13px] font-bold text-[#002f34] hover:bg-[#fafafa] transition uppercase tracking-wider"
          >
            Stay Here
          </button>
        </div>
      </div>
    </div>
  );
}

export function DonationListingsPage() {
  const { role, ngoStatus, user } = useAuth();
  const { messages, catalog } = useAppData();
  const { pushToast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [requestingId, setRequestingId] = useState(null); // tracks which item is being requested
  const [showPickupModal, setShowPickupModal] = useState(null); // holds item data for the modal

  useEffect(() => {
    let alive = true;
    setLoading(true);
    donations
      .list()
      .then((d) => alive && setItems(d))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [donations]);

  const handleSearch = () => {
    setAppliedQuery(searchQuery);
  };

  const existingPickups = React.useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('relife.ngo.pickups') || '[]');
    } catch {
      return [];
    }
  }, []);
  const collectedIds = React.useMemo(() => existingPickups.filter(p => p.status === 'collected').map(p => p.donationId), [existingPickups]);

  const filteredItems = items.filter(d => {
    if (role === 'ngo' && collectedIds.includes(d.id)) return false;
    
    const matchesLocation = !selectedLocation || d.location.toLowerCase().includes(selectedLocation.toLowerCase());
    const matchesQuery = !appliedQuery || 
      d.title.toLowerCase().includes(appliedQuery.toLowerCase()) || 
      d.location.toLowerCase().includes(appliedQuery.toLowerCase());
    return matchesLocation && matchesQuery;
  });

  if (role === 'ngo' && ngoStatus !== 'approved') {
    return (
      <div className="max-w-2xl mx-auto text-center py-16 px-4">
        <div className="mb-8 relative inline-flex items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-[#d0ede0]/50 animate-ping" />
          <div className="w-20 h-20 rounded-full bg-[#f0fdf7] border border-[#d0ede0] flex items-center justify-center text-[#23b26d] relative z-10">
            <HandHeart className="h-10 w-10 animate-pulse" />
          </div>
        </div>

        <h1 className="text-3xl font-bold text-[#002f34] tracking-tight">Application Under Review</h1>
        <p className="mt-4 text-base text-[#6e6e6e] max-w-lg mx-auto leading-relaxed">
          Thank you for joining Relife! Your NGO organization profile is currently being reviewed by our administration team.
        </p>

        <div className="mt-8 p-6 rounded-lg border border-[#e8e8e8] bg-[#f8fffe] text-[#002f34] text-sm max-w-md mx-auto shadow-sm flex items-center gap-3">
          <div className="w-1.5 h-1.5 bg-[#f0fdf7]0 rounded-full shrink-0 animate-ping" />
          <p className="text-left font-medium text-[#444] leading-snug">
            To ensure trust and transparency within our circular economy, all NGOs are verified manually. You will receive full access to browse and request donations as soon as your account is approved.
          </p>
        </div>

        <div className="mt-8 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="h-11 px-6 rounded-md bg-[#23b26d] hover:bg-[#1a9058] text-white font-semibold shadow-[0_1px_3px_rgba(0,0,0,0.08)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.10)] hover:-translate-y-0.5 transition active:scale-95 duration-200 cursor-pointer"
          >
            Go to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto pb-20 px-4 sm:px-0 space-y-6">
      <DonationsHeader />

      {role !== 'ngo' ? (
        <>
        <div className="mt-8">
          <div className="bg-white rounded-lg border border-[#f0f0f0] p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm hover:shadow-md transition">
            <div className="flex flex-col sm:flex-row items-center gap-5">
              <div className="h-14 w-14 rounded-full bg-[#f0fdf7] text-[#23b26d] flex items-center justify-center border border-[#e8e8e8] shrink-0">
                <Gift className="h-7 w-7" />
              </div>
              <div className="text-center sm:text-left">
                <h3 className="font-bold text-[#002f34] text-xl">Donate Items</h3>
                <p className="text-[#999] text-sm mt-1 leading-relaxed font-semibold max-w-xl">
                  Have clothes, electronics, or books to share? List them as donations designated for verified local NGOs and support your community.
                </p>
              </div>
            </div>
            <Link to="/post?type=donate" className="h-11 px-6 rounded-xl bg-[#23b26d] hover:bg-[#1a9058] text-white font-bold text-sm flex items-center justify-center transition shrink-0 shadow-sm active:scale-95 duration-150">
              Post Donation Ad
            </Link>
          </div>
        </div>
        
        <div className="mt-8 bg-[#fafafa]/50 p-6 rounded-lg border border-[#f0f0f0]/50">
          <UrgentRequestsSection />
        </div>
      </>
      ) : (
        <>
          <div className="grid lg:grid-cols-12 gap-5 mb-8 mt-6 items-center">
            {/* Left side: Search and Location filter (takes 8 cols out of 12) */}
            <div className="lg:col-span-8 flex flex-col sm:flex-row gap-3">
              {/* Location Filter Dropdown */}
              <div className="w-full sm:w-48 relative">
                <select
                  value={selectedLocation}
                  onChange={e => setSelectedLocation(e.target.value)}
                  className="w-full h-14 pl-4 pr-10 rounded-md border border-[#d0ede0] bg-white shadow-sm focus:outline-none focus:border-[#23b26d] focus:ring-2 focus:ring-[#23b26d]/20 font-medium text-[#002f34] appearance-none transition cursor-pointer"
                  aria-label="Filter by Location"
                >
                  <option value="">All Locations</option>
                  <option value="Lahore">Lahore</option>
                  <option value="Karachi">Karachi</option>
                  <option value="Islamabad">Islamabad</option>
                  <option value="Rawalpindi">Rawalpindi</option>
                  <option value="Faisalabad">Faisalabad</option>
                  <option value="Multan">Multan</option>
                  <option value="Peshawar">Peshawar</option>
                  <option value="Quetta">Quetta</option>
                </select>
                <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#23b26d]">
                  <MapPin className="h-5 w-5" />
                </div>
              </div>

              {/* Search Input and Button */}
              <div className="relative flex-1">
                <input 
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      handleSearch();
                    }
                  }}
                  placeholder="Search items or find nearby donations..."
                  className="w-full h-14 pl-5 pr-16 rounded-md border border-[#d0ede0] bg-white shadow-sm focus:outline-none focus:border-[#23b26d] focus:ring-2 focus:ring-[#23b26d]/20 font-medium text-[#002f34] transition"
                />
                <button 
                  type="button"
                  onClick={handleSearch}
                  className="absolute right-0 top-0 h-full w-14 rounded-r-md bg-[#23b26d] hover:bg-[#1a9058] text-white flex items-center justify-center transition active:scale-95 cursor-pointer shadow-sm border border-[#23b26d]"
                  title="Search"
                >
                  <Search className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Right side: Unique Eco Impact Widget (takes 4 cols out of 12) */}
            <div className="lg:col-span-4">
              <div className="bg-gradient-to-r from-[#23b26d]/10 to-[#f0fdf7] rounded-md border border-[#d0ede0] p-4 flex items-center justify-between shadow-sm animate-fadeIn">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-white flex items-center justify-center text-[#23b26d] border border-[#d0ede0] shadow-sm">
                    <Sparkles className="h-5 w-5 animate-pulse" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#6e6e6e]">Relife NGO Impact</h4>
                    <p className="text-[13px] font-semibold text-[#002f34] mt-0.5">Rescue items & reduce carbon footprint!</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 border-l border-[#d0ede0] pl-4 shrink-0">
                  <div className="text-right">
                    <span className="block text-[10px] font-bold uppercase text-[#999]">CO₂ Saved</span>
                    <span className="text-sm font-extrabold text-[#23b26d]">142.5 kg</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {!loading && filteredItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4 text-center bg-white rounded-xl border border-[#e8e8e8] shadow-sm animate-fadeIn">
              <div className="h-16 w-16 bg-[#f0fdf7] border border-[#d0ede0] text-[#23b26d] rounded-full flex items-center justify-center mb-4 shadow-inner">
                <MapPin className="h-7 w-7 animate-bounce" />
              </div>
              <h3 className="text-lg font-bold text-[#002f34] mb-1">No donation available</h3>
              <p className="text-sm text-[#6e6e6e] font-semibold max-w-sm leading-relaxed">
                We couldn't find any donations matching your search location. Please try searching for another location.
              </p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {(loading ? Array.from({ length: 6 }) : filteredItems).map((d, i) =>
                loading ? (
                  <Skeleton key={i} className="h-72 w-full" />
                ) : (
                  <Link
                    key={d.id}
                    to={`/donations/${d.id}`}
                    className="group card hover:shadow-[0_4px_12px_rgba(0,0,0,0.10)] hover:-translate-y-1 transition duration-300 overflow-hidden block"
                  >
                    <div className="relative">
                      <img src={d.images?.[0]} alt={d.title} className="h-44 w-full object-cover group-hover:scale-[1.03] transition duration-300" />
                      <div className="absolute right-3 top-3 rounded-md px-3 py-1 bg-white border border-[#e8e8e8] text-[#002f34] border border-[#d0ede0] text-xs font-semibold ">
                        {formatRelativeTime(d.postedAt)}
                      </div>
                    </div>
                    <div className="p-4">
                      <div className="font-semibold text-[#002f34] line-clamp-2">{d.title}</div>
                      <div className="mt-2 text-xs text-[#6e6e6e] flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 text-[#23b26d]" />
                        <span className="truncate">{d.location}</span>
                      </div>
                      <div className="mt-3 text-xs text-[#6e6e6e] line-clamp-2 mb-2">{d.description}</div>
                      {role === 'ngo' && (() => {
                        const alreadyRequested = d.designatedNgo === user?.id;
                        const existingPickup = alreadyRequested ? { status: d.status === 'pending' || d.status === 'available' ? 'received' : d.status } : null;
                        return (
                          <>
                            {alreadyRequested ? (
                              <div className="mt-3">
                                <PickupStepperMini status={existingPickup.status} />
                                <p className="mt-1.5 text-[10px] font-semibold text-[#23b26d] text-center flex items-center justify-center gap-1">
                                  {existingPickup.status === 'collected' || existingPickup.status === 'sold' ? (
                                    <><PackageCheck className="h-3 w-3" /> Donation collected</>
                                  ) : (
                                    <><Truck className="h-3 w-3" /> Pickup in progress — check Logistics tab</>
                                  )}
                                </p>
                              </div>
                            ) : (
                              <div className="flex gap-2 mt-3">
                                <button 
                                  disabled={requestingId === d.id || ngoStatus !== 'approved'}
                                  onClick={(e) => { 
                                    e.preventDefault();
                                    if (ngoStatus !== 'approved') {
                                      pushToast({ type: 'warning', title: 'Action Required', message: 'Your NGO profile must be approved by an admin before you can request donations.' });
                                      return;
                                    }
                                    setRequestingId(d.id);
                                    apiClient.patch(`/product/products/${d.id}/accept`)
                                      .then(res => {
                                        if (res.success) {
                                          setShowPickupModal({
                                            title: d.title,
                                            location: d.location,
                                            donorName: d.seller?.name || 'Anonymous Donor',
                                            donorPhone: d.seller?.phone || ''
                                          });
                                          setDonations(prev => prev.map(p => p.id === d.id ? { ...p, status: 'accepted', designatedNgo: user?.id } : p));
                                        }
                                      })
                                      .catch(err => {
                                        pushToast({ type: 'error', title: 'Error', message: err.message || 'Could not request pickup.' });
                                      })
                                      .finally(() => setRequestingId(null));
                                  }} 
                                  className={`flex-1 h-10 text-[13px] font-bold rounded-md shadow-sm transition transform hover:scale-[1.01] active:scale-[0.98] flex items-center justify-center gap-1.5 ${
                                    ngoStatus !== 'approved' 
                                      ? 'bg-[#e8e8e8] text-[#999] cursor-not-allowed border border-slate-300'
                                      : 'bg-[#23b26d] text-white hover:bg-[#1a9058] disabled:opacity-60 disabled:cursor-not-allowed'
                                  }`}
                                >
                                  <Truck className="h-4 w-4" />
                                  {ngoStatus !== 'approved' ? 'Pending Approval' : requestingId === d.id ? 'Scheduling…' : 'Request Pickup'}
                                </button>
                                <button
                                  onClick={async (e) => {
                                    e.preventDefault();
                                    const sellerId = d.seller?.id || d.seller?._id;
                                    if (!sellerId) {
                                      pushToast({ type: 'error', title: 'No donor info', message: 'Cannot start chat.' });
                                      return;
                                    }
                                    try {
                                      const msg = `Hi! Our NGO would like to discuss your donated item: "${d.title}".`;
                                      const chatId = await messages.startChat(d.seller?.name || 'Donor', null, sellerId);
                                      if (chatId) navigate(`/messages?chatId=${chatId}&message=${encodeURIComponent(msg)}`);
                                    } catch (err) {
                                      pushToast({ type: 'error', title: 'Error', message: err.message || 'Could not start chat.' });
                                    }
                                  }}
                                  className="h-10 w-10 rounded-md border border-[#d0ede0] bg-[#f0fdf7] text-[#23b26d] flex items-center justify-center hover:bg-[#d0ede0] transition shrink-0"
                                  title="Chat with donor (optional)"
                                >
                                  <MessageCircle className="h-4 w-4" />
                                </button>
                              </div>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  </Link>
                ),
              )}
            </div>
          )}
        </>
      )}

      {/* Pickup Scheduled Modal */}
      {showPickupModal && (
        <PickupScheduledModal
          item={showPickupModal}
          onViewLogistics={() => {
            setShowPickupModal(null);
            navigate('/donations/collected');
          }}
          onStay={() => setShowPickupModal(null)}
        />
      )}
    </div>
  );
}

