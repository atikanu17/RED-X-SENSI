import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BatteryCharging,
  BellOff,
  ChevronRight,
  Crosshair,
  Focus,
  GripHorizontal,
  Hourglass,
  Lock,
  Minimize2,
  Move,
  Palette,
  Rocket,
  Scan,
  Send,
  SlidersHorizontal,
  Smartphone,
  Target,
  Trash2,
  TrendingUp,
  Unlock,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import type {
  BoosterProfile,
  ButtonRingStyle,
  CrosshairConfig,
  CrosshairShape,
  FireButtonOverlayConfig,
  OverlayToggles,
  PanelRailTab,
  PhoneProfile,
  SensitivityPreset,
} from '../types';
import { PALETTE_SWATCHES } from '../data/defaults';
import { PHONE_CATALOG } from '../data/phones';
import { CrosshairGlyph } from './CrosshairOverlay';
import { BUTTON_CENTER_ICONS, ButtonCenterGlyph } from './ButtonCenterGlyph';
import { ReadOnlySensiView } from './ReadOnlySensiView';
import { OrbitLogo } from './OrbitLogo';

interface FloatingOverlayProps {
  visible: boolean;
  expanded: boolean;
  onToggleExpand: () => void;
  onHide: () => void;
  appName: string;
  logoUrl: string;
  telegramUrl: string;
  sensi: SensitivityPreset;
  selectedPhone: PhoneProfile | null;
  onSelectPhone: (phone: PhoneProfile | null) => void;
  crosshair: CrosshairConfig;
  onUpdateCrosshair: (patch: Partial<CrosshairConfig>) => void;
  buttonOverlay: FireButtonOverlayConfig;
  onUpdateButtonOverlay: (patch: Partial<FireButtonOverlayConfig>) => void;
  toggles: OverlayToggles;
  onUpdateToggles: (patch: Partial<OverlayToggles>) => void;
  onClearCache: () => void;
  onNotify: (msg: string) => void;
}

const CROSSHAIR_STYLES: CrosshairShape[] = [
  'star',
  'brackets',
  'arc-ring',
  'target',
  'radial',
  'classic',
  'x-scope',
  'micro-dots',
  'thick-ring',
  'dash-ring',
];

const BUTTON_STYLES: { id: ButtonRingStyle; label: string }[] = [
  { id: 'solid-ring', label: 'Ring' },
  { id: 'tinted-dot', label: 'Tint' },
  { id: 'dashed-ring', label: 'Dash' },
  { id: 'cross-circle', label: 'Cross' },
];

const BOOSTER_MODES: {
  id: BoosterProfile;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'quick-start', label: 'Quick Start', icon: Hourglass },
  { id: 'performance', label: '+Performance', icon: Zap },
  { id: 'high-performance', label: 'High Perf', icon: TrendingUp },
  { id: 'battery-saver', label: 'Battery', icon: BatteryCharging },
];

