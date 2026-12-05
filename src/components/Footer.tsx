import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AntiqueLogo } from './AntiqueLogo';

export const Footer: React.FC = () => {
  const { settings } = useStore();
  const cleanWa = settings.whatsappNumber.replace(/\D/g, '');

  return (
    <footer className="bg-[#0B0B0C] text-[#EAE3D5] border-t border-[#D4AF37]/30">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <AntiqueLogo variant="full" />
            <p className="text-sm leading-relaxed text-[#B9B0A0]">
              {settings.tagline}. Quality men&apos;s jeans, casual &amp; formal shirts, and everyday t-shirts at great shop prices.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-[#D4AF37]/35 px-3.5 py-1.5 text-xs uppercase tracking-wider text-[#D4AF37] hover:border-[#D4AF37] hover:bg-[#D4AF37]/15 transition-all"
              >
                Instagram
              </a>
              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-[#D4AF37]/35 px-3.5 py-1.5 text-xs uppercase tracking-wider text-[#D4AF37] hover:border-[#D4AF37] hover:bg-[#D4AF37]/15 transition-all"
              >
                Facebook
              </a>
              <a
                href={settings.youtubeUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-[#D4AF37]/35 px-3.5 py-1.5 text-xs uppercase tracking-wider text-[#D4AF37] hover:border-[#D4AF37] hover:bg-[#D4AF37]/15 transition-all"
              >
                YouTube
              </a>
            </div>
          </div>

          {/* Collections */}
          <div>
            <h3 className="font-serif text-sm font-semibold uppercase tracking-[0.22em] text-[#D4AF37]">
              Collections
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#B9B0A0]">
              <li><Link to="/shop" className="hover:text-[#D4AF37] transition-colors">All Men&apos;s Wear</Link></li>
              <li><Link to="/shop?badge=new" className="hover:text-[#D4AF37] transition-colors">New Arrivals</Link></li>
              <li><Link to="/shop?badge=trending" className="hover:text-[#D4AF37] transition-colors">Trending Couture</Link></li>
              <li><Link to="/shop?badge=bestseller" className="hover:text-[#D4AF37] transition-colors">Bestsellers</Link></li>
            </ul>
          </div>

          {/* Boutique & Tools */}
          <div>
            <h3 className="font-serif text-sm font-semibold uppercase tracking-[0.22em] text-[#D4AF37]">
              Boutique &amp; Studio
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#B9B0A0]">
              <li><Link to="/wishlist" className="hover:text-[#D4AF37] transition-colors">Saved Wishlist</Link></li>
              <li><Link to="/admin/login" className="hover:text-[#D4AF37] transition-colors">Admin Dashboard</Link></li>
              <li>
                <a
                  href={`https://wa.me/${cleanWa}?text=${encodeURIComponent('Hello VED FASHION, I would like to book a boutique styling consultation.')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#D4AF37] hover:underline"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> WhatsApp Concierge
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-serif text-sm font-semibold uppercase tracking-[0.22em] text-[#D4AF37]">
              Visit &amp; Contact
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#B9B0A0]">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-[#D4AF37] mt-0.5" />
                <span>{settings.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#D4AF37]" />
                <span>{settings.phone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#D4AF37]" />
                <span>{settings.email}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-[#8C8374] sm:flex-row">
          <p>&copy; {new Date().getFullYear()} {settings.brandName}. All Rights Reserved.</p>
          <p>Frontend-Only Boutique Edition • Local IndexedDB &amp; Browser Storage</p>
        </div>
      </div>
    </footer>
  );
};
