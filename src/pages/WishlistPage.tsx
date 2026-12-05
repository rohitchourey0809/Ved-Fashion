import React from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';

export const WishlistPage: React.FC = () => {
  const { publishedProducts, wishlist } = useStore();
  const savedProducts = publishedProducts.filter((p) => wishlist.includes(p.id));

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-[#D4AF37]/20 pb-5">
        <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#D4AF37]">
          Your Curated Wardrobe
        </span>
        <h1 className="mt-1 font-serif text-3xl font-bold text-[#FAF8F5]">
          Saved Wishlist ({savedProducts.length})
        </h1>
      </div>

      {savedProducts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D4AF37]/30 bg-[#141416] p-14 text-center">
          <Heart className="mx-auto h-10 w-10 text-[#D4AF37]/50" />
          <h2 className="mt-3 font-serif text-xl text-[#FAF8F5]">Your wishlist is empty</h2>
          <p className="mt-1 text-sm text-[#8C8374]">Tap the heart icon on any couture piece to save it here.</p>
          <Link
            to="/shop"
            className="mt-6 inline-block rounded-full bg-gradient-to-r from-[#D4AF37] to-[#B08729] px-7 py-3 text-xs font-bold uppercase tracking-wider text-[#0B0B0C]"
          >
            Browse Collection
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {savedProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
};
