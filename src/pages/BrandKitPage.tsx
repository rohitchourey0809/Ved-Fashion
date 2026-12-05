import React, { useState } from 'react';
import { Download, Palette, Printer, Sparkles } from 'lucide-react';
import { AntiqueLogo } from '../components/AntiqueLogo';

type BrandColorEdition = 'black' | 'white' | 'beige';

const EDITIONS: Record<
  BrandColorEdition,
  {
    label: string;
    swatch: string;
    logo3d: string;
    signboard: string;
    description: string;
  }
> = {
  black: {
    label: 'Obsidian Black & Gold',
    swatch: '#141416',
    logo3d: '/brand/ved-fashion-3d-antique-logo.jpg',
    signboard: '/brand/ved-fashion-shop-signboard.jpg',
    description: 'Signature matte obsidian black with brushed antique gold — ideal for evening luxury & backlit glow-sign boards.',
  },
  white: {
    label: 'Ivory White & Gold',
    swatch: '#FAF8F5',
    logo3d: '/brand/ved-fashion-3d-white-gold.jpg',
    signboard: '/brand/ved-fashion-shop-signboard-white.jpg',
    description: 'Crisp pearl ivory white with antique gold filigree — ideal for daylight boutique facades, carry bags & visiting cards.',
  },
  beige: {
    label: 'Royal Beige & Gold',
    swatch: '#DFD2BC',
    logo3d: '/brand/ved-fashion-3d-beige-gold.jpg',
    signboard: '/brand/ved-fashion-shop-signboard-beige.jpg',
    description: 'Warm heritage champagne beige with antique gold & espresso accents — ideal for bridal studio interiors & woven labels.',
  },
};

export const BrandKitPage: React.FC = () => {
  const [edition, setEdition] = useState<BrandColorEdition>('black');
  const active = EDITIONS[edition];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="flex flex-col gap-5 border-b border-[#D4AF37]/25 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#D4AF37]">
            <Sparkles className="h-3.5 w-3.5" /> Official Boutique Identity • 3 Color Editions
          </span>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-bold text-[#FAF8F5]">
            VED FASHION — Antique, 3D &amp; Print-Ready Logos
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#B9B0A0]">
            Choose between our 3 signature colorways — Obsidian Black, Ivory White, and Royal Beige — to download 3D logos or print shop signboards for your dukaan.
          </p>
        </div>

        {/* 3 Color Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs text-[#C8BEA9] mr-1">
            <Palette className="h-4 w-4 text-[#D4AF37]" /> Colorway:
          </span>
          {(Object.keys(EDITIONS) as BrandColorEdition[]).map((key) => {
            const item = EDITIONS[key];
            const isSelected = edition === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setEdition(key)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all ${
                  isSelected
                    ? 'border-[#D4AF37] bg-[#D4AF37] text-[#0B0B0C]'
                    : 'border-white/20 bg-[#141416] text-[#EAE3D5] hover:border-[#D4AF37]/60'
                }`}
              >
                <span
                  className="h-3.5 w-3.5 rounded-full border border-black/30"
                  style={{ backgroundColor: item.swatch }}
                />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <p className="rounded-2xl border border-[#D4AF37]/25 bg-[#141416] px-5 py-3.5 text-xs text-[#EAE3D5]">
        <strong className="text-[#F6E299]">{active.label}:</strong> {active.description}
      </p>

      {/* Active Edition Showcase */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div className="rounded-3xl border border-[#D4AF37]/35 bg-[#141416] p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-xl font-bold text-[#F6E299]">3D Antique Crest ({active.label})</h2>
              <p className="text-xs text-[#B9B0A0]">For 3D acrylic/brass shop wall logos &amp; packaging</p>
            </div>
            <a
              href={active.logo3d}
              download={`ved-fashion-3d-${edition}.jpg`}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#D4AF37] px-4 py-2 text-xs font-bold uppercase text-[#0B0B0C] hover:brightness-110"
            >
              <Download className="h-3.5 w-3.5" /> Download
            </a>
          </div>
          <img
            src={active.logo3d}
            alt={`VED FASHION 3D Logo - ${active.label}`}
            className="w-full rounded-2xl border border-[#D4AF37]/25 object-cover"
          />
        </div>

        <div className="rounded-3xl border border-[#D4AF37]/35 bg-[#141416] p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-xl font-bold text-[#F6E299]">Print Shop Signboard ({active.label})</h2>
              <p className="text-xs text-[#B9B0A0]">For storefront flex/glow-sign board &amp; indoor reception</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/50 px-4 py-2 text-xs font-semibold uppercase text-[#F6E299] hover:bg-[#D4AF37] hover:text-[#0B0B0C]"
              >
                <Printer className="h-3.5 w-3.5" /> Print
              </button>
              <a
                href={active.signboard}
                download={`ved-fashion-signboard-${edition}.jpg`}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#D4AF37] px-4 py-2 text-xs font-bold uppercase text-[#0B0B0C] hover:brightness-110"
              >
                <Download className="h-3.5 w-3.5" /> Download
              </a>
            </div>
          </div>
          <img
            src={active.signboard}
            alt={`VED FASHION Print Signboard - ${active.label}`}
            className="w-full rounded-2xl border border-[#D4AF37]/25 object-cover"
          />
        </div>
      </div>

      {/* All 3 Editions Quick Grid */}
      <div className="space-y-4">
        <h3 className="font-serif text-xl font-bold text-[#FAF8F5]">All 3 Color Editions at a Glance</h3>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {(Object.keys(EDITIONS) as BrandColorEdition[]).map((key) => {
            const item = EDITIONS[key];
            return (
              <button
                key={key}
                type="button"
                onClick={() => setEdition(key)}
                className={`text-left rounded-2xl border p-4 transition-all ${
                  edition === key
                    ? 'border-[#D4AF37] bg-[#1C1810]'
                    : 'border-white/10 bg-[#141416] hover:border-[#D4AF37]/40'
                }`}
              >
                <img src={item.logo3d} alt={item.label} className="aspect-square w-full rounded-xl object-cover mb-3" />
                <p className="font-serif text-sm font-bold text-[#F6E299]">{item.label}</p>
                <p className="mt-0.5 text-[11px] text-[#B9B0A0]">Click to preview 3D &amp; Print Signboard</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Inline Vector Crest Preview */}
      <div className="rounded-3xl border border-white/10 bg-[#111113] p-8 flex flex-col items-center justify-between gap-6 sm:flex-row">
        <AntiqueLogo variant="full" />
        <p className="text-xs text-[#B9B0A0] max-w-md">
          Vector SVGs for all 3 colors are saved in <code className="text-[#D4AF37]">print-design/</code> and interactive 3D switcher in <code className="text-[#D4AF37]">3d-design/ved-fashion-3d-showcase.html</code>.
        </p>
      </div>
    </div>
  );
};
