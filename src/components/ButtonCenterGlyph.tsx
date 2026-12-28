import React from 'react';
import {
  Ban,
  Crosshair,
  Crown,
  Flame,
  Plus,
  Shield,
  Skull,
  Star,
  Target,
  X,
  Zap,
} from 'lucide-react';
import type { ButtonCenterIcon } from '../types';

export const BUTTON_CENTER_ICONS: {
  id: ButtonCenterIcon;
  label: string;
}[] = [
  { id: 'cross', label: 'Plus' },
  { id: 'dot', label: 'Dot' },
  { id: 'x-mark', label: 'X' },
  { id: 'crosshair', label: 'Aim' },
  { id: 'target', label: 'Target' },
  { id: 'flame', label: 'Flame' },
  { id: 'skull', label: 'Skull' },
  { id: 'crown', label: 'Crown' },
  { id: 'zap', label: 'Bolt' },
  { id: 'shield', label: 'Shield' },
  { id: 'star', label: 'Star' },
  { id: 'none', label: 'Empty' },
];

interface ButtonCenterGlyphProps {
  icon: ButtonCenterIcon;
  color: string;
  size: number;
  preview?: boolean;
}

export const ButtonCenterGlyph: React.FC<ButtonCenterGlyphProps> = ({
  icon,
  color,
  size,
  preview = false,
}) => {
  const glowStyle: React.CSSProperties = {
    color,
    filter: preview ? undefined : `drop-shadow(0 0 6px ${color})`,
  };

  switch (icon) {
    case 'dot':
      return (
        <span
          className="rounded-full pointer-events-none block"
          style={{
            width: Math.max(6, Math.round(size * 0.52)),
            height: Math.max(6, Math.round(size * 0.52)),
            backgroundColor: color,
            boxShadow: preview ? undefined : `0 0 10px ${color}`,
          }}
        />
      );
    case 'cross':
      return <Plus style={{ width: size, height: size, ...glowStyle }} strokeWidth={2.8} />;
    case 'x-mark':
      return <X style={{ width: size, height: size, ...glowStyle }} strokeWidth={2.8} />;
    case 'crosshair':
      return <Crosshair style={{ width: size, height: size, ...glowStyle }} strokeWidth={2.2} />;
    case 'target':
      return <Target style={{ width: size, height: size, ...glowStyle }} strokeWidth={2.2} />;
    case 'flame':
      return <Flame style={{ width: size, height: size, ...glowStyle }} strokeWidth={2.1} />;
    case 'skull':
      return <Skull style={{ width: size, height: size, ...glowStyle }} strokeWidth={2.1} />;
    case 'crown':
      return <Crown style={{ width: size, height: size, ...glowStyle }} strokeWidth={2.1} />;
    case 'zap':
      return <Zap style={{ width: size, height: size, ...glowStyle }} strokeWidth={2.2} />;
    case 'shield':
      return <Shield style={{ width: size, height: size, ...glowStyle }} strokeWidth={2.2} />;
    case 'star':
      return <Star style={{ width: size, height: size, ...glowStyle }} strokeWidth={2.2} />;
    case 'none':
    default:
      return preview ? (
        <Ban style={{ width: Math.max(12, size - 2), height: Math.max(12, size - 2), color }} strokeWidth={1.8} />
      ) : null;
  }
};
