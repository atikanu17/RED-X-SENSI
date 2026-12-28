import React from 'react';
import type { CrosshairConfig, CrosshairShape } from '../types';

interface CrosshairGlyphProps {
  shape: CrosshairShape;
  color: string;
  size?: number;
  thickness?: number;
}

export const CrosshairGlyph: React.FC<CrosshairGlyphProps> = ({
  shape,
  color,
  size = 28,
  thickness = 2,
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="-24 -24 48 48"
      className="block overflow-visible"
      aria-hidden="true"
    >
      {shape === 'star' && (
        <>
          <path
            d="M0 -14 L3 -3 L14 0 L3 3 L0 14 L-3 3 L-14 0 L-3 -3 Z"
            fill={color}
          />
          <circle cx="0" cy="0" r="2.2" fill="#09090b" />
        </>
      )}

      {shape === 'brackets' && (
        <>
          <path
            d="M-12 -9 A15 15 0 0 0 -12 9"
            fill="none"
            stroke={color}
            strokeWidth={thickness}
            strokeLinecap="round"
          />
          <path
            d="M12 -9 A15 15 0 0 1 12 9"
            fill="none"
            stroke={color}
            strokeWidth={thickness}
            strokeLinecap="round"
          />
          <circle cx="0" cy="0" r="2.5" fill={color} />
        </>
      )}

      {shape === 'arc-ring' && (
        <>
          <circle
            cx="0"
            cy="0"
            r="14"
            fill="none"
            stroke={color}
            strokeWidth={thickness}
            strokeDasharray="16 8"
            strokeLinecap="round"
          />
          <circle cx="0" cy="0" r="2.5" fill={color} />
        </>
      )}

      {shape === 'target' && (
        <>
          <circle cx="0" cy="0" r="12" fill="none" stroke={color} strokeWidth={thickness} />
          <line x1="-18" y1="0" x2="-6" y2="0" stroke={color} strokeWidth={thickness} />
          <line x1="6" y1="0" x2="18" y2="0" stroke={color} strokeWidth={thickness} />
          <line x1="0" y1="-18" x2="0" y2="-6" stroke={color} strokeWidth={thickness} />
          <line x1="0" y1="6" x2="0" y2="18" stroke={color} strokeWidth={thickness} />
          <circle cx="0" cy="0" r="2" fill={color} />
        </>
      )}

      {shape === 'radial' && (
        <>
          <circle cx="0" cy="0" r="13" fill="none" stroke={color} strokeWidth={thickness} />
          <path d="M0 -13 L-4 -4 L0 0 L4 -4 Z" fill={color} opacity="0.85" />
          <path d="M0 13 L-4 4 L0 0 L4 4 Z" fill={color} opacity="0.85" />
          <path d="M-13 0 L-4 -4 L0 0 L-4 4 Z" fill={color} opacity="0.85" />
          <path d="M13 0 L4 -4 L0 0 L4 4 Z" fill={color} opacity="0.85" />
          <circle cx="0" cy="0" r="2" fill="#09090b" />
        </>
      )}

      {shape === 'classic' && (
        <>
          <circle cx="0" cy="0" r="9" fill="none" stroke={color} strokeWidth={thickness} />
          <line x1="-16" y1="0" x2="-8" y2="0" stroke={color} strokeWidth={thickness} />
          <line x1="8" y1="0" x2="16" y2="0" stroke={color} strokeWidth={thickness} />
          <line x1="0" y1="-16" x2="0" y2="-8" stroke={color} strokeWidth={thickness} />
          <line x1="0" y1="8" x2="0" y2="16" stroke={color} strokeWidth={thickness} />
          <circle cx="0" cy="0" r="2" fill={color} />
        </>
      )}

      {shape === 'x-scope' && (
        <>
          <circle cx="0" cy="0" r="7" fill="none" stroke={color} strokeWidth={thickness} />
          <line x1="-14" y1="-14" x2="-6" y2="-6" stroke={color} strokeWidth={thickness} strokeLinecap="round" />
          <line x1="14" y1="-14" x2="6" y2="-6" stroke={color} strokeWidth={thickness} strokeLinecap="round" />
          <line x1="-14" y1="14" x2="-6" y2="6" stroke={color} strokeWidth={thickness} strokeLinecap="round" />
          <line x1="14" y1="14" x2="6" y2="6" stroke={color} strokeWidth={thickness} strokeLinecap="round" />
          <circle cx="0" cy="0" r="2" fill={color} />
        </>
      )}

      {shape === 'micro-dots' && (
        <>
          <path d="M-2 -14 L0 -16 L2 -14" fill="none" stroke={color} strokeWidth={thickness} strokeLinecap="round" />
          <path d="M-2 14 L0 16 L2 14" fill="none" stroke={color} strokeWidth={thickness} strokeLinecap="round" />
          <path d="M-14 -2 L-16 0 L-14 2" fill="none" stroke={color} strokeWidth={thickness} strokeLinecap="round" />
          <path d="M14 -2 L16 0 L14 2" fill="none" stroke={color} strokeWidth={thickness} strokeLinecap="round" />
          <circle cx="0" cy="0" r="2.2" fill={color} />
        </>
      )}

      {shape === 'thick-ring' && (
        <>
          <circle cx="0" cy="0" r="11" fill="none" stroke={color} strokeWidth="6" />
          <circle cx="0" cy="0" r="2.5" fill={color} />
        </>
      )}

      {shape === 'dash-ring' && (
        <>
          <path
            d="M-13 -5 A14 14 0 0 1 13 -5"
            fill="none"
            stroke={color}
            strokeWidth={thickness}
            strokeLinecap="round"
          />
          <path
            d="M-13 5 A14 14 0 0 0 13 5"
            fill="none"
            stroke={color}
            strokeWidth={thickness}
            strokeLinecap="round"
          />
          <circle cx="0" cy="0" r="4" fill="none" stroke={color} strokeWidth={thickness} />
        </>
      )}
    </svg>
  );
};

interface CrosshairOverlayProps {
  config: CrosshairConfig;
}

export const CrosshairOverlay: React.FC<CrosshairOverlayProps> = ({ config }) => {
  if (!config.enabled) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 pointer-events-none z-[72] flex items-center justify-center"
      aria-hidden="true"
    >
      <div
        className="drop-shadow-[0_0_6px_rgba(0,0,0,0.9)]"
        style={{
          opacity: config.opacity,
          transform: `translate3d(${config.offsetX}px, ${config.offsetY}px, 0)`,
        }}
      >
        <CrosshairGlyph
          shape={config.shape}
          color={config.color}
          size={config.size * 1.45}
          thickness={config.thickness}
        />
      </div>
    </div>
  );
};