const MiniSwitch: React.FC<{ checked: boolean; onClick: () => void; label: string }> = ({
  checked,
  onClick,
  label,
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={onClick}
    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
      checked ? 'bg-rose-600 border-rose-400/70' : 'bg-[#211b20] border-[#382b33]'
    }`}
  >
    <span
      className={`inline-block h-4 w-4 rounded-full bg-white transition-transform duration-150 ${
        checked ? 'translate-x-6' : 'translate-x-1'
      }`}
    />
  </button>
);

export const FloatingOverlay: React.FC<FloatingOverlayProps> = ({
  visible,
  expanded,
  onToggleExpand,
  onHide,
  appName,
  logoUrl,
  telegramUrl,
  sensi,
  selectedPhone,
  onSelectPhone,
  crosshair,
  onUpdateCrosshair,
  buttonOverlay,
  onUpdateButtonOverlay,
  toggles,
  onUpdateToggles,
  onClearCache,
  onNotify,
}) => {
  const [tab, setTab] = useState<PanelRailTab>('generator');
  const [overlaySub, setOverlaySub] = useState<'list' | 'crosshair' | 'button'>('list');
  const [phoneQuery, setPhoneQuery] = useState('');
  const [pos, setPos] = useState({ x: 18, y: 92 });
  const dragRef = useRef({
    dragging: false,
    moved: false,
    startX: 0,
    startY: 0,
    originX: 18,
    originY: 92,
  });

  useEffect(() => {
    const handleMove = (e: PointerEvent) => {
      if (!dragRef.current.dragging) return;
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
        dragRef.current.moved = true;
      }
      const panelWidth = expanded ? 364 : 64;
      const maxX = Math.max(8, window.innerWidth - panelWidth - 8);
      const maxY = Math.max(8, window.innerHeight - 76);
      setPos({
        x: Math.min(Math.max(8, dragRef.current.originX + dx), maxX),
        y: Math.min(Math.max(8, dragRef.current.originY + dy), maxY),
      });
    };

    const handleUp = () => {
      dragRef.current.dragging = false;
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [expanded]);

  if (!visible) return null;

  const beginDrag = (e: React.PointerEvent) => {
    dragRef.current = {
      dragging: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      originX: pos.x,
      originY: pos.y,
    };
  };

  if (!expanded) {
    return (
      <div
        className="fixed z-[85] touch-none select-none cursor-grab active:cursor-grabbing"
        style={{ transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`, top: 0, left: 0 }}
        onPointerDown={beginDrag}
        onClick={() => {
          if (!dragRef.current.moved) onToggleExpand();
        }}
        role="button"
        tabIndex={0}
        aria-label={`Open ${appName} floating panel`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggleExpand();
          }
        }}
      >
        <div className="relative group">
          <OrbitLogo src={logoUrl} alt={`${appName} floating logo`} size="floating" fast />
          <span className="pointer-events-none absolute left-1/2 -translate-x-1/2 -bottom-6 opacity-0 group-hover:opacity-100 transition-opacity px-2 py-0.5 rounded bg-black/85 border border-rose-500/40 text-[10px] font-mono text-white whitespace-nowrap">
            Drag / Tap
          </span>
        </div>
      </div>
    );
  }

  const filteredPhones = phoneQuery.trim()
    ? PHONE_CATALOG.filter(
        (p) =>
          p.model.toLowerCase().includes(phoneQuery.toLowerCase()) ||
          p.brand.toLowerCase().includes(phoneQuery.toLowerCase())
      )
    : PHONE_CATALOG;

  return (
    <div
      className="fixed z-[85] w-[364px] max-w-[calc(100vw-16px)] rounded-2xl bg-[#0e0c0f]/95 backdrop-blur-xl border border-rose-500/65 overflow-hidden floating-lightning-surface"
      style={{
        transform: `translate3d(${Math.min(pos.x, Math.max(8, window.innerWidth - 372))}px, ${Math.min(
          pos.y,
          Math.max(8, window.innerHeight - 500)
        )}px, 0)`,
        top: 0,
        left: 0,
      }}
    >
      {/* Keep inner content above the lightning sheen pseudo-elements */}
      <div className="relative z-10">
        {/* Draggable header bar */}
        <div
          onPointerDown={beginDrag}
          className="flex items-center justify-between gap-2 px-3 py-2.5 bg-[#151115]/90 border-b border-[#381f27] cursor-grab active:cursor-grabbing select-none touch-none"
        >
          <div className="flex items-center gap-2 min-w-0">
            <OrbitLogo src={logoUrl} alt={appName} size="xs" fast />
            <span className="font-display text-lg font-bold tracking-wide text-white truncate">
              {appName}
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <GripHorizontal className="w-4 h-4 text-zinc-500 mr-0.5" />
            <button
              type="button"
              onClick={onToggleExpand}
              aria-label="Minimize to bubble"
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <Minimize2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onHide}
              aria-label="Close floating window"
              className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-300 hover:bg-rose-500/15 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Complete 5-Tab Vertical Rail + Body */}
        <div className="flex p-2.5 gap-2.5">
          <div className="flex flex-col gap-2 shrink-0">
            {(
              [
                { id: 'generator', icon: SlidersHorizontal, label: 'Sensi' },
                { id: 'overlays', icon: Wrench, label: 'Overlays' },
                { id: 'area', icon: Scan, label: 'Area' },
                { id: 'display', icon: Smartphone, label: 'Phones' },
                { id: 'booster', icon: Zap, label: 'Boost' },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-label={item.label}
                  title={item.label}
                  onClick={() => {
                    setTab(item.id);
                    if (item.id === 'overlays') setOverlaySub('list');
                  }}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-all cursor-pointer ${
                    active
                      ? 'bg-rose-600 text-white border-rose-300/70 shadow-[0_0_16px_-4px_rgba(225,29,72,0.85)]'
                      : 'bg-[#130f14]/90 text-zinc-300 border-rose-700/50 hover:border-rose-400'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </button>
              );
            })}

            <a
              href={telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open Telegram"
              className="mt-auto w-10 h-10 rounded-xl flex items-center justify-center border border-[#32242c] bg-[#161217]/90 text-rose-400 hover:border-rose-500"
            >
              <Send className="w-4 h-4" />
            </a>
          </div>

          <div className="flex-1 min-w-0 rounded-xl bg-[#141015]/90 border border-[#2f2128] p-3 max-h-[396px] overflow-y-auto space-y-2.5">
            {/* TAB 1: Fixed Read-Only Sensitivity */}
            {tab === 'generator' && (
              <ReadOnlySensiView
                title={sensi.name}
                general={sensi.general}
                redDot={sensi.redDot}
                scope2x={sensi.scope2x}
                scope4x={sensi.scope4x}
                sniperScope={sensi.sniperScope}
                freeLook={sensi.freeLook}
                fireButtonSize={sensi.fireButtonSize}
                dpi={sensi.recommendedDpi}
                compact
                onNotify={onNotify}
              />
            )}

            {/* TAB 2: All 5 Overlay Options */}
            {tab === 'overlays' && overlaySub === 'list' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between p-2 rounded-lg bg-[#100d11] border border-[#261f24]">
                  <button
                    type="button"
                    onClick={() => setOverlaySub('button')}
                    className="inline-flex items-center gap-2 text-xs font-medium text-white cursor-pointer flex-1 text-left"
                  >
                    <span
                      className="w-5 h-5 rounded-md flex items-center justify-center shrink-0"
                      style={{ backgroundColor: buttonOverlay.color }}
                    >
                      <ButtonCenterGlyph
                        icon={buttonOverlay.centerIcon ?? 'cross'}
                        color="#ffffff"
                        size={12}
                        preview
                      />
                    </span>
                    <span>Button Ring</span>
                    <ChevronRight className="w-3 h-3 text-rose-400" />
                  </button>
                  <MiniSwitch
                    checked={buttonOverlay.enabled}
                    label="Toggle Button Ring"
                    onClick={() => {
                      const nextEnabled = !buttonOverlay.enabled;
                      onUpdateButtonOverlay({
                        enabled: nextEnabled,
                        locked: false,
                      });
                      if (nextEnabled) {
                        setOverlaySub('button');
                      }
                    }}
                  />
                </div>

                <div className="flex items-center justify-between p-2 rounded-lg bg-[#100d11] border border-[#261f24]">
                  <button
                    type="button"
                    onClick={() => setOverlaySub('crosshair')}
                    className="inline-flex items-center gap-2 text-xs font-medium text-white cursor-pointer flex-1 text-left"
                  >
                    <span
                      className="w-5 h-5 rounded-md flex items-center justify-center shrink-0"
                      style={{ backgroundColor: crosshair.color }}
                    >
                      <Crosshair className="w-3 h-3 text-white" />
                    </span>
                    <span>Crosshair</span>
                    <ChevronRight className="w-3 h-3 text-rose-400" />
                  </button>
                  <MiniSwitch
                    checked={crosshair.enabled}
                    label="Toggle Crosshair"
                    onClick={() => {
                      const nextEnabled = !crosshair.enabled;
                      onUpdateCrosshair({ enabled: nextEnabled });
                      if (nextEnabled) {
                        setOverlaySub('crosshair');
                      }
                    }}
                  />
                </div>

                <div className="flex items-center justify-between p-2 rounded-lg bg-[#100d11] border border-[#261f24]">
                  <span className="inline-flex items-center gap-2 text-xs font-medium text-zinc-200">
                    <Focus className="w-3.5 h-3.5 text-rose-400" />
                    <span>Focus Guide</span>
                  </span>
                  <MiniSwitch
                    checked={toggles.aimFocusGuide}
                    label="Toggle Focus Guide"
                    onClick={() =>
                      onUpdateToggles({ aimFocusGuide: !toggles.aimFocusGuide })
                    }
                  />
                </div>

                <div className="flex items-center justify-between p-2 rounded-lg bg-[#100d11] border border-[#261f24]">
                  <span className="inline-flex items-center gap-2 text-xs font-medium text-zinc-200">
                    <Move className="w-3.5 h-3.5 text-rose-400" />
                    <span>Smooth Drag Note</span>
                  </span>
                  <MiniSwitch
                    checked={toggles.smoothDragGuide}
                    label="Toggle Smooth Drag"
                    onClick={() =>
                      onUpdateToggles({ smoothDragGuide: !toggles.smoothDragGuide })
                    }
                  />
                </div>

                <div className="flex items-center justify-between p-2 rounded-lg bg-[#100d11] border border-[#261f24]">
                  <span className="inline-flex items-center gap-2 text-xs font-medium text-zinc-200">
                    <Scan className="w-3.5 h-3.5 text-rose-400" />
                    <span>Scope Stability</span>
                  </span>
                  <MiniSwitch
                    checked={toggles.stabilizeScopeGuide}
                    label="Toggle Scope Stability"
                    onClick={() =>
                      onUpdateToggles({
                        stabilizeScopeGuide: !toggles.stabilizeScopeGuide,
                      })
                    }
                  />
                </div>
              </div>
            )}

            {/* Crosshair Sub-Editor */}
            {tab === 'overlays' && overlaySub === 'crosshair' && (
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => setOverlaySub('list')}
                  className="text-[11px] text-rose-400 cursor-pointer"
                >
                  ← Back
                </button>
                <div className="grid grid-cols-5 gap-1.5">
                  {CROSSHAIR_STYLES.map((shape) => (
                    <button
                      key={shape}
                      type="button"
                      aria-label={shape}
                      onClick={() => onUpdateCrosshair({ shape })}
                      className={`h-9 rounded-lg flex items-center justify-center border cursor-pointer ${
                        crosshair.shape === shape
                          ? 'bg-rose-600/25 border-rose-400'
                          : 'bg-[#0e0b0f] border-[#2d2329]'
                      }`}
                    >
                      <CrosshairGlyph
                        shape={shape}
                        color={crosshair.color}
                        size={18}
                        thickness={2}
                      />
                    </button>
                  ))}
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] text-zinc-400">Color</span>
                    <label className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[#0e0b0f] border border-[#2d2329] text-[10px] font-mono text-zinc-200 cursor-pointer hover:border-rose-400">
                      <Palette className="w-3 h-3 text-rose-400" />
                      <span>Custom</span>
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-white/40"
                        style={{ backgroundColor: crosshair.color }}
                      />
                      <input
                        type="color"
                        value={crosshair.color}
                        onChange={(e) => onUpdateCrosshair({ color: e.target.value })}
                        className="sr-only"
                        aria-label="Pick custom crosshair color"
                      />
                    </label>
                  </div>
                  <div className="grid grid-cols-6 gap-1.5">
                    {PALETTE_SWATCHES.map((c) => (
                      <button
                        key={c}
                        type="button"
                        aria-label={`Color ${c}`}
                        onClick={() => onUpdateCrosshair({ color: c })}
                        className={`w-7 h-7 rounded-full border-2 cursor-pointer ${
                          crosshair.color.toLowerCase() === c.toLowerCase()
                            ? 'border-white scale-105'
                            : 'border-white/10'
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] text-zinc-300">
                    <span>Size</span>
                    <span className="font-mono">{crosshair.size}px</span>
                  </div>
                  <input
                    type="range"
                    min={14}
                    max={48}
                    value={crosshair.size}
                    onChange={(e) => onUpdateCrosshair({ size: Number(e.target.value) })}
                    className="sensi-slider"
                  />
                </div>
              </div>
            )}

            {/* Full Button Ring Customizer (Style, Color, Size, Opacity, Lock!) */}
            {tab === 'overlays' && overlaySub === 'button' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setOverlaySub('list')}
                    className="text-[11px] text-rose-400 cursor-pointer"
                  >
                    ← Back
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateButtonOverlay({ locked: !buttonOverlay.locked })
                    }
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-semibold border cursor-pointer ${
                      buttonOverlay.locked
                        ? 'bg-rose-600 text-white border-rose-300'
                        : 'bg-[#221a20] text-zinc-200 border-[#382b33]'
                    }`}
                  >
                    {buttonOverlay.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                    {buttonOverlay.locked ? 'Locked' : 'Lock'}
                  </button>
                </div>

                {/* Live Mini Preview */}
                <div className="flex items-center justify-center py-2.5 rounded-xl bg-[#0e0b0f] border border-[#2a2026]">
                  <div
                    className="w-16 h-16 rounded-full relative flex items-center justify-center"
                    style={{
                      opacity: buttonOverlay.opacity,
                      border:
                        buttonOverlay.style === 'dashed-ring'
                          ? `2.5px dashed ${buttonOverlay.color}`
                          : buttonOverlay.style === 'tinted-dot'
                          ? `2px solid ${buttonOverlay.color}`
                          : `2.5px solid ${buttonOverlay.color}`,
                      backgroundColor:
                        buttonOverlay.style === 'tinted-dot'
                          ? `${buttonOverlay.color}30`
                          : `${buttonOverlay.color}1a`,
                      boxShadow: `0 0 18px -5px ${buttonOverlay.color}`,
                    }}
                  >
                    {buttonOverlay.style === 'cross-circle' && (
                      <>
                        <span
                          className="absolute inset-x-0 h-[1.5px] pointer-events-none"
                          style={{ backgroundColor: buttonOverlay.color, opacity: 0.7 }}
                        />
                        <span
                          className="absolute inset-y-0 w-[1.5px] pointer-events-none"
                          style={{ backgroundColor: buttonOverlay.color, opacity: 0.7 }}
                        />
                      </>
                    )}
                    <ButtonCenterGlyph
                      icon={buttonOverlay.centerIcon ?? 'cross'}
                      color={buttonOverlay.color}
                      size={20}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-1.5">
                  {BUTTON_STYLES.map((item) => {
                    const selected = buttonOverlay.style === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onUpdateButtonOverlay({ style: item.id })}
                        className={`py-1.5 rounded-lg text-[10px] font-semibold border cursor-pointer ${
                          selected
                            ? 'bg-rose-600 text-white border-rose-300'
                            : 'bg-[#0e0b0f] text-zinc-300 border-[#2d2329]'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                <div>
                  <span className="block text-[10px] text-zinc-400 mb-1.5">Center Icon</span>
                  <div className="grid grid-cols-4 gap-1.5">
                    {BUTTON_CENTER_ICONS.map((item) => {
                      const active = (buttonOverlay.centerIcon ?? 'cross') === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => onUpdateButtonOverlay({ centerIcon: item.id })}
                          className={`py-1.5 rounded-lg flex flex-col items-center justify-center gap-0.5 border cursor-pointer ${
                            active
                              ? 'bg-rose-600/20 border-rose-400 text-white'
                              : 'bg-[#0e0b0f] border-[#2d2329] text-zinc-300'
                          }`}
                        >
                          <ButtonCenterGlyph
                            icon={item.id}
                            color={active ? buttonOverlay.color : '#d4d4d8'}
                            size={14}
                            preview
                          />
                          <span className="text-[9px] leading-none">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] text-zinc-400">Color</span>
                    <label className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[#0e0b0f] border border-[#2d2329] text-[10px] font-mono text-zinc-200 cursor-pointer hover:border-rose-400">
                      <Palette className="w-3 h-3 text-rose-400" />
                      <span>Custom</span>
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-white/40"
                        style={{ backgroundColor: buttonOverlay.color }}
                      />
                      <input
                        type="color"
                        value={buttonOverlay.color}
                        onChange={(e) => onUpdateButtonOverlay({ color: e.target.value })}
                        className="sr-only"
                        aria-label="Pick custom fire button ring color"
                      />
                    </label>
                  </div>
                  <div className="grid grid-cols-6 gap-1.5">
                    {PALETTE_SWATCHES.map((c) => (
                      <button
                        key={c}
                        type="button"
                        aria-label={`Ring color ${c}`}
                        onClick={() => onUpdateButtonOverlay({ color: c })}
                        className={`w-7 h-7 rounded-full border-2 cursor-pointer ${
                          buttonOverlay.color.toLowerCase() === c.toLowerCase()
                            ? 'border-white scale-105'
                            : 'border-white/10'
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] text-zinc-300">
                      <span>Ring Size</span>
                      <span className="font-mono">{buttonOverlay.size}px</span>
                    </div>
                    <input
                      type="range"
                      min={68}
                      max={240}
                      value={buttonOverlay.size}
                      onChange={(e) =>
                        onUpdateButtonOverlay({ size: Number(e.target.value) })
                      }
                      className="sensi-slider"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] text-zinc-300">
                      <span>Opacity</span>
                      <span className="font-mono">
                        {Math.round(buttonOverlay.opacity * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={100}
                      value={Math.round(buttonOverlay.opacity * 100)}
                      onChange={(e) =>
                        onUpdateButtonOverlay({ opacity: Number(e.target.value) / 100 })
                      }
                      className="sensi-slider"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: Area Priority */}
            {tab === 'area' && (
              <div className="flex flex-col items-center justify-center py-5 gap-3 text-center">
                <div className="relative w-32 h-24 flex items-center justify-center">
                  <span className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-rose-500 rounded-tl-lg" />
                  <span className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-rose-500 rounded-tr-lg" />
                  <span className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-rose-500 rounded-bl-lg" />
                  <span className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-rose-500 rounded-br-lg" />
                  <span className="w-10 h-10 rounded-full border border-white flex items-center justify-center">
                    <span className="w-2 h-2 rounded-full bg-white" />
                  </span>
                </div>
                <div className="font-mono text-[11px] text-zinc-300 tabular-nums">
                  [ {window.innerWidth}×{window.innerHeight} ]
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateToggles({ areaPrioritized: true });
                    onNotify('Touch area prioritized.');
                  }}
                  className="px-5 py-1.5 rounded-full bg-rose-600 text-[11px] font-semibold text-white cursor-pointer"
                >
                  {toggles.areaPrioritized ? 'PRIORITIZED' : 'PRIORITIZE'}
                </button>
              </div>
            )}

            {/* TAB 4: Phone Icon Grid → Clicking replaces list with locked sensitivity + Back button! */}
            {tab === 'display' && (
              <>
                {selectedPhone ? (
                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={() => onSelectPhone(null)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#201920] border border-rose-500/40 text-[11px] font-semibold text-white cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5 text-rose-400" />
                      <span>Back to Phones</span>
                    </button>
                    <ReadOnlySensiView
                      title={selectedPhone.model}
                      general={selectedPhone.general}
                      redDot={selectedPhone.redDot}
                      scope2x={selectedPhone.scope2x}
                      scope4x={selectedPhone.scope4x}
                      sniperScope={selectedPhone.sniperScope}
                      freeLook={selectedPhone.freeLook}
                      fireButtonSize={selectedPhone.fireButtonSize}
                      dpi={selectedPhone.dpi}
                      compact
                      onNotify={onNotify}
                    />
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <input
                      type="text"
                      value={phoneQuery}
                      onChange={(e) => setPhoneQuery(e.target.value)}
                      placeholder="Search phone..."
                      className="w-full h-8 px-2.5 rounded-lg bg-[#0b090c] border border-[#2d2228] text-[11px] text-white placeholder:text-zinc-600 focus:outline-none focus:border-rose-500"
                    />
                    <div className="grid grid-cols-2 gap-1.5">
                      {filteredPhones.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => onSelectPhone(p)}
                          className="p-2.5 rounded-xl border bg-[#100d11] border-[#261f24] hover:border-rose-400 hover:bg-rose-950/25 flex flex-col items-center text-center gap-1.5 cursor-pointer transition-colors"
                        >
                          <span className="w-8 h-8 rounded-lg bg-rose-600/15 border border-rose-500/40 flex items-center justify-center">
                            <Smartphone className="w-4 h-4 text-rose-400" />
                          </span>
                          <span className="text-[10px] font-semibold text-white leading-tight">
                            {p.model}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* TAB 5: FULL Booster & Launch Panel */}
            {tab === 'booster' && (
              <div className="space-y-2.5">
                <div className="rounded-xl bg-gradient-to-r from-[#5c0d1b] to-[#7f1225] border border-rose-500/50 p-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white">Free Fire</div>
                    <div className="text-[10px] font-mono text-rose-100/80">
                      DPI {sensi.recommendedDpi} · {sensi.fireButtonSize}%
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNotify('Android APK launches Free Fire with overlay.')}
                    aria-label="Launch Free Fire"
                    className="w-8 h-8 rounded-full bg-rose-500 text-white flex items-center justify-center cursor-pointer shrink-0"
                  >
                    <Rocket className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between p-2 rounded-lg bg-[#100d11] border border-[#261f24]">
                    <span className="inline-flex items-center gap-1.5 text-zinc-200">
                      <BellOff className="w-3.5 h-3.5 text-rose-400" /> DND
                    </span>
                    <MiniSwitch
                      checked={toggles.dndEnabled}
                      label="Toggle DND"
                      onClick={() => onUpdateToggles({ dndEnabled: !toggles.dndEnabled })}
                    />
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-lg bg-[#100d11] border border-[#261f24]">
                    <span className="inline-flex items-center gap-1.5 text-zinc-200">
                      <Trash2 className="w-3.5 h-3.5 text-rose-400" /> Cache
                    </span>
                    <button
                      type="button"
                      onClick={onClearCache}
                      className="px-2.5 py-0.5 rounded-full bg-[#241b22] text-[10px] font-semibold text-white cursor-pointer"
                    >
                      Clean
                    </button>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-lg bg-[#100d11] border border-[#261f24]">
                    <span className="inline-flex items-center gap-1.5 text-zinc-200 font-mono text-[11px]">
                      FPS Metric
                    </span>
                    <MiniSwitch
                      checked={toggles.fpsOverlayEnabled}
                      label="Toggle FPS Metric"
                      onClick={() =>
                        onUpdateToggles({ fpsOverlayEnabled: !toggles.fpsOverlayEnabled })
                      }
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  {BOOSTER_MODES.map((m) => {
                    const Icon = m.icon;
                    const active = toggles.boosterProfile === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => onUpdateToggles({ boosterProfile: m.id })}
                        className={`p-2 rounded-xl border text-left cursor-pointer flex items-center justify-between gap-1 ${
                          active
                            ? 'bg-rose-950/40 border-rose-400 text-white'
                            : 'bg-[#100d11] border-[#261f24] text-zinc-300'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-medium truncate">
                          <Icon className="w-3 h-3 text-rose-400 shrink-0" />
                          {m.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
