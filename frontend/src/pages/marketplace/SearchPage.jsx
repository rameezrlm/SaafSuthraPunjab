import React, { useEffect, useMemo, useState, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Filter, LayoutGrid, List, SlidersHorizontal, ChevronDown, Check } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useAppData } from '../../contexts/AppDataContext.jsx';
import { Drawer } from '../../components/ui/Drawer.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { ProductCard } from '../../components/marketplace/ProductCard.jsx';

function useQueryParams() {
  const { search } = useLocation();
  return useMemo(() => new URLSearchParams(search), [search]);
}

function cx(...xs) { return xs.filter(Boolean).join(' '); }

function CategoryDropdown({ value, onChange, options, placeholder = 'Select category' }) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);
  const selected = options.find(o => o.id === value);

  useEffect(() => {
    function onOut(e) { if (ref.current && !ref.current.contains(e.target)) setIsOpen(false); }
    document.addEventListener('mousedown', onOut);
    return () => document.removeEventListener('mousedown', onOut);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cx(
          'w-full h-9 border bg-white px-3 text-[13px] font-medium flex items-center justify-between rounded transition-colors',
          isOpen ? 'border-[#23b26d]' : 'border-[#e8e8e8] hover:border-[#c8c8c8]'
        )}
      >
        <span className={selected ? 'text-[#002f34]' : 'text-[#999]'}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown className={cx('h-3.5 w-3.5 text-[#888] transition-transform duration-150', isOpen && 'rotate-180')} />
      </button>

      {isOpen && (
        <div className="absolute left-0 right-0 z-50 mt-1 bg-white border border-[#e8e8e8] rounded shadow-[0_4px_16px_rgba(0,0,0,0.12)] max-h-52 overflow-y-auto py-1 animate-slideUp">
          <button
            type="button"
            onClick={() => { onChange(''); setIsOpen(false); }}
            className={cx(
              'w-full px-3 py-2 text-left text-[13px] flex items-center justify-between transition-colors',
              value === '' ? 'bg-[#f0fdf7] text-[#23b26d] font-semibold' : 'text-[#444] hover:bg-[#f5f5f5]'
            )}
          >
            <span>{placeholder}</span>
            {value === '' && <Check className="h-3.5 w-3.5 text-[#23b26d]" />}
          </button>
          {options.map(opt => (
            <button
              key={opt.id}
              type="button"
              onClick={() => { onChange(opt.id); setIsOpen(false); }}
              className={cx(
                'w-full px-3 py-2 text-left text-[13px] flex items-center justify-between transition-colors border-t border-[#f5f5f5]',
                opt.id === value ? 'bg-[#f0fdf7] text-[#23b26d] font-semibold' : 'text-[#444] hover:bg-[#f5f5f5]'
              )}
            >
              <span>{opt.label}</span>
              {opt.id === value && <Check className="h-3.5 w-3.5 text-[#23b26d]" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function SearchPage() {
  const { user }    = useAuth();
  const { catalog } = useAppData();
  const params      = useQueryParams();
  const navigate    = useNavigate();

  const [loading, setLoading]         = useState(true);
  const [items, setItems]             = useState([]);
  const [view, setView]               = useState('grid');
  const [openFilters, setOpenFilters] = useState(false);

  const [filters, setFilters] = useState(() => ({
    q:          params.get('q')    || '',
    categoryId: params.get('cat') || '',
    location:   params.get('loc') || '',
    minPrice:   params.get('min') || '',
    maxPrice:   params.get('max') || '',
    sort:       params.get('sort')|| 'newest',
  }));

  useEffect(() => {
    setFilters(f => ({
      ...f,
      q:          params.get('q')    || '',
      categoryId: params.get('cat') || '',
      location:   params.get('loc') || '',
      minPrice:   params.get('min') || '',
      maxPrice:   params.get('max') || '',
      sort:       params.get('sort')|| 'newest',
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.get('q'), params.get('cat'), params.get('loc'), params.get('min'), params.get('max'), params.get('sort')]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    catalog.search(params.get('q') || '', {
      categoryId: params.get('cat') || undefined,
      location:   params.get('loc') || undefined,
      minPrice:   params.get('min') ? Number(params.get('min')) : undefined,
      maxPrice:   params.get('max') ? Number(params.get('max')) : undefined,
      sort:       params.get('sort')|| 'newest',
    }).then(res => {
      if (!alive) return;
      setItems(user?.id ? res.filter(p => p.seller?.id !== user.id) : res);
    }).finally(() => alive && setLoading(false));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.get('q'), params.get('cat'), params.get('loc'), params.get('min'), params.get('max'), params.get('sort'), catalog, user?.id]);

  const categories = catalog.getCategories();
  const locationOptions = [
    { id: 'Lahore',      label: 'Lahore'      },
    { id: 'Karachi',     label: 'Karachi'     },
    { id: 'Islamabad',   label: 'Islamabad'   },
    { id: 'Rawalpindi',  label: 'Rawalpindi'  },
    { id: 'Faisalabad',  label: 'Faisalabad'  },
    { id: 'Multan',      label: 'Multan'      },
    { id: 'Peshawar',    label: 'Peshawar'    },
    { id: 'Quetta',      label: 'Quetta'      },
  ];

  function applyToUrl(next) {
    const q = new URLSearchParams();
    if (next.q)          q.set('q',   next.q);
    if (next.categoryId) q.set('cat', next.categoryId);
    if (next.location)   q.set('loc', next.location);
    if (next.minPrice)   q.set('min', next.minPrice);
    if (next.maxPrice)   q.set('max', next.maxPrice);
    if (next.sort && next.sort !== 'newest') q.set('sort', next.sort);
    navigate(`/search?${q.toString()}`);
  }

  /* ── Filter Sidebar ── */
  const sidebar = (
    <div className="bg-white border border-[#e8e8e8] rounded-md overflow-hidden">
      <div className="px-4 py-3 border-b border-[#f0f0f0] flex items-center gap-2">
        <SlidersHorizontal className="h-4 w-4 text-[#23b26d]" />
        <span className="text-[13px] font-bold text-[#002f34]">Filters</span>
      </div>

      <div className="p-4 space-y-4">
        {/* Category */}
        <div>
          <label className="block text-[11px] font-bold text-[#888] uppercase tracking-wider mb-1.5">
            Category
          </label>
          <CategoryDropdown
            value={filters.categoryId}
            onChange={(val) => setFilters(f => ({ ...f, categoryId: val }))}
            options={categories}
            placeholder="All categories"
          />
        </div>

        {/* Price range */}
        <div>
          <label className="block text-[11px] font-bold text-[#888] uppercase tracking-wider mb-1.5">
            Price (PKR)
          </label>
          <div className="grid grid-cols-2 gap-2">
            <input
              value={filters.minPrice}
              onChange={(e) => setFilters(f => ({ ...f, minPrice: e.target.value }))}
              inputMode="numeric"
              placeholder="Min"
              className="h-9 border border-[#e8e8e8] rounded px-3 text-[13px] text-[#002f34] placeholder:text-[#bbb] focus:outline-none focus:border-[#23b26d] transition-colors bg-white"
            />
            <input
              value={filters.maxPrice}
              onChange={(e) => setFilters(f => ({ ...f, maxPrice: e.target.value }))}
              inputMode="numeric"
              placeholder="Max"
              className="h-9 border border-[#e8e8e8] rounded px-3 text-[13px] text-[#002f34] placeholder:text-[#bbb] focus:outline-none focus:border-[#23b26d] transition-colors bg-white"
            />
          </div>
        </div>

        {/* Location */}
        <div>
          <label className="block text-[11px] font-bold text-[#888] uppercase tracking-wider mb-1.5">
            Location
          </label>
          <CategoryDropdown
            value={filters.location}
            onChange={(val) => setFilters(f => ({ ...f, location: val }))}
            options={locationOptions}
            placeholder="All Pakistan"
          />
        </div>

        {/* Apply */}
        <button
          type="button"
          onClick={() => applyToUrl(filters)}
          className="w-full h-9 bg-[#23b26d] hover:bg-[#1a9058] text-white text-[13px] font-semibold rounded transition-colors"
        >
          Apply Filters
        </button>

        {/* Clear */}
        {(filters.categoryId || filters.location || filters.minPrice || filters.maxPrice) && (
          <button
            type="button"
            onClick={() => { setFilters({ q: filters.q, categoryId: '', location: '', minPrice: '', maxPrice: '', sort: 'newest' }); navigate(`/search${filters.q ? `?q=${filters.q}` : ''}`); }}
            className="w-full h-9 border border-[#e8e8e8] text-[#6e6e6e] text-[13px] font-medium rounded hover:bg-[#f5f5f5] transition-colors"
          >
            Clear filters
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="grid lg:grid-cols-12 gap-5">

      {/* Sidebar */}
      <div className="hidden lg:block lg:col-span-3">
        {sidebar}
      </div>

      {/* Results */}
      <div className="lg:col-span-9 space-y-4">

        {/* Toolbar */}
        <div className="bg-white border border-[#e8e8e8] rounded-md px-4 py-3 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setOpenFilters(true)}
              className="lg:hidden inline-flex items-center gap-2 h-8 px-3 rounded border border-[#e8e8e8] bg-white text-[13px] font-medium text-[#444] hover:bg-[#f5f5f5] transition-colors"
            >
              <Filter className="h-3.5 w-3.5" /> Filters
            </button>
            <span className="text-[13px] text-[#6e6e6e]">
              {loading ? 'Loading…' : `${items.length} result${items.length !== 1 ? 's' : ''}`}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={params.get('sort') || 'newest'}
              onChange={(e) => applyToUrl({ ...filters, sort: e.target.value })}
              className="h-8 border border-[#e8e8e8] rounded px-2 text-[13px] text-[#444] bg-white focus:outline-none focus:border-[#23b26d] transition-colors"
              aria-label="Sort"
            >
              <option value="newest">Newest</option>
              <option value="price_asc">Price: Low → High</option>
              <option value="price_desc">Price: High → Low</option>
            </select>

            <div className="flex border border-[#e8e8e8] rounded overflow-hidden">
              <button
                type="button"
                onClick={() => setView('grid')}
                className={cx('h-8 w-8 flex items-center justify-center transition-colors', view === 'grid' ? 'bg-[#23b26d] text-white' : 'bg-white text-[#888] hover:bg-[#f5f5f5]')}
                aria-label="Grid view"
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setView('list')}
                className={cx('h-8 w-8 flex items-center justify-center border-l border-[#e8e8e8] transition-colors', view === 'list' ? 'bg-[#23b26d] text-white' : 'bg-white text-[#888] hover:bg-[#f5f5f5]')}
                aria-label="List view"
              >
                <List className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Product Grid/List */}
        <div className={cx(view === 'grid' ? 'grid sm:grid-cols-2 lg:grid-cols-3 gap-3' : 'space-y-3')}>
          {loading ? (
            Array.from({ length: 9 }).map((_, i) => (
              <Skeleton key={i} className={view === 'grid' ? 'h-64 w-full rounded' : 'h-36 w-full rounded'} />
            ))
          ) : items.length === 0 ? (
            <div className="col-span-full flex flex-col items-center justify-center py-20 text-center">
              <div className="h-16 w-16 border border-[#e8e8e8] rounded-lg flex items-center justify-center mb-4 bg-white">
                <Filter className="h-7 w-7 text-[#ccc]" />
              </div>
              <h2 className="text-[16px] font-bold text-[#002f34] mb-1">No results found</h2>
              <p className="text-[13px] text-[#999] max-w-xs">
                Try different keywords, remove filters, or browse all categories.
              </p>
              <button
                onClick={() => { setFilters({ q: '', categoryId: '', location: '', minPrice: '', maxPrice: '', sort: 'newest' }); navigate('/search'); }}
                className="mt-5 h-9 px-5 rounded border border-[#23b26d] text-[#23b26d] text-[13px] font-semibold hover:bg-[#f0fdf7] transition-colors"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            items.map(p => <ProductCard key={p.id} product={p} variant={view === 'grid' ? 'grid' : 'list'} />)
          )}
        </div>
      </div>

      <Drawer open={openFilters} title="Filters" onClose={() => setOpenFilters(false)} side="left">
        {sidebar}
      </Drawer>
    </div>
  );
}
