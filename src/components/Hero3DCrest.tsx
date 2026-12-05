import React, { useEffect, useRef, useState } from 'react';
import { useStore } from '../context/StoreContext';

const PARTICLES = [
  { left: '12%', top: '18%', delay: '0s', size: 4 },
  { left: '84%', top: '14%', delay: '0.7s', size: 5 },
  { left: '20%', top: '80%', delay: '1.3s', size: 4 },
  { left: '82%', top: '76%', delay: '0.4s', size: 5 },
  { left: '50%', top: '6%', delay: '1.8s', size: 5 },
  { left: '6%', top: '50%', delay: '1.0s', size: 3 },
  { left: '93%', top: '48%', delay: '2.1s', size: 4 },
];

const CrestSymbolSvg: React.FC<{ variant: 'front' | 'extrude' | 'back'; idSuffix: string; isBlueTheme: boolean }> = ({
  variant,
  idSuffix,
  isBlueTheme,
}) => {
  const isExtrude = variant === 'extrude';
  const isBack = variant === 'back';
  const strokeMain = isBack
    ? isBlueTheme
      ? '#0E4B5A'
      : '#4A3510'
    : isExtrude
    ? isBlueTheme
      ? '#0891B2'
      : '#9A742B'
    : `url(#vfHeroGrad-${idSuffix})`;
  const strokeF = isBack
    ? isBlueTheme
      ? '#334155'
      : '#5A4114'
    : isExtrude
    ? isBlueTheme
      ? '#94A3B8'
      : '#B58B2E'
    : '#FAF8F5';

  return (
    <svg viewBox="0 0 380 380" className="h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id={`vfHeroGrad-${idSuffix}`} x1="0%" y1="0%" x2="100%" y2="100%">
          {isBlueTheme ? (
            <>
              <stop offset="0%" stopColor="#A5F3FC" />
              <stop offset="35%" stopColor="#22D3EE" />
              <stop offset="70%" stopColor="#06B6D4" />
              <stop offset="100%" stopColor="#0E7490" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#FFF5C3" />
              <stop offset="35%" stopColor="#E5C158" />
              <stop offset="70%" stopColor="#C59B27" />
              <stop offset="100%" stopColor="#8A631B" />
            </>
          )}
        </linearGradient>
        <filter id={`vfGlow-${idSuffix}`} x="-35%" y="-35%" width="170%" height="170%">
          <feDropShadow
            dx="0"
            dy="8"
            stdDeviation="10"
            floodColor={isBlueTheme ? '#22D3EE' : '#D4AF37'}
            floodOpacity="0.34"
          />
        </filter>
      </defs>

      <g filter={variant === 'front' ? `url(#vfGlow-${idSuffix})` : undefined}>
        {/* Moving Outer Rounded Square */}
        <g style={{ transformOrigin: '190px 190px' }} className="vf-square-orbit">
          <rect
            x="54"
            y="54"
            width="272"
            height="272"
            rx="38"
            fill="none"
            stroke={strokeMain}
            strokeWidth={isExtrude ? '6' : '3.5'}
            opacity={isBack ? 0.45 : 0.9}
          />
        </g>

        {/* Counter-Moving Alternate Square */}
        <g style={{ transformOrigin: '190px 190px' }} className="vf-square-alt-orbit">
          <rect
            x="72"
            y="72"
            width="236"
            height="236"
            rx="32"
            fill={variant === 'front' ? (isBlueTheme ? '#0F172A' : '#1B1A18') : 'none'}
            fillOpacity={variant === 'front' ? 0.55 : 0}
            stroke={isBack ? '#1E293B' : '#94A3B8'}
            strokeWidth={isExtrude ? '4' : '2.2'}
            opacity={isBack ? 0.4 : 0.78}
          />
        </g>

        {/* Steady Inner Square Holding VF Monogram */}
        <rect
          x="96"
          y="96"
          width="188"
          height="188"
          rx="26"
          fill={variant === 'front' ? (isBlueTheme ? '#0B1120' : '#141311') : 'none'}
          fillOpacity={variant === 'front' ? 0.86 : 0}
          stroke={strokeMain}
          strokeWidth={isExtrude ? '5' : '3'}
        />

        {/* Steady VF Monogram Inside Square */}
        <path
          d="M132 146 L168 232 L204 146"
          fill="none"
          stroke={strokeMain}
          strokeWidth="14"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M194 146 L194 232 M194 146 L248 146 M194 189 L234 189"
          fill="none"
          stroke={strokeF}
          strokeWidth="12"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {variant === 'front' && (
          <path
            d="M194 146 L194 232 M194 146 L248 146 M194 189 L234 189"
            fill="none"
            stroke={`url(#vfHeroGrad-${idSuffix})`}
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Wordmark */}
        <text
          x="190"
          y="264"
          textAnchor="middle"
          fill={strokeMain}
          fontFamily="Georgia, 'Times New Roman', serif"
          fontSize="16"
          fontWeight="700"
          letterSpacing="5"
        >
          VED FASHION
        </text>
      </g>
    </svg>
  );
};

export const Hero3DCrest: React.FC = () => {
  const { theme } = useStore();
  const isBlueTheme = theme === 'portfolio';
  const [rotX, setRotX] = useState(-6);
  const [rotY, setRotY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const stageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isDragging || isHovered) return;
    let frameId = 0;
    let t = 0;
    const animate = () => {
      t += 0.018;
      setRotY((prev) => (prev + 0.45) % 360);
      setRotX(Math.sin(t) * 10 - 3);
      frameId = requestAnimationFrame(animate);
    };
    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [isDragging, isHovered]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isDragging) {
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      setRotY((prev) => prev + dx * 0.6);
      setRotX((prev) => Math.max(-35, Math.min(35, prev - dy * 0.45)));
      dragStartRef.current = { x: e.clientX, y: e.clientY };
      return;
    }

    if (isHovered && stageRef.current) {
      const rect = stageRef.current.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      setRotY(nx * 28);
      setRotX(-ny * 20);
    }
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  return (
    <div className="relative flex items-center justify-center py-4">
      {/* Ambient Matching Halo */}
      <div
        className="pointer-events-none absolute h-72 w-72 rounded-full blur-2xl"
        style={{
          background: isBlueTheme
            ? 'radial-gradient(circle, rgba(34,211,238,0.22) 0%, transparent 70%)'
            : 'radial-gradient(circle, rgba(212,175,55,0.22) 0%, transparent 70%)',
        }}
      />

      {/* Floating Matching Stardust */}
      <div className="pointer-events-none absolute inset-0">
        {PARTICLES.map((p, i) => (
          <span
            key={i}
            className="vf-sparkle absolute rounded-full"
            style={{
              left: p.left,
              top: p.top,
              width: `${p.size}px`,
              height: `${p.size}px`,
              animationDelay: p.delay,
              backgroundColor: isBlueTheme ? '#67E8F9' : '#F6E299',
              boxShadow: isBlueTheme
                ? '0 0 10px 2px rgba(34,211,238,0.6)'
                : '0 0 10px 2px rgba(212,175,55,0.6)',
            }}
          />
        ))}
      </div>

      {/* Pure Transparent 3D Rotating Symbol Stage */}
      <div
        ref={stageRef}
        onPointerEnter={() => setIsHovered(true)}
        onPointerLeave={() => {
          setIsHovered(false);
          setIsDragging(false);
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        className="relative h-76 w-76 sm:h-92 sm:w-92 cursor-grab active:cursor-grabbing select-none"
        style={{ perspective: '1200px' }}
        title="Move cursor or drag to rotate VED FASHION 3D square logo"
      >
        <div
          className="relative h-full w-full transition-transform duration-100 ease-out"
          style={{
            transformStyle: 'preserve-3d',
            transform: `rotateX(${rotX}deg) rotateY(${rotY}deg)`,
          }}
        >
          {/* Real 3D Extrusion Depth Layers */}
          <div className="absolute inset-0" style={{ transform: 'translateZ(-16px)' }}>
            <CrestSymbolSvg variant="back" idSuffix="b1" isBlueTheme={isBlueTheme} />
          </div>
          <div className="absolute inset-0" style={{ transform: 'translateZ(-10px)' }}>
            <CrestSymbolSvg variant="extrude" idSuffix="e1" isBlueTheme={isBlueTheme} />
          </div>
          <div className="absolute inset-0" style={{ transform: 'translateZ(-4px)' }}>
            <CrestSymbolSvg variant="extrude" idSuffix="e2" isBlueTheme={isBlueTheme} />
          </div>
          <div className="absolute inset-0" style={{ transform: 'translateZ(3px)' }}>
            <CrestSymbolSvg variant="extrude" idSuffix="e3" isBlueTheme={isBlueTheme} />
          </div>
          <div className="absolute inset-0" style={{ transform: 'translateZ(12px)' }}>
            <CrestSymbolSvg variant="front" idSuffix="f1" isBlueTheme={isBlueTheme} />
          </div>
        </div>
      </div>
    </div>
  );
};
