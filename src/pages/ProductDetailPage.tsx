import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Heart, MessageCircle, Minus, Plus, Shield, ShoppingBag, Video } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import type { ProductColor } from '../types';
import { buildSingleProductWhatsAppUrl, formatINR } from '../utils/format';

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const {
    publishedProducts,
    resolveMediaUrl,
    addToCart,
    toggleWishlist,
    isWishlisted,
    settings,
  } = useStore();

  const product = publishedProducts.find((p) => p.id === id);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<ProductColor | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    setActiveImageIdx(0);
    setQuantity(1);
    setErrorMsg('');
    if (product) {
      setSelectedSize(product.sizes[0] || 'Free Size');
      setSelectedColor(product.colors[0] || { name: 'Standard', hex: '#C9A45C' });
    }
  }, [product]);

  if (!product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-24 text-center">
        <h1 className="font-serif text-3xl text-[#FAF8F5]">Product Not Found</h1>
        <p className="mt-2 text-sm text-[#B9B0A0]">This piece may have been unpublished or removed.</p>
        <Link
          to="/shop"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#D4AF37] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#0B0B0C]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Collection
        </Link>
      </div>
    );
  }

  const activeImageUrl = resolveMediaUrl(product.images[activeImageIdx] || product.images[0]);
  const wishlisted = isWishlisted(product.id);
  const related = publishedProducts
    .filter((p) => p.id !== product.id && (p.category === product.category || p.gender === product.gender))
    .slice(0, 4);

  const handleAddToCart = () => {
    if (!selectedSize || !selectedColor) {
      setErrorMsg('Please select both a size and a color.');
      return;
    }
    setErrorMsg('');
    addToCart(product.id, selectedSize, selectedColor, quantity);
  };

  const whatsappUrl =
    selectedSize && selectedColor
      ? buildSingleProductWhatsAppUrl(settings.whatsappNumber, product, selectedSize, selectedColor, quantity)
      : '#';

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/shop"
        className="mb-6 inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#C9A45C] hover:text-[#F6E299]"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Collection
      </Link>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Media Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="aspect-[4/5] overflow-hidden rounded-2xl border border-[#D4AF37]/30 bg-[#141416]">
            {activeImageUrl ? (
              <img src={activeImageUrl} alt={product.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-[#8C8374]">No Image</div>
            )}
          </div>

          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {product.images.map((img, idx) => {
                const thumb = resolveMediaUrl(img);
                return (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`h-20 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                      idx === activeImageIdx ? 'border-[#D4AF37]' : 'border-white/10 opacity-70 hover:opacity-100'
                    }`}
                  >
                    {thumb && <img src={thumb} alt={`${product.name} ${idx + 1}`} className="h-full w-full object-cover" />}
                  </button>
                );
              })}
            </div>
          )}

          {/* Product Video Gallery */}
          {product.videos.length > 0 && (
            <div className="rounded-2xl border border-[#D4AF37]/25 bg-[#141416] p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
                <Video className="h-4 w-4" /> Product Video Gallery ({product.videos.length})
              </div>
              <div className="grid grid-cols-1 gap-4">
                {product.videos.map((vid) => {
                  const vidUrl = resolveMediaUrl(vid);
                  return vidUrl ? (
                    <div key={vid.id} className="overflow-hidden rounded-xl bg-black border border-white/10">
                      <video src={vidUrl} controls playsInline preload="metadata" className="w-full max-h-80 object-contain" />
                      <div className="px-3 py-1.5 text-[11px] text-[#B9B0A0]">{vid.name}</div>
                    </div>
                  ) : null;
                })}
              </div>
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="lg:col-span-6 space-y-6">
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full border border-[#D4AF37]/40 bg-[#1B1710] px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-[#F6E299]">
              {product.category} • {product.gender}
            </span>
            {product.isNewArrival && (
              <span className="rounded-full bg-[#D4AF37] px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#0B0B0C]">
                New Arrival
              </span>
            )}
            {product.isTrending && (
              <span className="rounded-full bg-[#7A1C24] px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white">
                Trending
              </span>
            )}
            {product.isBestseller && (
              <span className="rounded-full bg-[#EAE3D5] px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#0B0B0C]">
                Bestseller
              </span>
            )}
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#FAF8F5]">{product.name}</h1>

          <div className="flex flex-wrap items-baseline gap-3 border-y border-white/10 py-4">
            <span className="text-3xl font-bold text-[#F6E299]">{formatINR(product.sellingPrice)}</span>
            {product.originalPrice > product.sellingPrice && (
              <>
                <span className="text-base text-[#8C8374] line-through">{formatINR(product.originalPrice)}</span>
                <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-xs font-bold text-emerald-400">
                  {product.discountPercent}% OFF (Save {formatINR(product.originalPrice - product.sellingPrice)})
                </span>
              </>
            )}
          </div>

          <p className="text-sm sm:text-base leading-relaxed text-[#C8BEA9]">{product.description}</p>

          {/* Color Selector */}
          <div>
            <div className="mb-2 flex items-center justify-between text-xs uppercase tracking-wider text-[#C8BEA9]">
              <span>Select Color</span>
              <span className="font-semibold text-[#F6E299]">{selectedColor?.name}</span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {product.colors.map((c) => {
                const active = selectedColor?.name === c.name;
                return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColor(c)}
                    className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs transition-all ${
                      active
                        ? 'border-[#D4AF37] bg-[#1E1A12] text-[#F6E299] font-semibold'
                        : 'border-white/15 bg-[#141416] text-[#C8BEA9] hover:border-white/40'
                    }`}
                  >
                    <span className="h-3.5 w-3.5 rounded-full border border-white/30" style={{ backgroundColor: c.hex }} />
                    {c.name}
                    {active && <Check className="h-3 w-3 text-[#D4AF37]" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size Selector */}
          <div>
            <div className="mb-2 flex items-center justify-between text-xs uppercase tracking-wider text-[#C8BEA9]">
              <span>Select Size</span>
              <span className="font-semibold text-[#F6E299]">{selectedSize}</span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {product.sizes.map((sz) => {
                const active = selectedSize === sz;
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`min-w-12 rounded-xl border px-4 py-2 text-xs font-semibold transition-all ${
                      active
                        ? 'border-[#D4AF37] bg-[#D4AF37] text-[#0B0B0C]'
                        : 'border-white/15 bg-[#141416] text-[#EAE3D5] hover:border-[#D4AF37]/60'
                    }`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity */}
          <div className="flex items-center gap-4">
            <span className="text-xs uppercase tracking-wider text-[#C8BEA9]">Quantity</span>
            <div className="inline-flex items-center rounded-xl border border-white/15 bg-[#141416]">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-2.5 text-[#C8BEA9] hover:text-[#D4AF37]"
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="px-4 text-sm font-bold text-[#FAF8F5]">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="p-2.5 text-[#C8BEA9] hover:text-[#D4AF37]"
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {errorMsg && (
            <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">{errorMsg}</p>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleAddToCart}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B08729] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-[#0B0B0C] hover:brightness-110 transition-all"
            >
              <ShoppingBag className="h-4 w-4" /> Add to Bag
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#25D366] to-[#128C7E] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-white hover:brightness-110 transition-all"
            >
              <MessageCircle className="h-4 w-4" /> Order on WhatsApp
            </a>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              className={`inline-flex items-center justify-center rounded-xl border px-4 py-3.5 transition-colors ${
                wishlisted
                  ? 'border-[#D4AF37] bg-[#D4AF37] text-[#0B0B0C]'
                  : 'border-white/20 bg-[#141416] text-[#FAF8F5] hover:border-[#D4AF37]'
              }`}
              aria-label="Toggle Wishlist"
            >
              <Heart className={`h-5 w-5 ${wishlisted ? 'fill-current' : ''}`} />
            </button>
          </div>

          {/* Fabric & Care */}
          {(product.fabric || product.care) && (
            <div className="rounded-2xl border border-white/10 bg-[#141416] p-4 space-y-2 text-xs text-[#C8BEA9]">
              {product.fabric && (
                <p>
                  <strong className="text-[#D4AF37]">Fabric &amp; Craft:</strong> {product.fabric}
                </p>
              )}
              {product.care && (
                <p>
                  <strong className="text-[#D4AF37]">Care Instructions:</strong> {product.care}
                </p>
              )}
              <p className="inline-flex items-center gap-1.5 pt-1 text-[11px] text-[#8C8374]">
                <Shield className="h-3.5 w-3.5 text-[#D4AF37]" /> Authentic VED FASHION Boutique Guarantee
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-20 border-t border-[#D4AF37]/20 pt-12">
          <h2 className="mb-8 font-serif text-2xl font-bold text-[#FAF8F5]">You May Also Adore</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
