import React from 'react';
import { Link } from 'react-router-dom';
import { Eye, Heart, ShoppingBag, Video } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types';
import { formatINR } from '../utils/format';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { resolveMediaUrl, toggleWishlist, isWishlisted, addToCart } = useStore();
  const primaryImage = resolveMediaUrl(product.images[0]);
  const wishlisted = isWishlisted(product.id);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    const defaultSize = product.sizes[0] || 'Free Size';
    const defaultColor = product.colors[0] || { name: 'Standard', hex: '#C9A45C' };
    addToCart(product.id, defaultSize, defaultColor, 1);
  };

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#D4AF37]/20 bg-[#141416] shadow-lg transition-all duration-300 hover:-translate-y-1 hover:border-[#D4AF37]/60 hover:shadow-[0_20px_45px_-15px_rgba(212,175,55,0.22)]">
      {/* Image Container */}
      <Link to={`/product/${product.id}`} className="relative aspect-[4/5] w-full overflow-hidden bg-[#0E0E10]">
        {primaryImage ? (
          <img
            src={primaryImage}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs uppercase tracking-widest text-[#8C8374]">
            VED FASHION
          </div>
        )}

        {/* Top Badges */}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {product.discountPercent > 0 && (
            <span className="rounded-full bg-[#D4AF37] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0B0B0C]">
              {product.discountPercent}% OFF
            </span>
          )}
          {product.isNewArrival && (
            <span className="rounded-full bg-[#0B0B0C]/85 border border-[#D4AF37]/50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#F6E299]">
              New Arrival
            </span>
          )}
          {product.isTrending && (
            <span className="rounded-full bg-[#7A1C24]/90 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#FAF8F5]">
              Trending
            </span>
          )}
          {product.isBestseller && (
            <span className="rounded-full bg-[#EAE3D5] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0B0B0C]">
              Bestseller
            </span>
          )}
        </div>

        {/* Video Indicator */}
        {product.videos.length > 0 && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-[#0B0B0C]/80 border border-[#D4AF37]/40 px-2.5 py-1 text-[10px] font-medium text-[#F6E299]">
            <Video className="h-3 w-3" /> Video
          </span>
        )}

        {/* Wishlist Heart */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product.id);
          }}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute right-3 top-3 rounded-full p-2 backdrop-blur-md transition-colors ${
            wishlisted
              ? 'bg-[#D4AF37] text-[#0B0B0C]'
              : 'bg-[#0B0B0C]/70 text-[#FAF8F5] hover:bg-[#D4AF37] hover:text-[#0B0B0C]'
          }`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`} />
        </button>
      </Link>

      {/* Details */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-[#C9A45C]">
            <span>{product.category}</span>
            <span>{product.gender}</span>
          </div>

          <Link to={`/product/${product.id}`}>
            <h3 className="mt-1.5 font-serif text-base font-semibold text-[#FAF8F5] line-clamp-1 group-hover:text-[#D4AF37] transition-colors">
              {product.name}
            </h3>
          </Link>

          {/* Price */}
          <div className="mt-2.5 flex items-baseline gap-2.5">
            <span className="text-lg font-bold text-[#F6E299]">
              {formatINR(product.sellingPrice)}
            </span>
            {product.originalPrice > product.sellingPrice && (
              <span className="text-xs text-[#8C8374] line-through">
                {formatINR(product.originalPrice)}
              </span>
            )}
          </div>

          {/* Sizes & Colors */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
            <div className="flex flex-wrap gap-1">
              {product.sizes.slice(0, 4).map((sz) => (
                <span
                  key={sz}
                  className="rounded border border-white/15 bg-[#0B0B0C] px-1.5 py-0.5 text-[10px] text-[#C8BEA9]"
                >
                  {sz}
                </span>
              ))}
              {product.sizes.length > 4 && (
                <span className="text-[10px] text-[#8C8374]">+{product.sizes.length - 4}</span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {product.colors.slice(0, 4).map((c) => (
                <span
                  key={c.name}
                  title={c.name}
                  className="h-3.5 w-3.5 rounded-full border border-white/30"
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-4 flex gap-2">
          <Link
            to={`/product/${product.id}`}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#D4AF37]/45 bg-[#0B0B0C] px-3 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#F6E299] hover:bg-[#D4AF37] hover:text-[#0B0B0C] transition-colors"
          >
            <Eye className="h-3.5 w-3.5" />
            View Details
          </Link>
          <button
            type="button"
            onClick={handleQuickAdd}
            title="Quick Add to Bag"
            className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B08729] px-3 py-2.5 text-[#0B0B0C] hover:brightness-110 transition-all"
          >
            <ShoppingBag className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
