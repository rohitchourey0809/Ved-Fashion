import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Heart, Menu, Search, ShieldCheck, ShoppingBag, X } from 'lucide-react';
import { useStore, type BrandTheme } from '../context/StoreContext';
import { AntiqueLogo } from './AntiqueLogo';

const THEME_DOTS: Array<{ id: BrandTheme; label: string; color: string }> = [
  { id: 'portfolio', label: 'Portfolio Midnight Slate & Cyan', color: '#06B6D4' },
  { id: 'black', label: 'Soft Charcoal Velvet', color: '#242220' },
];

export const Navbar: React.FC = () => {
  const { cart, wishlist, setIsCartOpen, settings, isAdmin, theme, setTheme } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
    setSearchOpen(false);
    setMobileOpen(false);
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-xs uppercase tracking-[0.2em] transition-colors ${
      isActive ? 'text-[#D4AF37] font-semibold' : 'text-[#EAE3D5] hover:text-[#D4AF37]'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-[#0B0B0C]/95 backdrop-blur-md border-b border-[#D4AF37]/25">
      {/* Top Offer Strip */}
      <div className="bg-gradient-to-r from-[#1A1610] via-[#2A2113] to-[#1A1610] border-b border-[#D4AF37]/20 px-4 py-1.5 text-center text-[11px] tracking-[0.18em] text-[#F6E299] uppercase">
        <span>{settings.offerBannerText}</span>
        {settings.offerCode && (
          <span className="ml-2 inline-block rounded border border-[#D4AF37]/50 bg-[#0B0B0C]/60 px-2 py-0.5 text-[10px] font-semibold text-[#D4AF37]">
            CODE: {settings.offerCode}
          </span>
        )}
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="focus:outline-none" onClick={() => setMobileOpen(false)}>
          <AntiqueLogo variant="full" />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-7">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/shop" className={navLinkClass}>
            Men&apos;s Collection
          </NavLink>
          <NavLink to="/shop?badge=new" className="text-xs uppercase tracking-[0.2em] text-[#EAE3D5] hover:text-[#D4AF37] transition-colors">
            New Arrivals
          </NavLink>
          <NavLink to="/shop?badge=trending" className="text-xs uppercase tracking-[0.2em] text-[#EAE3D5] hover:text-[#D4AF37] transition-colors">
            Trending
          </NavLink>
          <NavLink to={isAdmin ? '/admin' : '/admin/login'} className={navLinkClass}>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#D4AF37]" />
              Admin
            </span>
          </NavLink>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* 3-Color Theme Switcher */}
          <div
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/35 bg-[#141416] px-2.5 py-1.5"
            title="Switch Boutique Theme (Black / White / Beige)"
          >
            {THEME_DOTS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTheme(t.id)}
                aria-label={t.label}
                title={t.label}
                className={`h-4 w-4 rounded-full border transition-transform ${
                  theme === t.id
                    ? 'scale-115 border-[#D4AF37] ring-2 ring-[#D4AF37]/50'
                    : 'border-white/30 opacity-75 hover:opacity-100'
                }`}
                style={{ backgroundColor: t.color }}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Search products"
            className="rounded-full p-2 text-[#EAE3D5] hover:bg-white/5 hover:text-[#D4AF37] transition-colors"
          >
            <Search className="h-5 w-5" />
          </button>

          <Link
            to="/wishlist"
            aria-label="Wishlist"
            className="relative rounded-full p-2 text-[#EAE3D5] hover:bg-white/5 hover:text-[#D4AF37] transition-colors"
          >
            <Heart className="h-5 w-5" />
            {wishlist.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D4AF37] px-1 text-[10px] font-bold text-[#0B0B0C]">
                {wishlist.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label="Shopping Bag"
            className="relative rounded-full p-2 text-[#EAE3D5] hover:bg-white/5 hover:text-[#D4AF37] transition-colors"
          >
            <ShoppingBag className="h-5 w-5" />
            {totalCartItems > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D4AF37] px-1 text-[10px] font-bold text-[#0B0B0C]">
                {totalCartItems}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle Menu"
            className="rounded-full p-2 text-[#EAE3D5] hover:bg-white/5 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#D4AF37]/20 bg-[#121214] px-4 py-3">
          <form onSubmit={handleSearchSubmit} className="mx-auto flex max-w-2xl gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Sarees, Sherwani, Lehenga, Bandhgala..."
              className="flex-1 rounded-lg border border-[#D4AF37]/30 bg-[#0B0B0C] px-4 py-2 text-sm text-[#FAF8F5] placeholder-[#8C8374] focus:border-[#D4AF37] focus:outline-none"
              autoFocus
            />
            <button
              type="submit"
              className="rounded-lg bg-gradient-to-r from-[#D4AF37] to-[#B08729] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#0B0B0C] hover:brightness-110"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation */}
      {mobileOpen && (
        <nav className="border-t border-[#D4AF37]/20 bg-[#0E0E10] px-6 py-4 lg:hidden">
          <div className="flex flex-col gap-3.5">
            <Link to="/" onClick={() => setMobileOpen(false)} className="text-sm uppercase tracking-[0.18em] text-[#EAE3D5] hover:text-[#D4AF37]">
              Home
            </Link>
            <Link to="/shop" onClick={() => setMobileOpen(false)} className="text-sm uppercase tracking-[0.18em] text-[#EAE3D5] hover:text-[#D4AF37]">
              Men&apos;s Collection
            </Link>
            <Link to="/shop?badge=new" onClick={() => setMobileOpen(false)} className="text-sm uppercase tracking-[0.18em] text-[#EAE3D5] hover:text-[#D4AF37]">
              New Arrivals
            </Link>
            <Link to="/shop?badge=trending" onClick={() => setMobileOpen(false)} className="text-sm uppercase tracking-[0.18em] text-[#EAE3D5] hover:text-[#D4AF37]">
              Trending Wear
            </Link>
            <Link to="/wishlist" onClick={() => setMobileOpen(false)} className="text-sm uppercase tracking-[0.18em] text-[#EAE3D5] hover:text-[#D4AF37]">
              Wishlist ({wishlist.length})
            </Link>
            <Link to={isAdmin ? '/admin' : '/admin/login'} onClick={() => setMobileOpen(false)} className="text-sm uppercase tracking-[0.18em] text-[#D4AF37] font-semibold">
              Admin Dashboard
            </Link>
            <div className="flex items-center gap-2 pt-2 border-t border-white/10">
              <span className="text-[11px] uppercase tracking-wider text-[#C8BEA9]">Theme:</span>
              {THEME_DOTS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTheme(t.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] ${
                    theme === t.id ? 'border-[#D4AF37] font-bold text-[#D4AF37]' : 'border-white/20 text-[#C8BEA9]'
                  }`}
                >
                  <span className="h-2.5 w-2.5 rounded-full border border-white/30" style={{ backgroundColor: t.color }} />
                  {t.id}
                </button>
              ))}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
};
