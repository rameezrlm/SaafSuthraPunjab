import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  HandHeart, HeartHandshake, MapPin, Trash2, CheckCircle2, Truck, Package, PackageCheck,
  Clock, ChevronRight, Loader2, MessageCircle
} from 'lucide-react';
import { DonationsHeader } from '../../components/layout/DonationsHeader.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useAppData } from '../../contexts/AppDataContext.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import { apiClient } from '../../utils/apiClient.js';

function cx(...xs) { return xs.filter(Boolean).join(' '); }

const STEP_CONFIG = [
  { key: 'received',  label: 'Received',  icon: Package,       color: '#23b26d' },
  { key: 'accepted',  label: 'Accepted',  icon: CheckCircle2,  color: '#23b26d' },
  { key: 'pickup',    label: 'Pickup',    icon: Truck,         color: '#f59e0b' },
  { key: 'collected', label: 'Collected', icon: PackageCheck,  color: '#23b26d' },
];

function getStepIndex(status) {
  const idx = STEP_CONFIG.findIndex(s => s.key === status);
  return idx >= 0 ? idx : 0;
}

function PickupStepper({ status }) {
  const currentIdx = getStepIndex(status);
  return (
    <div className="flex items-center w-full gap-0">
      {STEP_CONFIG.map((step, i) => {
        const Icon = step.icon;
        const done = i <= currentIdx;
        const isCurrent = i === currentIdx;
        return (
          <React.Fragment key={step.key}>
            <div className="flex flex-col items-center gap-1 min-w-0">
              <div className={`h-8 w-8 rounded-full flex items-center justify-center transition-all duration-300 ${
                done 
                  ? isCurrent 
                    ? 'bg-[#23b26d] text-white shadow-md shadow-emerald-200 ring-2 ring-[#23b26d]/30' 
                    : 'bg-[#23b26d] text-white'
                  : 'bg-[#f5f5f5] text-[#bbb] border border-[#e8e8e8]'
              }`}>
                <Icon className="h-4 w-4" />
              </div>
              <span className={`text-[10px] font-bold uppercase tracking-wider ${
                done ? 'text-[#23b26d]' : 'text-[#bbb]'
              }`}>{step.label}</span>
            </div>
            {i < STEP_CONFIG.length - 1 && (
              <div className={`flex-1 h-[2px] rounded-full mx-1 transition-all duration-500 ${
                i < currentIdx ? 'bg-[#23b26d]' : 'bg-[#e8e8e8]'
              }`} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

export function DonationsCollectedPage() {
  const { role, ngoStatus } = useAuth();
  const { messages } = useAppData();
  const { pushToast } = useToast();
  const navigate = useNavigate();
  const [pickups, setPickups] = useState([]);
  const [chattingId, setChattingId] = useState(null);

  const [loading, setLoading] = useState(true);

  const BACKEND_TO_UI = {
    'pending': 'received',
    'available': 'received',
    'accepted': 'accepted',
    'reserved': 'pickup',
    'sold': 'collected'
  };

  const UI_TO_BACKEND = {
    'received': 'pending',
    'accepted': 'accepted',
    'pickup': 'reserved',
    'collected': 'sold'
  };

  const fetchPickups = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/product/products/incoming');
      if (res.success && res.products) {
        const mapped = res.products.map(p => ({
          donationId: p._id,
          title: p.title,
          image: p.images?.[0]?.url || '',
          location: p.location?.city || '',
          description: p.description,
          donorName: p.seller?.name || 'Anonymous',
          sellerId: p.seller?._id || '',
          status: BACKEND_TO_UI[p.status] || 'received',
          requestedAt: p.createdAt,
          _rawStatus: p.status
        }));
        setPickups(mapped);
      }
    } catch (err) {
      console.error(err);
      pushToast({ type: 'error', title: 'Error', message: 'Could not fetch donations.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPickups();
  }, []);

  const collectedItems = pickups.filter(p => p.status === 'collected');
  const inProgressItems = pickups.filter(p => p.status !== 'collected');

  function handleRemove(donationId) {
    if (!window.confirm('Remove this item from collected donations?')) return;
    const updated = pickups.filter(p => p.donationId !== donationId);
    localStorage.setItem('relife.ngo.pickups', JSON.stringify(updated));
    setPickups(updated);
    pushToast({ type: 'info', title: 'Removed', message: 'Donation removed from collected list.' });
  }

  async function handleAdvanceStep(donationId) {
    const item = pickups.find(p => p.donationId === donationId);
    if (!item) return;
    
    const idx = getStepIndex(item.status);
    if (idx >= STEP_CONFIG.length - 1) return;
    
    const nextUiStatus = STEP_CONFIG[idx + 1].key;
    const nextBackendStatus = UI_TO_BACKEND[nextUiStatus];
    
    try {
      // If advancing to accepted, use the specific accept endpoint
      let res;
      if (nextBackendStatus === 'accepted') {
        res = await apiClient.patch(`/product/products/${donationId}/accept`);
      } else {
        res = await apiClient.patch(`/product/products/${donationId}/ngo-status`, { status: nextBackendStatus });
      }
      
      if (res.success) {
        setPickups(prev => prev.map(p => p.donationId === donationId ? { ...p, status: nextUiStatus, _rawStatus: nextBackendStatus } : p));
        if (nextUiStatus === 'collected') {
          pushToast({ type: 'success', title: 'Donation Collected!', message: `"${item.title}" has been successfully collected.` });
        } else {
          pushToast({ type: 'success', title: 'Status Updated', message: `Moved to "${STEP_CONFIG[idx + 1].label}" step.` });
        }
      }
    } catch (err) {
      pushToast({ type: 'error', title: 'Error', message: 'Could not update status.' });
    }
  }

  async function handleContactDonor(pickup) {
    if (!pickup.sellerId) {
      pushToast({ type: 'error', title: 'Error', message: 'No donor info available.' });
      return;
    }
    setChattingId(pickup.donationId);
    try {
      const msg = `Hi! Following up on the pickup for your donated item: "${pickup.title}".`;
      const chatId = await messages.startChat(pickup.donorName || 'Donor', null, pickup.sellerId);
      if (chatId) {
        navigate(`/messages?chatId=${chatId}&message=${encodeURIComponent(msg)}`);
      } else {
        pushToast({ type: 'error', title: 'Chat Failed', message: 'Could not start chat.' });
      }
    } catch (err) {
      pushToast({ type: 'error', title: 'Error', message: err.message || 'Could not start chat.' });
    } finally {
      setChattingId(null);
    }
  }

  if (ngoStatus !== 'approved') {
    return (
      <div className="max-w-xl mx-auto text-center py-20 px-4">
        <PackageCheck className="h-12 w-12 text-slate-300 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-[#444] mb-2">NGO Approval Required</h2>
        <p className="text-[#999] text-sm">Your account must be approved before accessing this feature.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto pb-20 px-4 sm:px-0 space-y-6">
      <DonationsHeader />

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Total Pickups', value: pickups.length, icon: Package },
          { label: 'In Progress', value: inProgressItems.length, icon: Truck },
          { label: 'Collected', value: collectedItems.length, icon: PackageCheck },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="bg-white rounded-xl p-4 text-center border border-[#e8e8e8] shadow-sm">
            <Icon className="h-5 w-5 text-[#23b26d] mx-auto mb-1" />
            <div className="text-2xl font-bold text-[#002f34]">{value}</div>
            <div className="text-[11px] font-semibold text-[#999] uppercase tracking-wider mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* In Progress Section */}
      {inProgressItems.length > 0 && (
        <div>
          <h2 className="text-lg font-bold text-[#002f34] mb-3 flex items-center gap-2">
            <Truck className="h-5 w-5 text-[#f59e0b]" />
            In Progress ({inProgressItems.length})
          </h2>
          <div className="space-y-4">
            {inProgressItems.map(pickup => (
              <div key={pickup.donationId} className="bg-white rounded-xl border border-[#f0f0f0] shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden">
                <div className="flex flex-col sm:flex-row">
                  {/* Image */}
                  <div className="sm:w-40 h-32 sm:h-auto shrink-0">
                    <img src={pickup.image} alt={pickup.title} className="w-full h-full object-cover" />
                  </div>
                  {/* Content */}
                  <div className="flex-1 p-4 flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-[#002f34] text-[15px]">{pickup.title}</h3>
                        <div className="flex items-center gap-1.5 mt-1 text-xs text-[#6e6e6e]">
                          <MapPin className="h-3.5 w-3.5 text-[#23b26d]" />
                          <span>{pickup.location}</span>
                          <span className="text-[#ddd] mx-1">•</span>
                          <Clock className="h-3.5 w-3.5 text-[#bbb]" />
                          <span>{new Date(pickup.requestedAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-600 border border-amber-200 shrink-0">
                        In Progress
                      </span>
                    </div>

                    {/* Stepper */}
                    <PickupStepper status={pickup.status} />

                    {/* Actions */}
                    <div className="flex items-center gap-2 mt-1">
                      <button
                        onClick={() => handleAdvanceStep(pickup.donationId)}
                        className="h-9 px-4 rounded-lg bg-[#23b26d] hover:bg-[#1a9058] text-white text-[12px] font-bold flex items-center gap-1.5 transition active:scale-95 shadow-sm"
                      >
                        <ChevronRight className="h-3.5 w-3.5" /> Advance Step
                      </button>
                      <button
                        disabled={chattingId === pickup.donationId}
                        onClick={() => handleContactDonor(pickup)}
                        className="h-9 px-4 rounded-lg border border-[#d0ede0] bg-[#f0fdf7] text-[#23b26d] text-[12px] font-bold flex items-center gap-1.5 hover:bg-[#d0ede0] transition disabled:opacity-50"
                      >
                        {chattingId === pickup.donationId 
                          ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Connecting…</>
                          : <><MessageCircle className="h-3.5 w-3.5" /> Chat with Donor</>
                        }
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Collected Section */}
      <div>
        <h2 className="text-lg font-bold text-[#002f34] mb-3 flex items-center gap-2">
          <PackageCheck className="h-5 w-5 text-[#23b26d]" />
          Collected Donations ({collectedItems.length})
        </h2>
        {collectedItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center bg-white rounded-xl border border-[#e8e8e8] shadow-sm animate-fadeIn">
            <div className="h-16 w-16 bg-[#f0fdf7] border border-[#d0ede0] text-[#23b26d] rounded-full flex items-center justify-center mb-4 shadow-inner">
              <PackageCheck className="h-7 w-7" />
            </div>
            <h3 className="text-lg font-bold text-[#002f34] mb-1">No donations collected yet</h3>
            <p className="text-sm text-[#6e6e6e] font-semibold max-w-sm leading-relaxed">
              Once you request and collect donations, they will appear here. Browse available donations and request pickups to get started.
            </p>
            <Link to="/donations" className="mt-5 h-10 px-5 inline-flex items-center gap-2 rounded-lg bg-[#23b26d] hover:bg-[#1a9058] text-white font-bold text-[13px] transition shadow-sm active:scale-95">
              <HandHeart className="h-4 w-4" /> Browse Donations
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {collectedItems.map(pickup => (
              <div key={pickup.donationId} className="bg-white rounded-xl border border-[#f0f0f0] shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden group">
                <div className="relative">
                  <img src={pickup.image} alt={pickup.title} className="h-40 w-full object-cover group-hover:scale-[1.03] transition duration-300" />
                  <div className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-[#23b26d] text-white text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3" /> Collected
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-[#002f34] line-clamp-1">{pickup.title}</h3>
                  <div className="mt-1.5 text-xs text-[#6e6e6e] flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#23b26d]" />
                    <span className="truncate">{pickup.location}</span>
                  </div>
                  <div className="mt-1 text-xs text-[#bbb]">
                    Collected on {new Date(pickup.requestedAt).toLocaleDateString()}
                  </div>

                  {/* Completed stepper mini */}
                  <div className="mt-3">
                    <PickupStepper status="collected" />
                  </div>

                  <div className="mt-3 flex gap-2">
                    <button
                      disabled={chattingId === pickup.donationId}
                      onClick={() => handleContactDonor(pickup)}
                      className="flex-1 h-8 rounded-lg border border-[#d0ede0] bg-[#f0fdf7] text-[#23b26d] text-[11px] font-bold flex items-center justify-center gap-1 hover:bg-[#d0ede0] transition disabled:opacity-50"
                    >
                      <MessageCircle className="h-3 w-3" /> Chat
                    </button>
                    <button
                      onClick={() => handleRemove(pickup.donationId)}
                      className="h-8 w-8 rounded-lg border border-[#e8e8e8] flex items-center justify-center text-[#bbb] hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 transition"
                      title="Remove"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
