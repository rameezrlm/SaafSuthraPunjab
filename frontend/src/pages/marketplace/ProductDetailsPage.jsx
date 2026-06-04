import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Flag, Heart, MapPin, MessageSquareText, ShieldCheck, Share2, ChevronLeft, ChevronRight, Phone, Star, Loader2, Pencil, Trash2, Image as ImageIcon, Eye, Copy, CreditCard } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { formatPricePKR, formatRelativeTime } from '../../utils/format.js';
import { useToast } from '../../contexts/ToastContext.jsx';
import { useConfirm } from '../../contexts/ConfirmContext.jsx';
import { ProductCard } from '../../components/marketplace/ProductCard.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { apiClient } from '../../utils/apiClient.js';
import { Modal } from '../../components/ui/Modal.jsx';

function cx(...xs) {
  return xs.filter(Boolean).join(' ');
}

const categoryMap = {
  cat_electronics: 'Electronics',
  cat_furniture: 'Furniture',
  cat_vehicles: 'Vehicles',
  cat_fashion: 'Fashion',
  cat_books: 'Books',
  cat_services: 'Services',
  cat_home: 'Home & Kitchen',
  cat_sports: 'Sports',
  cat_mobiles: 'Mobiles & Accessories',
  cat_clothes: 'Clothes & Shoes',
};

