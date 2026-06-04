import React, { useState, useEffect } from 'react';
import { Share2, MapPin, SearchX, Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useLocation } from 'react-router-dom';
import { apiClient } from '../../utils/apiClient.js';
import { ProductCard } from '../../components/marketplace/ProductCard.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';

export function PublicProfilePage() {
  const { user: authUser } = useAuth();
  const { pushToast } = useToast();
  const location = useLocation();
  const peer = location.state?.peer;
  
  const displayUser = peer || authUser;
  const defaultAvatar = "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&facepad=2&w=512&h=512&q=80";

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    if (!displayUser) return;
    const userId = displayUser.id || displayUser._id;
    if (!userId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    apiClient.get(`/product/products/filter?seller=${userId}`)
      .then(res => {
        if (res.success && res.products) {
          const formatted = res.products.map(p => ({
            id: p._id || p.id,
            title: p.title,
            price: p.price,
            location: p.location ? `${p.location.city}, ${p.location.country}` : 'Pakistan',
            postedAt: p.createdAt,
            condition: p.condition || 'Used',
            images: p.images && p.images.length > 0 ? p.images.map(img => img.url || img) : ['https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80'],
            description: p.description || ''
          }));
          setProducts(formatted);
        }
      })
      .catch(err => {
        console.error("Failed to fetch seller's products:", err);
        pushToast({ type: 'error', title: 'Error', message: 'Could not load listings.' });
      })
      .finally(() => setLoading(false));
  }, [displayUser, pushToast]);

  const handleShareProfile = () => {
    navigator.clipboard.writeText(window.location.href)
      .then(() => {
        pushToast({ type: 'success', title: 'Copied', message: 'Profile link copied to clipboard!' });
      })
      .catch(() => {
        pushToast({ type: 'error', title: 'Error', message: 'Could not copy link.' });
      });
  };

  return (
    <div className="max-w-5xl mx-auto page-fade py-8 pt-4 lg:pt-10 px-4 sm:px-0">
      
      <div className="flex flex-col md:flex-row gap-10 lg:gap-16">
        
        {/* Left Column (Avatar area) */}
        <div className="w-full md:w-[30%] flex flex-col items-center shrink-0">
          <div className="h-44 w-44 sm:h-52 sm:w-52 rounded-full overflow-hidden mb-6 border-4 border-[#e8e8e8] shadow-sm relative shrink-0">
            <img 
              src={displayUser?.avatar || defaultAvatar} 
              alt={displayUser?.name || 'User Avatar'} 
              className="h-full w-full object-cover" 
            />
          </div>
          
          <div className="font-bold text-[15px] text-[#002f34] underline decoration-2 underline-offset-4 mb-6 hover:text-[#23b26d] cursor-default">
            {loading ? '...' : `${products.length} published ads`}
          </div>

          <button 
            onClick={handleShareProfile}
            className="flex items-center justify-center gap-2 w-full max-w-[240px] h-12 rounded-xl border border-emerald-600 bg-[#23b26d] hover:bg-[#1a9058] text-white font-bold text-[15px] transition cursor-pointer active:scale-[0.98]"
          >
            <Share2 className="h-[18px] w-[18px]" strokeWidth={2.5} />
            Share user profile
          </button>
        </div>

        {/* Right Column (Details and Ads) */}
        <div className="w-full md:w-[70%]">
          <h1 className="text-3xl sm:text-4xl font-bold text-[#002f34] mb-6 tracking-tight text-left">
            {displayUser?.name || 'Seller Profile'}
          </h1>
          
          <div className="h-px w-full bg-[#e8e8e8] mb-8" />

          {/* Filters */}
          <div className="mb-8 text-left">
            <div className="text-[14px] font-bold text-[#002f34] mb-3 tracking-tight">Seller Location</div>
            
            <div className="w-full sm:w-1/2">
              <div className="relative">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-[18px] w-[18px] text-[#23b26d]" />
                <input 
                  type="text" 
                  value={displayUser?.location?.city || "Pakistan"} 
                  readOnly
                  className="w-full h-12 pl-10 pr-4 rounded-xl border border-[#e8e8e8] bg-white text-[14px] font-bold text-[#444] shadow-sm focus:outline-none cursor-default" 
                />
              </div>
            </div>
          </div>

          <div className="text-[13px] font-medium text-[#999] mb-6 text-left">
            {loading ? 'Loading ads...' : `Showing ${products.length} active listings`}
          </div>

          {/* Ads Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-20">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-72 w-full rounded-xl bg-[#f5f5f5] animate-pulse border border-[#e8e8e8]" />
              ))}
            </div>
          ) : products.length === 0 ? (
            /* Empty State */
            <div className="flex flex-col items-center justify-center text-center pb-20">
              <div className="h-24 w-24 sm:h-32 sm:w-32 rounded-full bg-amber-100 flex items-center justify-center mb-6 shadow-inner border border-amber-200">
                 <SearchX className="h-10 w-10 sm:h-14 sm:w-14 text-amber-500" strokeWidth={2} />
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#002f34] mb-2 tracking-tight">There are no ads</h2>
              <p className="text-[#999] text-[15px]">When this user posts ads, they will appear here</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-20 text-left">
              {products.map(p => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
