import React, { useState } from 'react';
import { ShieldAlert } from 'lucide-react';

interface OrbitLogoProps {
  src: string;
  alt?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'floating';
  fast?: boolean;
  className?: string;
}

const SIZE_MAP = {
  xs: { outer: 'w-10 h-10', inner: 'w-7 h-7', ringInset: 'inset-0', innerRing: 'inset-[3px]' },
  sm: { outer: 'w-12 h-12', inner: 'w-9 h-9', ringInset: 'inset-0', innerRing: 'inset-[3px]' },
  floating: { outer: 'w-16 h-16', inner: 'w-11 h-11', ringInset: 'inset-0', innerRing: 'inset-[4px]' },
  md: { outer: 'w-20 h-20', inner: 'w-14 h-14', ringInset: 'inset-0', innerRing: 'inset-[5px]' },
  lg: { outer: 'w-28 h-28', inner: 'w-20 h-20', ringInset: 'inset-0', innerRing: 'inset-[6px]' },
};

export const OrbitLogo: React.FC<OrbitLogoProps> = ({
  src,
  alt = 'RED X SENSI Logo',
  size = 'md',
  fast = false,
  className = '',
}) => {
  const [failed, setFailed] = useState(false);
  const dim = SIZE_MAP[size];

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${dim.outer} ${className}`}
    >
      {/* Subtle outer crimson aura */}
      <div
        className="absolute inset-0 rounded-full opacity-55 blur-md pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(225,29,72,0.55) 0%, rgba(225,29,72,0.12) 60%, transparent 75%)',
        }}
      />

      {/* Outer counter-clockwise segmented arc ring */}
      <svg
        viewBox="0 0 100 100"
        className={`absolute ${dim.ringInset} w-full h-full animate-ring-ccw pointer-events-none`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`rx-ring-outer-${size}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f43f5e" stopOpacity="1" />
            <stop offset="50%" stopColor="#9f1239" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#fda4af" stopOpacity="0.95" />
          </linearGradient>
        </defs>
        <circle
          cx="50"
          cy="50"
          r="46"
          fill="none"
          stroke={`url(#rx-ring-outer-${size})`}
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeDasharray="64 26 24 22 48 22"
        />
        <circle
          cx="50"
          cy="4"
          r="2.6"
          fill="#fda4af"
        />
        <circle
          cx="50"
          cy="96"
          r="2.2"
          fill="#e11d48"
        />
      </svg>

      {/* Inner clockwise razor ring */}
      <svg
        viewBox="0 0 100 100"
        className={`absolute ${dim.innerRing} w-auto h-auto pointer-events-none ${
          fast ? 'animate-ring-cw-fast' : 'animate-ring-cw'
        }`}
        aria-hidden="true"
      >
        <circle
          cx="50"
          cy="50"
          r="44"
          fill="none"
          stroke="#e11d48"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="42 28"
          strokeOpacity="0.9"
        />
        <circle
          cx="50"
          cy="50"
          r="38"
          fill="none"
          stroke="#fda4af"
          strokeWidth="1"
          strokeDasharray="10 18"
          strokeOpacity="0.55"
        />
      </svg>

      {/* Logo core frame */}
      <div
        className={`relative z-10 rounded-full overflow-hidden bg-[#140e11] border border-rose-500/60 shadow-[0_0_16px_rgba(225,29,72,0.45)] flex items-center justify-center ${dim.inner}`}
      >
        {!failed ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            draggable={false}
            onError={() => setFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-rose-950 via-[#1a0b10] to-black text-rose-400">
            {size === 'xs' || size === 'sm' ? (
              <span className="font-display font-bold text-sm tracking-tight text-white">RX</span>
            ) : (
              <>
                <ShieldAlert className="w-5 h-5 text-rose-400" />
                <span className="font-display font-bold text-xs tracking-wider text-white mt-0.5">
                  RED X
                </span>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
