import React, { useEffect, useMemo, useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, TrendingUp, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useAppData } from '../../contexts/AppDataContext.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { ProductCard } from '../../components/marketplace/ProductCard.jsx';
import { CategoryGrid } from '../../components/marketplace/CategoryGrid.jsx';

function cx(...xs) { return xs.filter(Boolean).join(' '); }

export function HomePage() {
  const { catalog } = useAppData();
  const { role, user } = useAuth();
  
  // Initialize state synchronously from in-memory cache to prevent skeleton flashes on return navigation
  const cached = catalog.getCachedHome ? catalog.getCachedHome() : null;
  const [home, setHome]                   = useState(cached);
  const [loading, setLoading]             = useState(!cached);
  const [activeHero, setActiveHero]       = useState(0);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [categoriesExpanded, setCategoriesExpanded] = useState(false);

  useEffect(() => {
    let alive = true;
    // Only show loading skeleton if we have no cached data at all (first load)
    if (!home) {
      setLoading(true);
    }
    catalog.getHome()
      .then((data) => { if (!alive) return; setHome(data); })
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, []);

  const hero = useMemo(() => home?.hero || [], [home?.hero]);

  useEffect(() => {
    if (!hero.length) return;
    const t = setInterval(() => setActiveHero((i) => (i + 1) % hero.length), 4200);
    return () => clearInterval(t);
  }, [hero.length]);

  const active = hero[activeHero];

  const featured = useMemo(() => {
    const raw = home?.featured || [];
    return user?.id ? raw.filter(p => p.seller?.id !== user.id) : raw;
  }, [home?.featured, user?.id]);

  const latest = useMemo(() => {
    const raw = home?.latest || [];
    return user?.id ? raw.filter(p => p.seller?.id !== user.id) : raw;
  }, [home?.latest, user?.id]);

  const mobilesList = useMemo(() => latest.filter(p => p.categoryId === 'cat_mobiles').slice(0, 10), [latest]);
  const clothesList = useMemo(() => latest.filter(p => p.categoryId === 'cat_clothes').slice(0, 10), [latest]);
  const heroDots    = useMemo(() => hero.map((h) => h.id), [hero]);

  if (role === 'ngo') return <Navigate to="/donations" replace />;

  return (
    <div className="space-y-8">

      {/* ── Hero + Trending ── */}
      <section className="grid lg:grid-cols-12 gap-4">

        {/* Banner Carousel */}
        <div className="lg:col-span-8">
          <div className="relative overflow-hidden bg-[#e8e8e8] rounded-2xl shadow-sm h-[200px] sm:h-[300px]">
            {loading ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <>
                {/* Sliding Strip */}
                <div 
                  className="flex h-full transition-transform duration-700 ease-[cubic-bezier(0.25,1,0.5,1)]"
                  style={{ transform: `translateX(-${activeHero * 100}%)` }}
                >
                  {hero.map((slide, idx) => (
                    <div key={slide.id || idx} className="relative min-w-full h-full flex-shrink-0 overflow-hidden">
                      <img
                        src={slide.image}
                        alt={slide.title || 'Banner'}
                        className="absolute inset-0 h-full w-full object-cover"
                        loading="lazy"
                      />
                      {slide && (slide.title?.trim() || slide.subtitle?.trim()) && (
                        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-transparent p-6 sm:p-10 flex flex-col justify-center">
                          <div 
                            className={cx(
                              "max-w-sm text-white transition-all duration-700 delay-150 transform",
                              idx === activeHero ? "translate-x-0 opacity-100" : "-translate-x-6 opacity-0"
                            )}
                          >
                            {slide.title?.trim() && (
                              <h1 className="text-[22px] sm:text-[32px] font-bold leading-tight drop-shadow-md">{slide.title}</h1>
                            )}
                            {slide.subtitle?.trim() && (
                              <p className="mt-2 text-white/90 text-[13px] sm:text-[15px] font-medium drop-shadow-sm">{slide.subtitle}</p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
 
                {/* Arrow controls */}
                <button
                  type="button"
                  onClick={() => setActiveHero((i) => (i - 1 + hero.length) % hero.length)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 h-9 w-9 flex items-center justify-center bg-white/90 hover:bg-white text-[#002f34] rounded-full shadow-md transition-all duration-300 hover:scale-110 active:scale-95 z-10 backdrop-blur-sm"
                  aria-label="Previous"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveHero((i) => (i + 1) % hero.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 h-9 w-9 flex items-center justify-center bg-white/90 hover:bg-white text-[#002f34] rounded-full shadow-md transition-all duration-300 hover:scale-110 active:scale-95 z-10 backdrop-blur-sm"
                  aria-label="Next"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
 
                {/* Dots */}
                <div className="absolute bottom-4 left-0 right-0 flex items-center justify-center gap-1.5 z-10">
                  {heroDots.map((id, idx) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setActiveHero(idx)}
                      className={cx(
                        'h-1.5 rounded-full transition-all duration-300 shadow-sm',
                        idx === activeHero ? 'w-5 bg-white' : 'w-1.5 bg-white/40 hover:bg-white/70'
                      )}
                      aria-label={`Slide ${idx + 1}`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Trending panel */}
        <div className="lg:col-span-4">
          <div className="bg-white border border-[#e8e8e8] h-[200px] sm:h-[300px] flex flex-col overflow-hidden">
            <div className="px-4 py-3 border-b border-[#f0f0f0] flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-[#23b26d]" />
              <span className="text-[13px] font-bold text-[#002f34]">Trending Now</span>
            </div>
            <div className="flex-1 overflow-y-auto hide-scrollbar">
              {(loading ? Array.from({ length: 4 }) : featured.slice(0, 4)).map((item, idx) =>
                loading ? (
                  <Skeleton key={idx} className="h-16 w-full m-2 rounded" />
                ) : (
                  <Link
                    key={item.id}
                    to={`/product/${item.id}`}
                    className="flex items-center gap-3 px-4 py-3 border-b border-[#f5f5f5] hover:bg-[#fafafa] transition-colors last:border-0"
                  >
                    <img
                      src={item.images?.[0]}
                      alt=""
                      className="h-12 w-12 object-cover bg-[#f5f5f5] shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-[12px] font-semibold text-[#002f34] truncate">{item.title}</div>
                      <div className="flex items-center justify-between mt-0.5">
                        <div className="text-[11px] text-[#999] truncate max-w-[110px]">{item.location}</div>
                        <div className="text-[10px] font-semibold text-[#23b26d] flex items-center gap-0.5 shrink-0">
                          <TrendingUp className="h-3 w-3" />
                          {50 + (parseInt(item.id?.substring(0, 8) || '0', 16) % 50)}%
                        </div>
                      </div>
                    </div>
                  </Link>
                )
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── Categories ── */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[16px] font-bold text-[#002f34]">Browse by Category</h2>
          <button
            onClick={() => setCategoriesExpanded(!categoriesExpanded)}
            className="text-[13px] font-semibold text-[#23b26d] hover:underline"
          >
            {categoriesExpanded ? "View less" : "View more"}
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
            {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded" />)}
          </div>
        ) : (
          <CategoryGrid categories={home.categories} isExpanded={categoriesExpanded} />
        )}
      </section>

      {/* Category Modal */}
      {showCategoryModal && home && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white border border-[#e8e8e8] rounded-lg shadow-[0_8px_32px_rgba(0,0,0,0.12)] w-full max-w-4xl max-h-[80vh] flex flex-col overflow-hidden animate-scaleIn">
            <div className="px-5 py-4 border-b border-[#f0f0f0] flex items-center justify-between">
              <h2 className="text-[15px] font-bold text-[#002f34]">All Categories</h2>
              <button
                onClick={() => setShowCategoryModal(false)}
                className="h-7 w-7 flex items-center justify-center rounded text-[#888] hover:bg-[#f5f5f5] hover:text-[#002f34] transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto">
              <CategoryGrid categories={home.categories} />
            </div>
          </div>
        </div>
      )}

      {/* ── Latest Ads ── */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[16px] font-bold text-[#002f34]">Latest Ads</h2>
          <Link className="text-[13px] font-semibold text-[#23b26d] hover:underline" to="/search">
            See more
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {(loading ? Array.from({ length: 8 }) : latest.slice(0, 8)).map((p, i) =>
            loading ? <Skeleton key={i} className="h-60 w-full rounded" /> : <ProductCard key={p.id} product={p} />
          )}
        </div>
      </section>

      {/* ── Mobiles ── */}
      {(loading || mobilesList.length > 0) && (
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[16px] font-bold text-[#002f34]">Mobiles &amp; Accessories</h2>
            <Link className="text-[13px] font-semibold text-[#23b26d] hover:underline" to="/search?cat=cat_mobiles">
              View more
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {(loading ? Array.from({ length: 10 }) : mobilesList).map((p, i) =>
              loading ? <Skeleton key={i} className="h-60 w-full rounded" /> : <ProductCard key={p.id} product={p} />
            )}
          </div>
        </section>
      )}

      {/* ── Clothes ── */}
      {(loading || clothesList.length > 0) && (
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[16px] font-bold text-[#002f34]">Clothes &amp; Shoes</h2>
            <Link className="text-[13px] font-semibold text-[#23b26d] hover:underline" to="/search?cat=cat_clothes">
              View more
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {(loading ? Array.from({ length: 10 }) : clothesList).map((p, i) =>
              loading ? <Skeleton key={i} className="h-60 w-full rounded" /> : <ProductCard key={p.id} product={p} />
            )}
          </div>
        </section>
      )}
    </div>
  );
}
