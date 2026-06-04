import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { Heart, MapPin } from 'lucide-react';
import { formatPricePKR, formatRelativeTime } from '../../utils/format.js';
import { useAppData } from '../../contexts/AppDataContext.jsx';

function cx(...xs) {
  return xs.filter(Boolean).join(' ');
}

export function ProductCard({ product, variant = 'grid' }) {
  const { favorites } = useAppData();
  const fav = favorites.has(product.id);

  if (variant === 'list') {
    return (
      <div 
        className={cx(
          "group bg-white border rounded-md hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] transition-all duration-200 flex overflow-hidden",
          product.isFeatured 
            ? "border-amber-400 bg-amber-50/10 shadow-[0_2px_6px_rgba(245,158,11,0.1)] hover:border-amber-500" 
            : "border-[#e8e8e8] hover:border-[#c8c8c8]"
        )}
      >
        {/* Image */}
        <Link to={`/product/${product.id}`} className="relative block w-44 shrink-0 bg-[#f5f5f5]">
          <img
            src={product.images?.[0]}
            alt={product.title}
            className="w-full h-full object-cover"
            loading="lazy"
          />
          {product.isFeatured && (
            <div className="absolute left-2 top-2 z-10 px-2 py-0.5 bg-gradient-to-r from-amber-500 to-amber-600 text-white font-extrabold text-[9px] uppercase tracking-wider rounded shadow flex items-center gap-0.5 animate-pulse">
              Premium
            </div>
          )}
        </Link>

        {/* Info */}
        <div className="flex-1 p-4 min-w-0 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <Link
                to={`/product/${product.id}`}
                className="text-[14px] font-semibold text-[#002f34] hover:text-[#23b26d] line-clamp-2 leading-snug transition-colors flex-1"
              >
                {product.title}
              </Link>
            </div>
            <div className="mt-1.5 text-[17px] font-bold text-emerald-700 tracking-tight flex items-center gap-2">
              {formatPricePKR(product.price)}
              {product.isFeatured && (
                <span className="text-[9px] font-black uppercase tracking-wider text-amber-600 bg-amber-100/50 border border-amber-200/60 px-1.5 py-0.5 rounded-full shrink-0">
                  Featured
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#f0f0f0]">
            <div className="flex items-center gap-1 text-[12px] text-[#6e6e6e]">
              <MapPin className="h-3.5 w-3.5 text-[#999] shrink-0" />
              <span className="truncate max-w-[160px]">{product.location}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-[#999]">{formatRelativeTime(product.postedAt)}</span>
              {product.condition && (
                <span className="text-[10px] font-semibold px-1.5 py-0.5 bg-[#f5f5f5] border border-[#e8e8e8] rounded text-[#6e6e6e] uppercase tracking-wide">
                  {product.condition}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Heart */}
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); favorites.toggle(product.id); }}
          className="absolute right-3 top-3 h-7 w-7 bg-white border border-[#e8e8e8] rounded flex items-center justify-center hover:border-[#23b26d] transition-colors shadow-sm"
          aria-label={fav ? 'Remove from favorites' : 'Save to favorites'}
          style={{ position: 'relative', alignSelf: 'flex-start', margin: '12px 12px 0 0', flexShrink: 0 }}
        >
          <Heart className={cx('h-3.5 w-3.5', fav ? 'fill-[#23b26d] text-[#23b26d]' : 'text-[#999]')} />
        </button>
      </div>
    );
  }

  // Grid variant
  return (
    <div 
      className={cx(
        "group bg-white border rounded-md hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] transition-all duration-200 overflow-hidden",
        product.isFeatured 
          ? "border-amber-400 bg-amber-50/10 shadow-[0_2px_6px_rgba(245,158,11,0.1)] hover:border-amber-500" 
          : "border-[#e8e8e8] hover:border-[#c8c8c8]"
      )}
    >
      {/* Image container */}
      <div className="relative bg-[#f5f5f5] overflow-hidden">
        <Link to={`/product/${product.id}`} className="block">
          <img
            src={product.images?.[0]}
            alt={product.title}
            className="w-full aspect-[4/3] object-cover group-hover:scale-[1.02] transition-transform duration-300"
            loading="lazy"
          />
        </Link>
        {product.isFeatured && (
          <div className="absolute left-2 top-2 z-10 px-2 py-0.5 bg-gradient-to-r from-amber-500 to-amber-600 text-white font-extrabold text-[9px] uppercase tracking-wider rounded shadow flex items-center gap-0.5">
            Premium
          </div>
        )}

        {/* Heart button */}
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); favorites.toggle(product.id); }}
          className="absolute right-2 top-2 h-7 w-7 bg-white border border-[#e8e8e8] rounded flex items-center justify-center hover:border-[#23b26d] transition-colors shadow-sm z-10"
          aria-label={fav ? 'Remove from favorites' : 'Save to favorites'}
        >
          <Heart className={cx('h-3.5 w-3.5', fav ? 'fill-[#23b26d] text-[#23b26d]' : 'text-[#999]')} />
        </button>
      </div>

      {/* Info */}
      <div className="p-3">
        <Link
          to={`/product/${product.id}`}
          className="text-[13px] font-semibold text-[#002f34] hover:text-[#23b26d] line-clamp-2 leading-snug transition-colors block"
        >
          {product.title}
        </Link>

        <div className="mt-1.5 text-[15px] font-bold text-emerald-700 tracking-tight flex items-center justify-between">
          <span>{formatPricePKR(product.price)}</span>
          {product.isFeatured && (
            <span className="text-[8px] font-black uppercase tracking-wider text-amber-600 bg-amber-100/50 border border-amber-200/60 px-1 py-0.5 rounded shrink-0">
              Featured
            </span>
          )}
        </div>

        <div className="mt-2 flex items-center gap-1 text-[11px] text-[#999]">
          <MapPin className="h-3 w-3 shrink-0" />
          <span className="truncate">{product.location}</span>
        </div>

        <div className="mt-2 flex items-center justify-between">
          <span className="text-[10px] text-[#bbb]">{formatRelativeTime(product.postedAt)}</span>
          {product.condition && (
            <span className="text-[10px] font-semibold px-1.5 py-0.5 bg-[#f5f5f5] border border-[#e8e8e8] rounded text-[#6e6e6e] uppercase tracking-wide">
              {product.condition}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

ProductCard.propTypes = {
  product: PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    price: PropTypes.number.isRequired,
    location: PropTypes.string.isRequired,
    postedAt: PropTypes.string.isRequired,
    condition: PropTypes.string,
    images: PropTypes.arrayOf(PropTypes.string),
    description: PropTypes.string,
  }).isRequired,
  variant: PropTypes.oneOf(['grid', 'list']),
};
