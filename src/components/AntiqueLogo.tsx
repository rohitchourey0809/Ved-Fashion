import React from 'react';
import { useStore } from '../context/StoreContext';

interface AntiqueLogoProps {
  variant?: 'full' | 'crest' | 'compact';
  className?: string;
}

export const AntiqueLogo: React.FC<AntiqueLogoProps> = ({ variant = 'compact', className = '' }) => {
  const { theme } = useStore();
  const isBlueTheme = theme === 'portfolio';

  const gradStops = isBlueTheme
    ? { start: '#A5F3FC', mid: '#22D3EE', end: '#0891B2', badgeBg: '#0B1120', textAccent: '#22D3EE', glow: 'rgba(34,211,238,0.38)' }
    : { start: '#FFF2B2', mid: '#D4AF37', end: '#8E671C', badgeBg: '#141311', textAccent: '#E5C158', glow: 'rgba(212,175,55,0.38)' };

  const crestSvg = (
    <svg
      viewBox="0 0 100 100"
      className="h-11 w-11 shrink-0 transition-transform duration-300 group-hover:scale-105"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`vfLogoGrad-${theme}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={gradStops.start} />
          <stop offset="45%" stopColor={gradStops.mid} />
          <stop offset="100%" stopColor={gradStops.end} />
        </linearGradient>
      </defs>

      {/* Moving Outer Square */}
      <rect
        x="15"
        y="15"
        width="70"
        height="70"
        rx="12"
        fill="none"
        stroke={`url(#vfLogoGrad-${theme})`}
        strokeWidth="2.2"
        className="vf-square-orbit"
        opacity="0.9"
      />

      {/* Counter-Moving Alternate Square */}
      <rect
        x="19"
        y="19"
        width="62"
        height="62"
        rx="10"
        fill={gradStops.badgeBg}
        fillOpacity="0.88"
        stroke="#94A3B8"
        strokeWidth="1.4"
        className="vf-square-alt-orbit"
        opacity="0.75"
      />

      {/* Steady Inner Square Badge Holding VF */}
      <rect
        x="24"
        y="24"
        width="52"
        height="52"
        rx="9"
        fill={gradStops.badgeBg}
        stroke={`url(#vfLogoGrad-${theme})`}
        strokeWidth="1.6"
      />

      {/* Steady VF Monogram Inside Square */}
      <path
        d="M33 38 L44 64 L55 38"
        fill="none"
        stroke={`url(#vfLogoGrad-${theme})`}
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M52 38 L52 64 M52 38 L68 38 M52 51 L64 51"
        fill="none"
        stroke="#F1F5F9"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M52 38 L52 64 M52 38 L68 38 M52 51 L64 51"
        fill="none"
        stroke={`url(#vfLogoGrad-${theme})`}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

  if (variant === 'crest') {
    return <div className={`inline-flex items-center justify-center ${className}`}>{crestSvg}</div>;
  }

  return (
    <div className={`group inline-flex items-center gap-3.5 ${className}`}>
      {crestSvg}
      <div className="leading-none">
        <div
          className="whitespace-nowrap font-serif text-lg sm:text-xl font-extrabold tracking-[0.2em]"
          style={{ filter: `drop-shadow(0 2px 10px ${gradStops.glow})` }}
        >
          <span className="text-[#FAF8F5]">VED</span>{' '}
          <span style={{ color: gradStops.textAccent }}>FASHION</span>
        </div>
        {variant === 'full' && (
          <div className="mt-1.5 flex items-center gap-1.5 whitespace-nowrap text-[10px] font-semibold tracking-[0.22em] uppercase text-[#C8BEA9]">
            <span className="vf-word-1">Men</span>
            <span className="opacity-40">|</span>
            <span className="vf-word-2">Couture</span>
            <span className="opacity-40">|</span>
            <span className="vf-word-3">Royalty</span>
          </div>
        )}
      </div>
    </div>
  );
};