export function ProductDetailsPage() {
  const { productId } = useParams();
  const { catalog, favorites, messages } = useAppData();
  const { user } = useAuth();
  const { pushToast } = useToast();
  const { confirm } = useConfirm();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [product, setProduct] = useState(null);
  const [activeImg, setActiveImg] = useState(0);
  const [showAllDetails, setShowAllDetails] = useState(false);
  const [showPhone, setShowPhone] = useState(false);

  // Reviews state
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [myRating, setMyRating] = useState(5);
  const [myComment, setMyComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [editingReview, setEditingReview] = useState(null); // { id, rating, comment }
  const [similarProducts, setSimilarProducts] = useState([]);
  const [hoverRating, setHoverRating] = useState(0);
  const [banners, setBanners] = useState([]);
  const [bannersLoading, setBannersLoading] = useState(false);

  const isOwner = useMemo(() => {
    if (!user || !product || !product.seller) return false;
    const sellerId = product.seller._id || product.seller.id;
    const userId = user._id || user.id;
    return sellerId && userId && sellerId.toString() === userId.toString();
  }, [user, product]);

  const [showOfferModal, setShowOfferModal] = useState(false);
  const [offerPrice, setOfferPrice] = useState('');
  const [offerNote, setOfferNote] = useState('');
  const [submittingOffer, setSubmittingOffer] = useState(false);

  const handleSendOffer = async () => {
    if (!offerPrice || isNaN(offerPrice) || Number(offerPrice) <= 0) {
      pushToast({ type: 'error', title: 'Invalid Offer', message: 'Please enter a valid offer price.' });
      return;
    }

    try {
      setSubmittingOffer(true);
      const res = await apiClient.post('/offers', {
        productId: product.id || product._id,
        price: Number(offerPrice),
        note: offerNote.trim()
      });

      if (res.success) {
        pushToast({
          type: 'success',
          title: 'Offer Submitted!',
          message: 'Your offer has been sent to the seller inside Chat.'
        });
        setShowOfferModal(false);
        setOfferPrice('');
        setOfferNote('');
        navigate(`/messages`);
      }
    } catch (err) {
      pushToast({
        type: 'error',
        title: 'Submission Failed',
        message: err.response?.data?.message || err.message || 'Could not send offer.'
      });
    } finally {
      setSubmittingOffer(false);
    }
  };

  // CRITICAL: Scroll to top aggressively to fix React Router scroll persistence issue
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [productId]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    catalog
      .getProductById(productId)
      .then((p) => {
        if (alive) {
          console.log("Loaded Product:", p);
          setProduct(p);
          setActiveImg(0);
          // Fetch similar products from same category
          if (p?.categoryId) {
            apiClient.get(`/product/products/filter?mainCategory=${p.categoryId}&limit=4`)
              .then(res => {
                if (alive) setSimilarProducts((res.products || []).filter(sp => sp._id !== productId).slice(0, 4).map(catalog.getCategories ? sp => sp : sp));
              })
              .catch(() => {});
          }
        }
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [productId]);

  // Fetch reviews when product loads
  useEffect(() => {
    if (!productId) return;
    setReviewsLoading(true);
    apiClient.get(`/reviews/product/${productId}`)
      .then(res => setReviews(res.reviews || []))
      .catch(() => setReviews([]))
      .finally(() => setReviewsLoading(false));
  }, [productId]);

  const avgRating = useMemo(() => {
    if (!reviews.length) return 0;
    return (reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / reviews.length).toFixed(1);
  }, [reviews]);

  // Fetch Banners
  useEffect(() => {
    catalog.getBanners()
      .then(setBanners)
      .catch(() => setBanners([]));
  }, []);

  async function handleSubmitReview() {
    if (!user) {
      pushToast({ type: 'error', title: 'Login required', message: 'Please log in to leave a review.' });
      return;
    }
    if (isOwner) {
      pushToast({ type: 'error', title: 'Action Denied', message: 'You cannot post a review on your own listing.' });
      return;
    }
    if (!myComment.trim()) {
      pushToast({ type: 'error', title: 'Comment required', message: 'Please write a comment for your review.' });
      return;
    }
    setReviewSubmitting(true);
    try {
      const res = await apiClient.post('/reviews', { productId, rating: myRating, comment: myComment.trim() });
      if (res.review) {
        setReviews(prev => [res.review, ...prev]);
        setMyComment('');
        setMyRating(5);
        pushToast({ type: 'success', title: 'Review posted!', message: 'Thank you for your feedback.' });
      }
    } catch (err) {
      pushToast({ type: 'error', title: 'Failed', message: err?.message || 'Could not post review.' });
    } finally {
      setReviewSubmitting(false);
    }
  }

  async function handleUpdateReview() {
    if (!editingReview) return;
    setReviewSubmitting(true);
    try {
      const res = await apiClient.put(`/reviews/${editingReview.id}`, { rating: editingReview.rating, comment: editingReview.comment });
      if (res.review) {
        setReviews(prev => prev.map(r => (r._id === editingReview.id ? res.review : r)));
        setEditingReview(null);
        pushToast({ type: 'success', title: 'Review updated', message: 'Your review has been updated.' });
      }
    } catch (err) {
      pushToast({ type: 'error', title: 'Failed', message: err?.message || 'Could not update review.' });
    } finally {
      setReviewSubmitting(false);
    }
  }

  async function handleDeleteReview(reviewId) {
    const isConfirmed = await confirm({
      title: 'Delete Review',
      message: 'Are you sure you want to delete this review? This action cannot be undone.'
    });
    if (!isConfirmed) return;
    try {
      await apiClient.delete(`/reviews/${reviewId}`);
      setReviews(prev => prev.filter(r => r._id !== reviewId));
      pushToast({ type: 'success', title: 'Deleted', message: 'Your review was removed.' });
    } catch (err) {
      pushToast({ type: 'error', title: 'Failed', message: err?.message || 'Could not delete review.' });
    }
  }

  const fav = useMemo(() => (product ? favorites.has(product.id) : false), [favorites, product]);

  if (loading) {
    return (
      <div className="max-w-[1100px] mx-auto py-4 px-4 sm:px-0 mt-6 grid lg:grid-cols-[1fr_360px] gap-6">
        <Skeleton className="h-[600px] w-full rounded-md" />
        <Skeleton className="h-[600px] w-full rounded-md" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-[1100px] mx-auto py-10 px-4 sm:px-0">
        <section className="rounded-md border border-[#e8e8e8] bg-white shadow-sm p-8 text-center">
          <div className="font-bold text-lg mb-4">Listing not found.</div>
          <Link to="/" className="border border-emerald-600 bg-[#23b26d] hover:bg-[#1a9058] text-white font-bold h-11 px-8 rounded flex items-center justify-center max-w-[200px] mx-auto transition">
            Back to Home
          </Link>
        </section>
      </div>
    );
  }

  const images = product.images || [];
  const active = images[activeImg] || images[0];

  const handleNextImg = () => {
    setActiveImg((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const handlePrevImg = () => {
    setActiveImg((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handlePhoneClick = () => {
    if (!showPhone) {
      setShowPhone(true);
    } else if (product.seller?.phone) {
      const rawPhone = product.seller.phone;
      const formattedPhone = rawPhone.startsWith('+')
        ? rawPhone
        : `+92 ${rawPhone.startsWith('0') ? rawPhone.slice(1) : rawPhone}`;
      navigator.clipboard.writeText(formattedPhone)
        .then(() => {
          pushToast({
            type: 'success',
            title: 'Copied to Clipboard',
            message: 'Phone number copied successfully!'
          });
        })
        .catch(() => {
          pushToast({
            type: 'error',
            title: 'Copy Failed',
            message: 'Could not copy phone number automatically.'
          });
        });
    } else {
      pushToast({
        type: 'info',
        title: 'Not Provided',
        message: 'Phone number is not provided by the seller.'
      });
    }
  };

  const SellerContactSection = () => (
    <div className="bg-white  border border-white/60 text-left rounded-md p-5 shadow-md hover:shadow-lg transition-all duration-300">
      <div 
        onClick={() => navigate('/public-profile', { state: { peer: product.seller } })}
        className="flex items-center gap-3.5 cursor-pointer group/seller transition hover:opacity-95"
      >
        <div className="h-[64px] w-[64px] rounded-full overflow-hidden shrink-0 border border-[#e8e8e8] relative">
          <img 
            src={product.seller?.avatar || 'https://res.cloudinary.com/dehpvqbky/image/upload/v1779733230/relife/assets/default_avatar.png'} 
            alt="Seller" 
            className="h-full w-full object-cover group-hover/seller:scale-105 transition duration-500" 
          />
        </div>
        <div className="flex flex-col justify-center">
          <div className="text-[17px] font-bold text-[#002f34] leading-none mb-2 group-hover/seller:text-[#23b26d] transition">
            {product.seller?.name || 'Authorized Seller'}
          </div>
          <div className="text-[12px] text-[#999] font-semibold">
            Member since {product.seller?.memberSince || (product.seller?.createdAt ? new Date(product.seller?.createdAt).getFullYear().toString() : '2022')}
          </div>
        </div>
      </div>

       {isOwner ? (
         <div className="mt-4 p-4 rounded-xl bg-[#fafafa] border border-[#e8e8e8] text-center text-sm font-bold text-[#999]">
           This is your listing.
         </div>
       ) : (
         <div className="mt-6 flex flex-col gap-3">
           <button 
             onClick={async () => {
               if (!user) {
                 pushToast({ type: 'warning', title: 'Login Required', message: 'Please login to chat with the seller.' });
                 navigate('/login');
                 return;
               }
               const msg = `Hi! I'm interested in your ad: ${product.title}`;
               const chatId = await messages.startChat(product.seller?.name || 'Authorized Seller', null, product.seller?._id || product.seller?.id, product.id || product._id);
               if (chatId) {
                 navigate(`/messages?chatId=${chatId}&message=${encodeURIComponent(msg)}`);
               }
             }}
             className="w-full border border-emerald-600 bg-[#23b26d] hover:bg-[#1a9058] text-white font-bold text-[15px] h-12 rounded flex items-center justify-center gap-2 transition shadow-[0_2px_4px_rgba(16,185,129,0.3)]"
           >
             <MessageSquareText className="h-[18px] w-[18px]" strokeWidth={2.5} /> Chat
           </button>
           <button 

             onClick={handlePhoneClick}

             className="w-full bg-white hover:bg-[#fafafa] text-[#23b26d] border-2 border-emerald-600 font-bold text-[15px] h-12 rounded flex items-center justify-center gap-2 transition group/phone"

             title={showPhone && product.seller?.phone ? "Click to copy phone number" : "Click to show phone number"}

           >

             {showPhone && product.seller?.phone ? (

               <Copy className="h-[18px] w-[18px] group-hover/phone:scale-110 transition duration-200" strokeWidth={2.5} />

             ) : (

               <Phone className="h-[18px] w-[18px]" strokeWidth={2.5} />

             )}

             {showPhone 

               ? (product.seller?.phone 

                   ? (product.seller.phone.startsWith('+') 

                       ? product.seller.phone 

                       : `+92 ${product.seller.phone.startsWith('0') ? product.seller.phone.slice(1) : product.seller.phone}`) 

                   : 'Phone not provided') 

               : 'Show phone number'}

           </button>
           {product.listingType !== 'donate' && (
              <button 
                onClick={() => {
                  if (!user) {
                    pushToast({ type: 'warning', title: 'Login Required', message: 'Please login to make an offer.' });
                    navigate('/login');
                    return;
                  }
                  setShowOfferModal(true);
                }}
               className="w-full bg-[#f0fdf7] hover:bg-[#d0ede0] text-[#23b26d] border border-[#23b26d] font-bold text-[15px] h-12 rounded flex items-center justify-center gap-2 transition shadow-sm"
             >
               <CreditCard className="h-[18px] w-[18px]" strokeWidth={2.5} /> Make an Offer
             </button>
           )}
         </div>
       )}
    </div>
  );

  return (
    <>
      {/* Ambient Fixed Background Wallpaper */}
      <div 
        className="fixed inset-0 z-[-10] pointer-events-none w-full h-full bg-cover bg-center bg-no-repeat transition-all duration-[800ms] opacity-[0.08] blur-2xl scale-105"
        style={{ backgroundImage: `url(${banners[0]?.image || active || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe'})` }}
      />
      <div className="fixed inset-0 z-[-9] pointer-events-none w-full h-full bg-gradient-to-b from-slate-50/40 via-slate-100/20 to-slate-200/10" />

      <div className="max-w-[1200px] mx-auto pb-20 px-2 sm:px-4 mt-6 page-fade overflow-x-hidden relative">
      
      {/* Top Banner */}
      <div className="w-full max-w-[800px] mx-auto h-24 bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 rounded-md overflow-hidden mb-6 flex items-center justify-center relative cursor-pointer group shadow-[0_12px_30px_rgba(2,6,23,0.06)] border border-[#e8e8e8]/40 transition-all duration-300 hover:shadow-[0_20px_40px_rgba(16,185,129,0.08)]">
        {/* Ambient background glow ring on hover */}
        <div className="absolute inset-0 bg-radial-gradient from-emerald-500/0 via-emerald-500/0 to-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

        {/* Glossy shine reflection effect on hover */}
        <div className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-[1200ms] ease-out bg-gradient-to-r from-transparent via-white/15 to-transparent pointer-events-none z-10" />

        {banners.length > 0 ? (
          (() => {
            const hasText = !!(banners[0].title?.trim() || banners[0].subtitle?.trim());
            return (
              <>
                <img 
                  src={banners[0].image} 
                  alt={banners[0].title || "Sponsored Banner"} 
                  className={cx(
                    "absolute inset-0 w-full h-full object-cover group-hover:scale-102 transition duration-[1000ms] ease-out",
                    hasText ? "opacity-60" : "opacity-100"
                  )} 
                />
                {hasText && (
                  <div className="relative z-10 text-center text-white px-6 py-4 flex flex-col justify-center h-full">
                    {banners[0].title?.trim() && (
                      <div className="font-bold text-[18px] sm:text-[22px] tracking-tight leading-tight text-white drop-shadow-[0_2px_8px_rgba(2,6,23,0.8)] uppercase italic">
                        {banners[0].title}
                      </div>
                    )}
                    {banners[0].subtitle?.trim() && (
                      <div className="text-[10px] sm:text-[11px] font-black text-emerald-400 mt-1.5 uppercase tracking-[0.25em] drop-shadow-[0_1px_3px_rgba(0,0,0,0.6)]">
                        {banners[0].subtitle}
                      </div>
                    )}
                  </div>
                )}
              </>
            );
          })()
        ) : (
          <>
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-950 via-slate-900 to-indigo-950 opacity-95" />
            
            {/* Glowing background orbs for custom aesthetic */}
            <div className="absolute -left-12 -top-12 h-28 w-28 rounded-full bg-[#f0fdf7]0/20 blur-2xl animate-pulse" />
            <div className="absolute -right-12 -bottom-12 h-28 w-28 rounded-full bg-teal-500/20 blur-2xl animate-pulse" style={{ animationDelay: '1.5s' }} />

            <div className="relative z-10 flex flex-col items-center select-none text-center">
              <span className="font-black text-white text-[15px] sm:text-[18px] uppercase tracking-[0.3em] drop-shadow-sm flex items-center gap-2">
                Re<span className="text-emerald-400">life</span> Premium
              </span>
              <span className="text-[9px] text-[#bbb] tracking-[0.4em] font-bold mt-1.5 uppercase">
                Discover eco-friendly trading
              </span>
            </div>
          </>
        )}
        
        {/* iOS style bg-white border border-[#e8e8e8]morphic Sponsored Pill Badge */}
        <div className="absolute top-3 left-3 bg-black/40  border border-white/20 text-[8px] font-black text-emerald-300 px-2.5 py-1 rounded-full uppercase tracking-[0.15em] z-20 shadow-sm">
          Sponsored
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_340px] gap-6 items-start">
        {/* Left Column */}
        <section className="space-y-4 max-w-full overflow-hidden">
          
          {/* Main Gallery */}
          <div className="bg-black/90  border border-white/10 w-full h-[350px] sm:h-[480px] lg:h-[550px] rounded-md relative flex items-center justify-center group select-none shadow-md overflow-hidden">
            <img src={active} alt={product.title} className="max-h-full max-w-full object-contain" />
            
            {images.length > 1 && (
              <>
                <div className="absolute inset-y-0 left-0 w-16 flex items-center justify-center opacity-0 group-hover:opacity-100 transition duration-300">
                   <button onClick={handlePrevImg} className="h-12 w-12 rounded-full bg-black/50 hover:bg-black/80 flex items-center justify-center text-white transition">
                     <ChevronLeft className="h-8 w-8" strokeWidth={2.5} />
                   </button>
                </div>
                <div className="absolute inset-y-0 right-0 w-16 flex items-center justify-center opacity-0 group-hover:opacity-100 transition duration-300">
                   <button onClick={handleNextImg} className="h-12 w-12 rounded-full bg-black/50 hover:bg-black/80 flex items-center justify-center text-white transition">
                     <ChevronRight className="h-8 w-8" strokeWidth={2.5} />
                   </button>
                </div>
              </>
            )}

            <div className="absolute bottom-4 right-4 bg-black/60  px-3 py-1.5 rounded-full text-white text-xs font-bold tracking-widest flex items-center gap-2">
              <ImageIcon className="h-4 w-4" /> {activeImg + 1} / {images.length || 1}
            </div>
            <div className="absolute top-4 left-4 flex gap-2">
               {product.condition && (
                  <div className="bg-[#ffce32] text-black px-3 py-1 font-bold text-[10px] uppercase rounded shadow-sm">
                    {product.condition}
                  </div>
               )}
            </div>
          </div>

          {/* Core Info & Price Header */}
          <div className="bg-white  border border-white/60 text-left rounded-md p-6 shadow-md hover:shadow-lg transition-all duration-300">
            <div className="flex items-start justify-between gap-4 mb-2">
              <h1 className="text-[26px] font-bold text-[#002f34] leading-tight">
                {product.price > 0 ? formatPricePKR(product.price) : 'Donate / Free'}
              </h1>
              <div className="flex items-center gap-3 shrink-0 mt-1">
                <button 
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href);
                    pushToast({ type: 'success', title: 'Link Copied', message: 'Product link has been copied to clipboard.' });
                  }}
                  className="text-[#002f34] hover:text-[#23b26d] transition"
                >
                  <Share2 className="h-6 w-6" strokeWidth={2} />
                </button>
                {!isOwner && (
                  <button type="button" 
                    onClick={(e) => {
                       e.preventDefault();
                       e.stopPropagation();
                      favorites.toggle(product.id);
                    }}
                    className="text-[#002f34] hover:text-rose-500 transition"
                  >
                    <Heart className={cx('h-6 w-6', fav ? 'fill-emerald-600 text-[#23b26d]' : '')} strokeWidth={2} />
                  </button>
                )}
              </div>
            </div>
            
            <h2 className="text-[17px] text-[#444] font-medium mb-5">
              {product.title}
            </h2>

            <div className="flex items-center justify-between mt-auto">
              <div className="flex items-center gap-2 text-[12px] font-semibold text-[#999]">
                <MapPin className="h-[14px] w-[14px]" /> {product.location || 'Pakistan'}
              </div>
              <div className="flex items-center gap-3.5 text-[11px] font-semibold text-[#999]">
                {isOwner && (
                  <span className="flex items-center gap-1">
                    <Eye className="h-3.5 w-3.5 text-[#bbb]" /> {product.views || 0} views
                  </span>
                )}
                <span>{formatRelativeTime(product.postedAt)}</span>
              </div>
            </div>
          </div>





          {/* Details */}
          <div className="bg-white  border border-white/60 text-left rounded-md p-6 shadow-md hover:shadow-lg transition-all duration-300">
            <h3 className="font-bold text-[18px] text-[#002f34] mb-4">Details</h3>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-4 gap-x-2 text-[13px]">

              
              <div className="text-[#999]">Condition</div>
              <div className="font-semibold text-[#002f34]">{product.condition}</div>
              <div className="text-[#999]">Price</div>
              <div className="font-semibold text-[#002f34]">{formatPricePKR(product.price)}</div>
              
              {product.tags && product.tags.map((tag, i) => (
                <React.Fragment key={i}>
                   <div className="text-[#999]">Category Tag</div>
                   <div className="font-semibold text-[#002f34]">{tag}</div>
                </React.Fragment>
              ))}

              {product.mainCategory && (
                <>
                  <div className="text-[#999]">Category</div>
                  <div className="font-semibold text-[#002f34]">{categoryMap[product.mainCategory] || product.mainCategory}</div>
                </>
              )}
            </div>

          </div>

          {/* Features */}
          {product.features && product.features.length > 0 && (
            <div className="bg-white  border border-white/60 text-left rounded-md p-6 shadow-md hover:shadow-lg transition-all duration-300">
              <h3 className="font-bold text-[18px] text-[#002f34] mb-4">Features</h3>
              <div className="flex flex-wrap gap-2">
                 {product.features.map(f => (
                   <span key={f} className="bg-[#fafafa] border border-[#e8e8e8] text-[#444] text-[12px] px-3 py-1.5 rounded-full font-medium">
                     {f}
                   </span>
                 ))}
              </div>
            </div>
          )}

          {/* Description */}
          <div className="bg-white  border border-white/60 text-left rounded-md p-6 pb-8 shadow-md hover:shadow-lg transition-all duration-300">
            <h3 className="font-bold text-[18px] text-[#002f34] mb-4">Description</h3>
            <p className="text-[15px] text-[#002f34] font-medium leading-relaxed whitespace-pre-wrap">
              {product.description}
            </p>
          </div>

          {/* Mobile Seller Contact (Hidden on Desktop) */}
          <div className="lg:hidden">
            <SellerContactSection />
          </div>

          {/* ===== REVIEWS SECTION ===== */}
          <div className="bg-white  border border-white/60 text-left rounded-md p-6 pb-8 shadow-md hover:shadow-lg transition-all duration-300">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="font-bold text-[18px] text-[#002f34]">Reviews</h3>
                {reviews.length > 0 && (
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={cx('h-4 w-4', i < Math.round(avgRating) ? 'fill-amber-400 text-amber-400' : 'fill-slate-200 text-slate-200')} />
                      ))}
                    </div>
                    <span className="text-[14px] font-bold text-[#444]">{avgRating} / 5</span>
                    <span className="text-[12px] text-[#999]">({reviews.length} review{reviews.length !== 1 ? 's' : ''})</span>
                  </div>
                )}
              </div>
            </div>

            {/* Write a review */}
            {user && !isOwner && (
              <div className="bg-[#fafafa] border border-[#e8e8e8] rounded-lg p-4 mb-6">
                <div className="text-[13px] font-bold text-[#002f34] mb-3">Write a review</div>
                <div className="flex items-center gap-1 mb-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onMouseEnter={() => setHoverRating(i + 1)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setMyRating(i + 1)}
                      className="focus:outline-none"
                    >
                      <Star className={cx('h-6 w-6 transition', (hoverRating || myRating) > i ? 'fill-amber-400 text-amber-400' : 'fill-slate-200 text-slate-200')} />
                    </button>
                  ))}
                  <span className="ml-2 text-[13px] font-medium text-[#999]">{hoverRating || myRating} star{(hoverRating || myRating) !== 1 ? 's' : ''}</span>
                </div>
                <textarea
                  value={myComment}
                  onChange={e => setMyComment(e.target.value)}
                  placeholder="Share your experience with this product..."
                  className="w-full min-h-[90px] p-3 border border-[#e8e8e8] rounded-lg text-[13px] focus:outline-none focus:border-[#23b26d] resize-none"
                />
                <button
                  onClick={handleSubmitReview}
                  disabled={reviewSubmitting || !myComment.trim()}
                  className={cx('mt-3 px-5 py-2 rounded font-bold text-[13px] transition flex items-center gap-2', reviewSubmitting || !myComment.trim() ? 'bg-[#e8e8e8] text-[#bbb] cursor-not-allowed' : 'bg-[#23b26d] hover:bg-[#1a9058] text-white shadow-sm')}
                >
                  {reviewSubmitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Posting...</> : 'Post Review'}
                </button>
              </div>
            )}

            {/* Reviews list */}
            {reviewsLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}
              </div>
            ) : reviews.length === 0 ? (
              <div className="text-center py-8 text-[#999]">
                <Star className="h-10 w-10 mx-auto mb-3 text-slate-200" />
                <div className="font-medium text-[14px]">No reviews yet. Be the first!</div>
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map(r => (
                  <div key={r._id} className="border-b border-[#f0f0f0] pb-4 last:border-0 last:pb-0">
                    {editingReview?.id === r._id ? (
                      <div className="bg-[#f0fdf7] border border-[#d0ede0] rounded-lg p-3">
                        <div className="flex items-center gap-1 mb-2">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <button key={i} type="button" onClick={() => setEditingReview(prev => ({ ...prev, rating: i + 1 }))}>
                              <Star className={cx('h-5 w-5', editingReview.rating > i ? 'fill-amber-400 text-amber-400' : 'fill-slate-200 text-slate-200')} />
                            </button>
                          ))}
                        </div>
                        <textarea
                          value={editingReview.comment}
                          onChange={e => setEditingReview(prev => ({ ...prev, comment: e.target.value }))}
                          className="w-full min-h-[70px] p-2 border border-[#d0ede0] rounded text-[13px] focus:outline-none resize-none"
                        />
                        <div className="flex gap-2 mt-2">
                          <button onClick={handleUpdateReview} disabled={reviewSubmitting} className="px-4 py-1.5 bg-[#23b26d] text-white text-[12px] font-bold rounded hover:bg-[#1a9058] transition">{reviewSubmitting ? 'Saving...' : 'Save'}</button>
                          <button onClick={() => setEditingReview(null)} className="px-4 py-1.5 bg-white border border-[#e8e8e8] text-[#6e6e6e] text-[12px] font-bold rounded hover:bg-[#fafafa] transition">Cancel</button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-full bg-[#d0ede0] flex items-center justify-center shrink-0 text-[#23b26d] font-bold text-[13px]">
                              {(r.user?.name || 'U')[0].toUpperCase()}
                            </div>
                            <div>
                              <div className="text-[13px] font-bold text-[#002f34]">{r.user?.name || 'Anonymous'}</div>
                              <div className="flex items-center gap-0.5 mt-0.5">
                                {Array.from({ length: 5 }).map((_, i) => (
                                  <Star key={i} className={cx('h-3 w-3', i < (r.rating || 0) ? 'fill-amber-400 text-amber-400' : 'fill-slate-200 text-slate-200')} />
                                ))}
                              </div>
                            </div>
                          </div>
                          {user && (r.user?._id === user.id || r.user?.id === user.id) && (
                            <div className="flex items-center gap-1 shrink-0">
                              <button onClick={() => setEditingReview({ id: r._id, rating: r.rating, comment: r.comment })} className="p-1.5 rounded hover:bg-[#f5f5f5] text-[#999] hover:text-[#23b26d] transition">
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button onClick={() => handleDeleteReview(r._id)} className="p-1.5 rounded hover:bg-rose-50 text-[#999] hover:text-rose-600 transition">
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                        <p className="mt-2 text-[13px] text-[#6e6e6e] font-medium leading-relaxed pl-12">{r.comment}</p>
                        <div className="text-[11px] text-[#bbb] mt-1 pl-12">{formatRelativeTime(r.createdAt)}</div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
          {/* ===== END REVIEWS ===== */}

          {/* Similar Cards Slider */}
          <div className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-[20px] text-[#002f34]">Similar items</h3>
            </div>
            {similarProducts.length > 0 ? (
              <div className="flex gap-4 overflow-x-auto pb-4 hide-scrollbar snap-x">
                {similarProducts.map((p) => (
                  <div key={p._id || p.id} className="snap-start w-[240px] shrink-0">
                    <ProductCard product={typeof p.formatProduct === 'function' ? p : { id: p._id, title: p.title, price: p.price, condition: p.condition, postedAt: p.createdAt, location: p.location?.city || 'Pakistan', images: (p.images || []).map(img => img.url || img) }} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-[13px] text-[#bbb] font-medium py-4">No similar items found.</div>
            )}
          </div>

          {/* Report Ad Section */}
          <div className="flex items-center justify-center pt-8 pb-4">
             <button 
               onClick={() => pushToast({ type: 'info', title: 'Report Submitted', message: 'Thank you. Our moderators will review this listing.' })}
               className="flex items-center gap-2 text-[12px] font-bold text-[#bbb] hover:text-rose-600 transition uppercase tracking-wider"
             >
               <Flag className="h-4 w-4" /> Report this listing
             </button>
          </div>
          
        </section>

        {/* Right Column / Sticky Sidebar (Hidden on Mobile) */}
        <aside className="hidden lg:block space-y-4 w-full">
          {/* Seller Details Card */}
          <SellerContactSection />

          {/* Safety Tips Card */}
          <div className="bg-[#fff9e6]/70  border border-amber-200/50 rounded-md p-5 shadow-md hover:shadow-lg transition-all duration-300">
            <h3 className="font-bold text-[16px] text-[#002f34] mb-4 flex items-center gap-2">
               <ShieldCheck className="h-5 w-5 text-amber-600" /> Safety Tips
            </h3>
            <ul className="space-y-3">
               {[
                 'Meet the seller in a safe public location',
                 'Check the item before you buy it',
                 'Do not pay in advance to the seller',
                 'Be careful of unrealistic offers'
               ].map((tip, i) => (
                 <li key={i} className="flex gap-2 text-[12px] font-medium text-[#444] leading-snug">
                   <span className="text-amber-500 font-bold">•</span> {tip}
                 </li>
               ))}
            </ul>
          </div>


        </aside>

      </div>
    </div>

      {showOfferModal && (
        <Modal
          open={showOfferModal}
          onClose={() => setShowOfferModal(false)}
          title="Make an Offer"
        >
          <div className="p-5 flex flex-col gap-4 text-left font-medium">
            <div className="flex items-center gap-3 bg-[#fafafa] p-3.5 rounded-md border border-[#f0f0f0] mb-2">
              <div className="h-10 w-10 rounded-full bg-[#d0ede0] flex items-center justify-center shrink-0">
                <CreditCard className="h-5 w-5 text-[#23b26d]" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[12px] font-black uppercase text-[#23b26d] tracking-wider">Original Price</div>
                <div className="text-[16px] font-black text-[#002f34]">
                  {formatPricePKR(product.price)}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[13px] font-black text-[#444]">Your Offer Amount (PKR)</label>
              <input
                type="number"
                value={offerPrice}
                onChange={(e) => setOfferPrice(e.target.value)}
                placeholder="Enter amount e.g. 5000"
                className="w-full h-11 border border-[#e8e8e8] rounded-xl px-4 text-[14px] font-bold outline-none focus:border-[#23b26d] focus:ring-1 focus:ring-emerald-500 transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[13px] font-black text-[#444]">Add a note (Optional)</label>
              <textarea
                value={offerNote}
                onChange={(e) => setOfferNote(e.target.value)}
                placeholder="Write a message to the seller..."
                className="w-full p-3.5 border border-[#e8e8e8] rounded-xl text-[13px] font-medium outline-none focus:border-[#23b26d] focus:ring-1 focus:ring-emerald-500 max-h-24 min-h-[80px] transition"
              />
            </div>

            <div className="flex gap-3 mt-4">
              <button
                type="button"
                onClick={() => setShowOfferModal(false)}
                className="flex-1 h-11 bg-white border border-[#e8e8e8] text-[#444] font-bold rounded-xl shadow-sm hover:bg-[#fafafa] transition text-[13px]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submittingOffer}
                onClick={handleSendOffer}
                className="flex-1 h-11 border border-emerald-600 bg-[#23b26d] text-white font-bold rounded-xl shadow-sm hover:bg-[#1a9058] transition text-[13px] flex items-center justify-center gap-1.5"
              >
                {submittingOffer ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  'Send Offer'
                )}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}


