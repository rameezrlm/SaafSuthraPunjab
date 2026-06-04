import React, { useEffect, useState } from 'react';
import { useAppData } from '../../contexts/AppDataContext.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import { apiClient } from '../../utils/apiClient.js';
import { formatPricePKR } from '../../utils/format.js';
import { CreditCard, ArrowRight, MessageSquareText, Check, X, ShieldAlert, ArrowLeftRight, Clock } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

function cx(...xs) {
  return xs.filter(Boolean).join(' ');
}

export function OffersPage() {
  const { pushToast } = useToast();
  const { messages } = useAppData();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('received'); // 'received' or 'sent'
  const [sentOffers, setSentOffers] = useState([]);
  const [receivedOffers, setReceivedOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOffers = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/offers/my-offers');
      if (res.success) {
        setSentOffers(res.sent || []);
        setReceivedOffers(res.received || []);
      }
    } catch (err) {
      pushToast({
        type: 'error',
        title: 'Failed to Load Offers',
        message: err.message || 'Could not retrieve your offers.'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOffers();
  }, []);

  const handleRespond = async (offerId, responseStatus) => {
    try {
      const res = await apiClient.put(`/offers/${offerId}/status`, { status: responseStatus });
      if (res.success) {
        pushToast({
          type: 'success',
          title: `Offer ${responseStatus === 'accepted' ? 'Accepted' : 'Rejected'}`,
          message: 'The offer status has been successfully updated.'
        });
        
        // Refresh conversations in messages context so chat list matches
        if (messages.refresh) {
          await messages.refresh();
        }
        
        // Reload offers list
        await fetchOffers();
      }
    } catch (err) {
      pushToast({
        type: 'error',
        title: 'Action Failed',
        message: err.response?.data?.message || err.message || 'Could not update offer status.'
      });
    }
  };

  const handleGoToChat = async (offer) => {
    const peerId = activeTab === 'received' ? offer.buyer?._id || offer.buyer?.id : offer.seller?._id || offer.seller?.id;
    const peerName = activeTab === 'received' ? offer.buyer?.name : offer.seller?.name;
    
    if (!peerId) {
      pushToast({ type: 'error', title: 'Error', message: 'User information is missing.' });
      return;
    }

    const chatId = await messages.startChat(peerName, null, peerId);
    if (chatId) {
      navigate(`/messages?chatId=${chatId}`);
    }
  };

  const currentOffers = activeTab === 'received' ? receivedOffers : sentOffers;

  return (
    <div className="max-w-[1000px] mx-auto pb-20 px-4 mt-6 page-fade">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-[28px] font-black text-[#002f34] tracking-tight flex items-center gap-2">
            <ArrowLeftRight className="h-7 w-7 text-[#23b26d]" /> Offers Dashboard
          </h1>
          <p className="text-[13px] text-[#999] font-bold mt-1">Review and manage price offers for your active marketplace listings.</p>
        </div>
      </div>

      {/* Modern Tabs */}
      <div className="flex border-b border-[#e8e8e8] mb-6 bg-[#fafafa] p-1.5 rounded-md">
        <button
          onClick={() => setActiveTab('received')}
          className={cx(
            "flex-1 py-3 text-center font-bold text-[14px] rounded-xl transition-all duration-200 flex items-center justify-center gap-2",
            activeTab === 'received'
              ? "bg-white text-[#23b26d] shadow-sm border border-[#e8e8e8]/50"
              : "text-[#999] hover:text-[#002f34] hover:bg-[#e8e8e8]/50"
          )}
        >
          <CreditCard className="h-4.5 w-4.5" />
          Offers Received
          {receivedOffers.filter(o => o.status === 'pending').length > 0 && (
            <span className="bg-[#23b26d] text-white text-[10px] font-black px-2 py-0.5 rounded-full shrink-0">
              {receivedOffers.filter(o => o.status === 'pending').length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('sent')}
          className={cx(
            "flex-1 py-3 text-center font-bold text-[14px] rounded-xl transition-all duration-200 flex items-center justify-center gap-2",
            activeTab === 'sent'
              ? "bg-white text-[#23b26d] shadow-sm border border-[#e8e8e8]/50"
              : "text-[#999] hover:text-[#002f34] hover:bg-[#e8e8e8]/50"
          )}
        >
          <ArrowRight className="h-4.5 w-4.5" />
          Offers Made
        </button>
      </div>

      {/* Loading Skeleton */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-36 bg-[#f5f5f5] animate-pulse rounded-lg border border-[#e8e8e8]" />
          ))}
        </div>
      ) : currentOffers.length === 0 ? (
        <div className="bg-white border border-[#e8e8e8] rounded-lg p-12 text-center shadow-[0_1px_3px_rgba(0,0,0,0.08)] flex flex-col items-center justify-center">
          <div className="h-16 w-16 rounded-full bg-[#fafafa] border border-[#f0f0f0] flex items-center justify-center mb-4 text-[#bbb]">
            <Clock className="h-8 w-8" />
          </div>
          <h3 className="font-bold text-[18px] text-[#002f34] mb-1">No Offers Found</h3>
          <p className="text-[13px] text-[#999] font-bold max-w-sm">
            {activeTab === 'received' 
              ? "You haven't received any price negotiations on your listed products yet." 
              : "You haven't sent any custom bids or cash offers on other products yet."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {currentOffers.map((offer) => {
            const product = offer.product || {};
            const peer = activeTab === 'received' ? offer.buyer : offer.seller;
            
            return (
              <div 
                key={offer._id || offer.id} 
                className="bg-white border border-[#e8e8e8] rounded-lg overflow-hidden shadow-sm p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-5 transition hover:border-[#23b26d] hover:shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
              >
                {/* Product & Peer info */}
                <div className="flex gap-4 min-w-0 flex-1">
                  <div className="h-20 w-20 rounded-md bg-[#f5f5f5] overflow-hidden shrink-0 border border-[#e8e8e8]/50 relative">
                    <img 
                      src={product.images?.[0]?.url || product.images?.[0] || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=200'} 
                      alt={product.title} 
                      className="h-full w-full object-cover"
                    />
                  </div>
                  
                  <div className="min-w-0 flex-1 text-left">
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <span className={cx(
                        "text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border",
                        offer.status === 'pending' ? "bg-amber-50 text-amber-700 border-amber-200" :
                        offer.status === 'accepted' ? "bg-[#f0fdf7] text-[#23b26d] border-[#d0ede0]" :
                        "bg-rose-50 text-rose-700 border-rose-200"
                      )}>
                        {offer.status}
                      </span>
                      <span className="text-[11px] font-bold text-[#bbb]">
                        {new Date(offer.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </span>
                    </div>

                    <h3 className="font-bold text-[16px] text-[#002f34] truncate hover:text-[#23b26d] transition">
                      <Link to={`/product/${product._id || product.id}`}>
                        {product.title || 'Deleted Listing'}
                      </Link>
                    </h3>

                    <div className="text-[12px] text-[#999] font-bold mt-1 flex items-center gap-1.5">
                      <img 
                        src={peer?.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&facepad=2&w=256&h=256&q=80'} 
                        alt={peer?.name} 
                        className="h-4.5 w-4.5 rounded-full shrink-0 border border-[#e8e8e8]"
                      />
                      <span>
                        {activeTab === 'received' ? 'Received from' : 'Offered to'}{' '}
                        <span className="text-[#002f34] font-black">{peer?.name || 'Anonymous User'}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Offer Prices */}
                <div className="grid grid-cols-2 gap-3 sm:gap-6 bg-[#fafafa] p-3.5 rounded-md border border-[#f0f0f0] md:w-64 shrink-0 text-left">
                  <div>
                    <div className="text-[10px] font-bold text-[#999]">Original Price</div>
                    <div className="text-[13px] font-black text-[#bbb] line-through">
                      {formatPricePKR(offer.originalPrice)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-[#999]">Offered Price</div>
                    <div className="text-[14px] font-black text-[#23b26d]">
                      {formatPricePKR(offer.price)}
                    </div>
                  </div>
                  {offer.note && (
                    <div className="col-span-2 text-[11px] text-[#999] italic border-t border-[#e8e8e8]/50 pt-1.5 truncate">
                      "{offer.note}"
                    </div>
                  )}
                </div>

                {/* Action CTA Buttons */}
                <div className="flex sm:flex-row md:flex-col lg:flex-row gap-2 shrink-0 md:w-44 lg:w-auto">
                  {offer.status === 'pending' && activeTab === 'received' ? (
                    <>
                      <button
                        onClick={() => handleRespond(offer._id || offer.id, 'accepted')}
                        className="flex-1 md:w-full lg:flex-1 h-10 px-4 rounded-xl bg-[#23b26d] hover:bg-[#1a9058] text-white font-bold text-[12px] shadow-sm flex items-center justify-center gap-1.5 transition"
                      >
                        <Check className="h-3.5 w-3.5" /> Accept
                      </button>
                      <button
                        onClick={() => handleRespond(offer._id || offer.id, 'rejected')}
                        className="flex-1 md:w-full lg:flex-1 h-10 px-4 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 font-bold text-[12px] flex items-center justify-center gap-1.5 transition"
                      >
                        <X className="h-3.5 w-3.5" /> Reject
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => handleGoToChat(offer)}
                      className="w-full h-10 px-4 rounded-xl border border-[#e8e8e8] hover:bg-[#fafafa] text-[#444] font-bold text-[12px] flex items-center justify-center gap-1.5 shadow-sm transition"
                    >
                      <MessageSquareText className="h-3.5 w-3.5 text-[#23b26d]" /> 
                      {offer.status === 'pending' ? 'Discuss in Chat' : 'View Message'}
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
