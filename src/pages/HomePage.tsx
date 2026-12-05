import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Play, Sparkles, Tag, Video } from 'lucide-react';
import { Hero3DCrest } from '../components/Hero3DCrest';
import { ProductCard } from '../components/ProductCard';
import { VideoPlayerModal } from '../components/VideoPlayerModal';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types';

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  linkTo?: string;
  linkLabel?: string;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({ eyebrow, title, linkTo, linkLabel = 'View All' }) => (
  <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
    <div>
      <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#D4AF37]">
        {eyebrow}
      </span>
      <h2 className="mt-1.5 font-serif text-2xl sm:text-3xl font-bold text-[#FAF8F5] tracking-wide">
        {title}
      </h2>
    </div>
    {linkTo && (
      <Link
        to={linkTo}
        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#D4AF37] hover:text-[#F6E299] transition-colors"
      >
        {linkLabel} <ArrowRight className="h-4 w-4" />
      </Link>
    )}
  </div>
);

export const HomePage: React.FC = () => {
  const { publishedProducts, settings, resolveMediaUrl } = useStore();
  const [activeVideo, setActiveVideo] = useState<{ url: string; title: string } | null>(null);

  const newArrivals = publishedProducts.filter((p) => p.isNewArrival).slice(0, 4);
  const trending = publishedProducts.filter((p) => p.isTrending).slice(0, 4);
  const bestsellers = publishedProducts.filter((p) => p.isBestseller).slice(0, 4);
  const mens = publishedProducts.filter((p) => p.gender === 'Men' || p.gender === 'Unisex').slice(0, 4);
  const featured = publishedProducts.filter((p) => p.isFeatured).slice(0, 4);

  const videoEntries: Array<{ product: Product; videoUrl: string; videoName: string; posterUrl: string }> = [];
  for (const product of publishedProducts) {
    for (const vid of product.videos) {
      const url = resolveMediaUrl(vid);
      if (url) {
        videoEntries.push({
          product,
          videoUrl: url,
          videoName: vid.name,
          posterUrl: resolveMediaUrl(product.images[0]),
        });
      }
    }
  }

  return (
    <div className="bg-[#0B0B0C]">
      {/* Hero Banner */}
      <section className="relative overflow-hidden border-b border-[#D4AF37]/25 bg-gradient-to-br from-[#191510] via-[#0B0B0C] to-[#12110E]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_30%,rgba(212,175,55,0.14),transparent_55%)]" />
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#1B1710] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#F6E299]">
              <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
              Heritage Indian Couture • Est. 2026
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.12] text-[#FAF8F5]">
              Timeless Royalty,{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#F6E299] via-[#D4AF37] to-[#B08729]">
                Woven in Gold
              </span>
            </h1>

            <p className="max-w-xl text-base sm:text-lg leading-relaxed text-[#C8BEA9]">
              Welcome to <strong className="text-[#F6E299]">VED FASHION</strong> — your neighborhood men&apos;s fashion shop for stylish slim-fit jeans, crisp casual &amp; formal shirts, and comfortable everyday t-shirts.
            </p>

            <div className="flex flex-wrap gap-3.5 pt-2">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#B08729] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.2em] text-[#0B0B0C] shadow-[0_10px_30px_rgba(212,175,55,0.28)] hover:brightness-110 transition-all"
              >
                Men Shop Now <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/shop?badge=new"
                className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/50 bg-white/5 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#F6E299] hover:bg-[#D4AF37]/15 transition-all"
              >
                New Arrivals
              </Link>
            </div>
          </div>

          {/* Right Interactive 3D Ivory White & Gold Crest Showcase */}
          <div className="lg:col-span-5 flex justify-center">
            <Hero3DCrest />
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeader eyebrow="Fresh From The Atelier" title="New Arrivals" linkTo="/shop?badge=new" />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {newArrivals.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Special Offers Banner */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-[#D4AF37]/40 bg-gradient-to-r from-[#211A10] via-[#151310] to-[#241B0F] p-8 sm:p-12">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#F6E299]">
                <Tag className="h-3.5 w-3.5" /> Special Boutique Offer
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#FAF8F5]">
                {settings.offerBannerText}
              </h2>
              <p className="text-sm text-[#C8BEA9]">
                Fresh styles at everyday shop prices across Men&apos;s Denim Jeans, Cotton Shirts &amp; T-Shirts.
              </p>
            </div>
            <Link
              to="/shop?sort=discount"
              className="shrink-0 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#B08729] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.2em] text-[#0B0B0C] hover:brightness-110"
            >
              Shop Discounted Couture
            </Link>
          </div>
        </div>
      </section>

      {/* Trending Collection */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeader eyebrow="Most Coveted Styles" title="Trending Collection" linkTo="/shop?badge=trending" />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {trending.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Men's Royal Collection */}
      <section className="border-y border-white/10 bg-[#111113] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader eyebrow="Groom & Royal Tailoring" title="Men's Collection" linkTo="/shop" linkLabel="Men Shop Now" />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {mens.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeader eyebrow="Client Favorites" title="Best Sellers" linkTo="/shop?badge=bestseller" />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {bestsellers.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Latest Fashion Videos */}
      <section className="border-y border-[#D4AF37]/20 bg-[#101012] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Runway & Lookbook Reels"
            title="Latest Fashion Videos"
            linkTo="/admin"
            linkLabel="Upload Video in Admin"
          />

          {videoEntries.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {videoEntries.map((entry, idx) => (
                <div
                  key={`${entry.product.id}-${idx}`}
                  className="group overflow-hidden rounded-2xl border border-[#D4AF37]/25 bg-[#161618]"
                >
                  <div className="relative aspect-video bg-black">
                    <video
                      src={entry.videoUrl}
                      poster={entry.posterUrl}
                      controls
                      preload="metadata"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex items-center justify-between p-4">
                    <div>
                      <p className="font-serif text-sm font-semibold text-[#FAF8F5]">{entry.product.name}</p>
                      <p className="text-xs text-[#C9A45C]">{entry.videoName}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveVideo({ url: entry.videoUrl, title: entry.product.name })}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#D4AF37] px-3.5 py-1.5 text-[11px] font-bold uppercase text-[#0B0B0C]"
                    >
                      <Play className="h-3 w-3 fill-current" /> Theater
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#D4AF37]/35 bg-[#151412] p-8 text-center">
              <Video className="mx-auto h-10 w-10 text-[#D4AF37]/70" />
              <h3 className="mt-3 font-serif text-lg font-semibold text-[#FAF8F5]">
                Boutique Video Showcase Ready
              </h3>
              <p className="mx-auto mt-1.5 max-w-lg text-sm text-[#B9B0A0]">
                Upload MP4 product lookbook videos from the Admin Dashboard — they are saved directly in browser IndexedDB and appear here immediately for customers to play.
              </p>
              <Link
                to="/admin/login"
                className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/50 px-5 py-2 text-xs font-semibold uppercase tracking-wider text-[#F6E299] hover:bg-[#D4AF37] hover:text-[#0B0B0C] transition-colors"
              >
                Go to Admin Video Upload
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeader eyebrow="Curated By Our Stylists" title="Featured Products" linkTo="/shop" />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      <VideoPlayerModal
        videoUrl={activeVideo?.url || null}
        title={activeVideo?.title || ''}
        onClose={() => setActiveVideo(null)}
      />
    </div>
  );
};
