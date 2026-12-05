import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import type { SortOption } from '../types';
import { formatINR } from '../utils/format';

export const ShopPage: React.FC = () => {
  const { publishedProducts } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [gender, setGender] = useState(searchParams.get('gender') || 'All');
  const [size, setSize] = useState(searchParams.get('size') || 'All');
  const [color, setColor] = useState(searchParams.get('color') || 'All');
  const [badge, setBadge] = useState<string>(searchParams.get('badge') || '');
  const [sort, setSort] = useState<SortOption>((searchParams.get('sort') as SortOption) || 'latest');
  const [maxPrice, setMaxPrice] = useState<number>(60000);

  useEffect(() => {
    setSearch(searchParams.get('q') || '');
    setGender(searchParams.get('gender') || 'All');
    setBadge(searchParams.get('badge') || '');
    const s = searchParams.get('sort') as SortOption | null;
    if (s) setSort(s);
  }, [searchParams]);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(publishedProducts.map((p) => p.category)))],
    [publishedProducts]
  );

  const allSizes = useMemo(
    () => ['All', ...Array.from(new Set(publishedProducts.flatMap((p) => p.sizes)))],
    [publishedProducts]
  );

  const allColors = useMemo(
    () => ['All', ...Array.from(new Set(publishedProducts.flatMap((p) => p.colors.map((c) => c.name))))],
    [publishedProducts]
  );

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = publishedProducts.filter((p) => {
      if (q && !p.name.toLowerCase().includes(q) && !p.description.toLowerCase().includes(q) && !p.category.toLowerCase().includes(q)) {
        return false;
      }
      if (category !== 'All' && p.category !== category) return false;
      if (gender !== 'All' && p.gender !== gender) return false;
      if (size !== 'All' && !p.sizes.includes(size)) return false;
      if (color !== 'All' && !p.colors.some((c) => c.name === color)) return false;
      if (p.sellingPrice > maxPrice) return false;
      if (badge === 'new' && !p.isNewArrival) return false;
      if (badge === 'trending' && !p.isTrending) return false;
      if (badge === 'bestseller' && !p.isBestseller) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sort === 'price-asc') return a.sellingPrice - b.sellingPrice;
      if (sort === 'price-desc') return b.sellingPrice - a.sellingPrice;
      if (sort === 'discount') return b.discountPercent - a.discountPercent;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [publishedProducts, search, category, gender, size, color, maxPrice, badge, sort]);

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
    setGender('All');
    setSize('All');
    setColor('All');
    setBadge('');
    setMaxPrice(60000);
    setSort('latest');
    setSearchParams({});
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 border-b border-[#D4AF37]/20 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#D4AF37]">
            VED FASHION Atelier
          </span>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-bold text-[#FAF8F5]">
            Couture Collection
          </h1>
        </div>
        <p className="text-sm text-[#B9B0A0]">
          Showing <span className="font-semibold text-[#F6E299]">{filteredProducts.length}</span> pieces
        </p>
      </div>

      {/* Filters Toolbar */}
      <div className="mb-10 rounded-2xl border border-[#D4AF37]/25 bg-[#141416] p-5 space-y-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C9A45C]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by product name, style, or category..."
              className="w-full rounded-xl border border-white/15 bg-[#0B0B0C] py-2.5 pl-10 pr-4 text-sm text-[#FAF8F5] placeholder-[#8C8374] focus:border-[#D4AF37] focus:outline-none"
            />
          </div>

          {/* Sort */}
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-[#D4AF37]" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              className="rounded-xl border border-white/15 bg-[#0B0B0C] px-3.5 py-2.5 text-sm text-[#FAF8F5] focus:border-[#D4AF37] focus:outline-none"
            >
              <option value="latest">Sort: Latest Arrivals</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="discount">Highest Discount</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-white/15 bg-[#0B0B0C] px-3 py-2 text-xs text-[#FAF8F5] focus:border-[#D4AF37] focus:outline-none"
          >
            {categories.map((c) => (
              <option key={c} value={c}>Category: {c}</option>
            ))}
          </select>

          <select
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            className="rounded-xl border border-white/15 bg-[#0B0B0C] px-3 py-2 text-xs text-[#FAF8F5] focus:border-[#D4AF37] focus:outline-none"
          >
            <option value="All">Collection: Men&apos;s All</option>
            <option value="Men">Men&apos;s Ethnic &amp; Couture</option>
            <option value="Unisex">Unisex</option>
          </select>

          <select
            value={size}
            onChange={(e) => setSize(e.target.value)}
            className="rounded-xl border border-white/15 bg-[#0B0B0C] px-3 py-2 text-xs text-[#FAF8F5] focus:border-[#D4AF37] focus:outline-none"
          >
            {allSizes.map((s) => (
              <option key={s} value={s}>Size: {s}</option>
            ))}
          </select>

          <select
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="rounded-xl border border-white/15 bg-[#0B0B0C] px-3 py-2 text-xs text-[#FAF8F5] focus:border-[#D4AF37] focus:outline-none"
          >
            {allColors.map((c) => (
              <option key={c} value={c}>Color: {c}</option>
            ))}
          </select>

          <div className="flex flex-col justify-center rounded-xl border border-white/15 bg-[#0B0B0C] px-3 py-1.5">
            <div className="flex justify-between text-[11px] text-[#C8BEA9]">
              <span>Max Price</span>
              <span className="font-semibold text-[#F6E299]">{formatINR(maxPrice)}</span>
            </div>
            <input
              type="range"
              min={2000}
              max={60000}
              step={1000}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="mt-1 accent-[#D4AF37]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap gap-2">
            {[
              { id: '', label: 'All' },
              { id: 'new', label: 'New Arrivals' },
              { id: 'trending', label: 'Trending' },
              { id: 'bestseller', label: 'Bestsellers' },
            ].map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setBadge(b.id)}
                className={`rounded-full px-3.5 py-1 text-xs font-medium transition-colors ${
                  badge === b.id
                    ? 'bg-[#D4AF37] text-[#0B0B0C] font-bold'
                    : 'border border-white/15 bg-[#0B0B0C] text-[#C8BEA9] hover:border-[#D4AF37]/50'
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 text-xs text-[#C9A45C] hover:text-[#F6E299]"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Filters
          </button>
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D4AF37]/30 bg-[#141416] p-12 text-center">
          <p className="font-serif text-xl text-[#FAF8F5]">No couture pieces match your filters</p>
          <p className="mt-2 text-sm text-[#8C8374]">Try adjusting your price range, size, or search keywords.</p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 rounded-full bg-[#D4AF37] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-[#0B0B0C]"
          >
            Show All Products
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filteredProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
};
