import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BatteryCharging,
  BellOff,
  ChevronRight,
  Crosshair,
  ExternalLink,
  Focus,
  Hourglass,
  Layers,
  Lock,
  Move,
  Palette,
  Rocket,
  Scan,
  Search,
  SlidersHorizontal,
  Smartphone,
  Target,
  Trash2,
  TrendingUp,
  Unlock,
  Wrench,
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
  PhoneBrandGroup,
  PhoneProfile,
  SensitivityPreset,
} from '../types';
import { PALETTE_SWATCHES } from '../data/defaults';
import { PHONE_BRAND_GROUPS, PHONE_CATALOG } from '../data/phones';
import { CrosshairGlyph } from './CrosshairOverlay';
import { BUTTON_CENTER_ICONS, ButtonCenterGlyph } from './ButtonCenterGlyph';
import { ReadOnlySensiView } from './ReadOnlySensiView';
import { OrbitLogo } from './OrbitLogo';
import { GlowButton } from './GlowButton';

interface RedXPanelViewProps {
  appName: string;
  logoUrl: string;
  telegramUrl: string;
  announcement: string;
  overlayPermissionGranted: boolean;
  onGrantOverlayPermission: () => void;
  floatingVisible: boolean;
  onOpenFloating: () => void;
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
  onGoToBuilder: () => void;
}

const RAIL_ITEMS: {
  id: PanelRailTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'generator', label: 'Sensi', icon: SlidersHorizontal },
  { id: 'overlays', label: 'Overlays', icon: Wrench },
  { id: 'area', label: 'Area', icon: Scan },
  { id: 'display', label: 'Phones', icon: Smartphone },
  { id: 'booster', label: 'Boost', icon: Zap },
];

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
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'quick-start', label: 'Quick Start', desc: 'Fast launch profile', icon: Hourglass },
  { id: 'performance', label: '+Performance', desc: 'Balanced frame pacing', icon: Zap },
  {
    id: 'high-performance',
    label: 'High Performance',
    desc: 'Max touch responsiveness',
    icon: TrendingUp,
  },
  {
    id: 'battery-saver',
    label: 'Battery Saver',
    desc: 'Lower screen thermal draw',
    icon: BatteryCharging,
  },
];

const ToggleSwitch: React.FC<{
  checked: boolean;
  onChange: () => void;
  label: string;
}> = ({ checked, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={onChange}
    className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full transition-colors cursor-pointer border ${
      checked
        ? 'bg-rose-600 border-rose-400/70 shadow-[0_0_16px_-4px_rgba(225,29,72,0.85)]'
        : 'bg-[#201a1f] border-[#352a32]'
    }`}
  >
    <span
      className={`inline-block h-6 w-6 transform rounded-full bg-white shadow transition-transform duration-200 ${
        checked ? 'translate-x-7' : 'translate-x-1'
      }`}
    />
  </button>
);

export const RedXPanelView: React.FC<RedXPanelViewProps> = ({
  appName,
  logoUrl,
  telegramUrl,
  announcement,
  overlayPermissionGranted,
  onGrantOverlayPermission,
  floatingVisible,
  onOpenFloating,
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
  onGoToBuilder,
}) => {
  const [activeTab, setActiveTab] = useState<PanelRailTab>('generator');
  const [overlaySub, setOverlaySub] = useState<'list' | 'crosshair' | 'button'>('list');
  const [calibrating, setCalibrating] = useState(false);
  const [screenInfo, setScreenInfo] = useState({ w: 2226, h: 1080 });
  const [brandFilter, setBrandFilter] = useState<PhoneBrandGroup>('All');
  const [phoneSearch, setPhoneSearch] = useState('');

  useEffect(() => {
    const update = () => {
      setScreenInfo({
        w: Math.max(window.screen.width, window.innerWidth),
        h: Math.min(window.screen.height, window.innerHeight),
      });
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const filteredPhones = PHONE_CATALOG.filter((p) => {
    const matchBrand = brandFilter === 'All' || p.brand === brandFilter;
    const q = phoneSearch.trim().toLowerCase();
    const matchText =
      !q || p.model.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q);
    return matchBrand && matchText;
  });

  const handlePrioritizeArea = () => {
    if (calibrating) return;
    setCalibrating(true);
    window.setTimeout(() => {
      setCalibrating(false);
      onUpdateToggles({ areaPrioritized: true });
      onNotify(`Touch area calibrated for ${screenInfo.w}×${screenInfo.h}.`);
    }, 850);
  };

  const handleLaunchGame = () => {
    onNotify('Android APK opens Free Fire with your active floating window.');
    if (!floatingVisible) {
      onOpenFloating();
    }
  };

  return (
    <div className="space-y-6">
      {/* Compact Brand Header Strip */}
      <div className="rounded-2xl bg-[#121013] border border-[#2a2126] p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="flex items-center gap-4 min-w-0">
          <OrbitLogo src={logoUrl} alt={appName} size="md" fast />
          <div className="min-w-0">
            <h1 className="font-display text-3xl font-bold text-white tracking-wide leading-none">
              {appName}
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-zinc-400 leading-relaxed max-w-xl">
              {announcement}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {!overlayPermissionGranted ? (
            <GlowButton onClick={onGrantOverlayPermission}>
              <Layers className="w-4 h-4 shrink-0" />
              <span>Allow Floating Logo</span>
            </GlowButton>
          ) : (
            <GlowButton onClick={onOpenFloating}>
              <Layers className="w-4 h-4 shrink-0" />
              <span>{floatingVisible ? 'Expand Floating' : 'Show Floating Logo'}</span>
            </GlowButton>
          )}
          <GlowButton variant="secondary" onClick={onGoToBuilder}>
            <span>APK / APZ Export</span>
          </GlowButton>
        </div>
      </div>

      {/* Main 5-Tab Vertical Rail Console */}
      <div className="rounded-3xl bg-[#0f0d10] border border-[#2b2026] p-4 sm:p-5 flex gap-4 sm:gap-5 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)]">
        {/* Left Vertical Rail */}
        <aside className="flex flex-col items-center gap-3 shrink-0 pt-1">
          <span className="text-[11px] font-medium text-zinc-400 mb-1">Functions</span>
          {RAIL_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                title={item.label}
                aria-label={item.label}
                onClick={() => {
                  setActiveTab(item.id);
                  if (item.id === 'overlays') setOverlaySub('list');
                }}
                className={`w-13 h-13 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center transition-all cursor-pointer border ${
                  isActive
                    ? 'bg-gradient-to-br from-rose-500 to-rose-700 text-white border-rose-300/60 shadow-[0_0_24px_-6px_rgba(225,29,72,0.9)]'
                    : 'bg-[#120f13] text-zinc-200 border-rose-600/55 hover:border-rose-400 hover:bg-rose-950/30'
                }`}
              >
                <Icon className="w-6 h-6" />
              </button>
            );
          })}
          <a
            href={telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open Telegram"
            className="mt-auto w-13 h-13 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center border border-[#32242c] bg-[#130f14] text-rose-400 hover:border-rose-500"
          >
            <ExternalLink className="w-5 h-5" />
          </a>
        </aside>

        {/* Content Surface */}
        <div className="flex-1 min-w-0 rounded-2xl bg-[#161317] border border-[#2a2126] p-5 sm:p-6 flex flex-col">
          {/* TAB 1: Fixed Read-Only Sensitivity (NO sliders!) */}
          {activeTab === 'generator' && (
            <div className="space-y-4 flex-1">
              <h2 className="font-display text-3xl font-bold text-white tracking-wide leading-tight">
                RED X Sensitivity
              </h2>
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
                onNotify={onNotify}
              />
            </div>
          )}

          {/* TAB 2: Aim & Button Overlays */}
          {activeTab === 'overlays' && (
            <div className="space-y-5 flex-1">
              {overlaySub !== 'list' && (
                <div className="flex items-center justify-between pb-3 border-b border-[#292025]">
                  <button
                    type="button"
                    onClick={() => setOverlaySub('list')}
                    className="text-xs font-medium text-rose-400 hover:text-rose-300 cursor-pointer"
                  >
                    ← Back to Overlays
                  </button>
                  <span className="text-xs font-semibold text-zinc-300">
                    {overlaySub === 'crosshair' ? 'Crosshair Customizer' : 'Fire Button Ring'}
                  </span>
                </div>
              )}

              {overlaySub === 'list' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between pb-2">
                    <h2 className="font-display text-3xl font-bold text-white tracking-wide">
                      Overlay Controls
                    </h2>
                    <span className="text-xs text-zinc-500">Tap row to customize</span>
                  </div>

                  {/* Fire Button Ring Row */}
                  <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#110e12] border border-[#292025]">
                    <button
                      type="button"
                      onClick={() => setOverlaySub('button')}
                      className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer group"
                    >
                      <span
                        className="w-10 h-10 rounded-xl text-white flex items-center justify-center shrink-0 border border-white/15"
                        style={{ backgroundColor: buttonOverlay.color }}
                      >
                        <ButtonCenterGlyph
                          icon={buttonOverlay.centerIcon ?? 'cross'}
                          color="#ffffff"
                          size={20}
                          preview
                        />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 text-sm font-semibold text-white group-hover:text-rose-300 transition-colors">
                          <span>Button Ring</span>
                          <ChevronRight className="w-3.5 h-3.5 text-rose-400" />
                        </div>
                        <div className="text-[11px] text-zinc-500 truncate">
                          Colors, center icon, size, opacity & Lock
                        </div>
                      </div>
                    </button>
                    <ToggleSwitch
                      checked={buttonOverlay.enabled}
                      label="Toggle Button Ring Overlay"
                      onChange={() => {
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

                  {/* Crosshair Row */}
                  <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#110e12] border border-[#292025]">
                    <button
                      type="button"
                      onClick={() => setOverlaySub('crosshair')}
                      className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer group"
                    >
                      <span
                        className="w-10 h-10 rounded-xl text-white flex items-center justify-center shrink-0 border border-white/15"
                        style={{ backgroundColor: crosshair.color }}
                      >
                        <Crosshair className="w-5 h-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 text-sm font-semibold text-white group-hover:text-rose-300 transition-colors">
                          <span>Crosshair</span>
                          <ChevronRight className="w-3.5 h-3.5 text-rose-400" />
                        </div>
                        <div className="text-[11px] text-zinc-500 truncate">
                          10 reticle styles, custom colors & position
                        </div>
                      </div>
                    </button>
                    <ToggleSwitch
                      checked={crosshair.enabled}
                      label="Toggle Crosshair Overlay"
                      onChange={() => {
                        const nextEnabled = !crosshair.enabled;
                        onUpdateCrosshair({ enabled: nextEnabled });
                        if (nextEnabled) {
                          setOverlaySub('crosshair');
                        }
                      }}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#110e12] border border-[#292025]">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-10 h-10 rounded-xl bg-rose-600/85 text-white flex items-center justify-center shrink-0">
                        <Focus className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-white">Focus Guide</div>
                        <div className="text-[11px] text-zinc-500">
                          Center-screen aiming habit reference
                        </div>
                      </div>
                    </div>
                    <ToggleSwitch
                      checked={toggles.aimFocusGuide}
                      label="Toggle Focus Guide"
                      onChange={() =>
                        onUpdateToggles({ aimFocusGuide: !toggles.aimFocusGuide })
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#110e12] border border-[#292025]">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-10 h-10 rounded-xl bg-rose-600/85 text-white flex items-center justify-center shrink-0">
                        <Move className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-white">Smooth Drag Note</div>
                        <div className="text-[11px] text-zinc-500">
                          Steady vertical drag pacing reminder
                        </div>
                      </div>
                    </div>
                    <ToggleSwitch
                      checked={toggles.smoothDragGuide}
                      label="Toggle Smooth Drag Guide"
                      onChange={() =>
                        onUpdateToggles({ smoothDragGuide: !toggles.smoothDragGuide })
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#110e12] border border-[#292025]">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-10 h-10 rounded-xl bg-rose-600/85 text-white flex items-center justify-center shrink-0">
                        <Scan className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-white">
                          Scope Stability Profile
                        </div>
                        <div className="text-[11px] text-zinc-500">
                          Balanced 2x / 4x control profile flag
                        </div>
                      </div>
                    </div>
                    <ToggleSwitch
                      checked={toggles.stabilizeScopeGuide}
                      label="Toggle Scope Stability"
                      onChange={() =>
                        onUpdateToggles({
                          stabilizeScopeGuide: !toggles.stabilizeScopeGuide,
                        })
                      }
                    />
                  </div>
                </div>
              )}

              {/* Crosshair Sub-Editor */}
              {overlaySub === 'crosshair' && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-white">Enable Crosshair</span>
                    <ToggleSwitch
                      checked={crosshair.enabled}
                      label="Enable Crosshair"
                      onChange={() =>
                        onUpdateCrosshair({ enabled: !crosshair.enabled })
                      }
                    />
                  </div>

                  <div>
                    <div className="text-xs font-medium text-zinc-300 mb-2.5">Extreme Style</div>
                    <div className="grid grid-cols-5 gap-2">
                      {CROSSHAIR_STYLES.map((shape) => {
                        const selected = crosshair.shape === shape;
                        return (
                          <button
                            key={shape}
                            type="button"
                            aria-label={`Style ${shape}`}
                            onClick={() => onUpdateCrosshair({ shape })}
                            className={`h-14 rounded-xl flex items-center justify-center border transition-all cursor-pointer ${
                              selected
                                ? 'bg-rose-600/25 border-rose-400 shadow-[0_0_16px_-6px_rgba(225,29,72,0.9)]'
                                : 'bg-[#100d11] border-rose-700/45 hover:border-rose-400'
                            }`}
                          >
                            <CrosshairGlyph
                              shape={shape}
                              color={selected ? crosshair.color : '#f4f4f5'}
                              size={26}
                              thickness={2}
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="text-xs font-medium text-zinc-300">Color</span>
                      <label className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#100d11] border border-[#2f232a] text-[11px] font-mono text-zinc-200 cursor-pointer hover:border-rose-400">
                        <Palette className="w-3.5 h-3.5 text-rose-400" />
                        <span>Custom</span>
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-white/40"
                          style={{ backgroundColor: crosshair.color }}
                        />
                        <span className="uppercase">{crosshair.color}</span>
                        <input
                          type="color"
                          value={crosshair.color}
                          onChange={(e) => onUpdateCrosshair({ color: e.target.value })}
                          className="sr-only"
                          aria-label="Pick custom crosshair color"
                        />
                      </label>
                    </div>
                    <div className="grid grid-cols-6 sm:grid-cols-12 gap-2">
                      {PALETTE_SWATCHES.map((swatch) => {
                        const active = crosshair.color.toLowerCase() === swatch.toLowerCase();
                        return (
                          <button
                            key={swatch}
                            type="button"
                            aria-label={`Color ${swatch}`}
                            onClick={() => onUpdateCrosshair({ color: swatch })}
                            className={`w-8 h-8 rounded-full transition-transform cursor-pointer border-2 ${
                              active ? 'border-white scale-110' : 'border-white/10 hover:scale-105'
                            }`}
                            style={{ backgroundColor: swatch }}
                          />
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-zinc-300">Size</span>
                        <span className="font-mono text-zinc-100">{crosshair.size}px</span>
                      </div>
                      <input
                        type="range"
                        min={14}
                        max={48}
                        value={crosshair.size}
                        onChange={(e) =>
                          onUpdateCrosshair({ size: Number(e.target.value) })
                        }
                        className="sensi-slider"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-zinc-300">Opacity</span>
                        <span className="font-mono text-zinc-100">
                          {Math.round(crosshair.opacity * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={20}
                        max={100}
                        value={Math.round(crosshair.opacity * 100)}
                        onChange={(e) =>
                          onUpdateCrosshair({ opacity: Number(e.target.value) / 100 })
                        }
                        className="sensi-slider"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-zinc-300">Position X</span>
                        <span className="font-mono text-zinc-100">{crosshair.offsetX}px</span>
                      </div>
                      <input
                        type="range"
                        min={-80}
                        max={80}
                        value={crosshair.offsetX}
                        onChange={(e) =>
                          onUpdateCrosshair({ offsetX: Number(e.target.value) })
                        }
                        className="sensi-slider"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-zinc-300">Position Y</span>
                        <span className="font-mono text-zinc-100">{crosshair.offsetY}px</span>
                      </div>
                      <input
                        type="range"
                        min={-80}
                        max={80}
                        value={crosshair.offsetY}
                        onChange={(e) =>
                          onUpdateCrosshair({ offsetY: Number(e.target.value) })
                        }
                        className="sensi-slider"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Fire Button Ring Sub-Editor (Size, Color, Style, Opacity & Lock) */}
              {overlaySub === 'button' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-white">Button Ring Overlay</div>
                      <div className="text-xs text-zinc-500">
                        Adjust size, color, style & lock position anytime.
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {buttonOverlay.enabled && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateButtonOverlay({ locked: !buttonOverlay.locked })
                          }
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                            buttonOverlay.locked
                              ? 'bg-rose-600 text-white border-rose-400'
                              : 'bg-[#1f191f] text-zinc-200 border-[#352a32]'
                          }`}
                        >
                          {buttonOverlay.locked ? (
                            <>
                              <Lock className="w-3.5 h-3.5" /> Locked
                            </>
                          ) : (
                            <>
                              <Unlock className="w-3.5 h-3.5 text-rose-400" /> Unlocked
                            </>
                          )}
                        </button>
                      )}
                      <ToggleSwitch
                        checked={buttonOverlay.enabled}
                        label="Enable Fire Button Ring"
                        onChange={() =>
                          onUpdateButtonOverlay({
                            enabled: !buttonOverlay.enabled,
                            locked: false,
                          })
                        }
                      />
                    </div>
                  </div>

                  {/* Live Ring Preview */}
                  <div className="flex items-center justify-center p-4 rounded-2xl bg-[#0e0b0f] border border-[#2a2026]">
                    <div
                      className="w-24 h-24 rounded-full relative flex items-center justify-center"
                      style={{
                        opacity: buttonOverlay.opacity,
                        border:
                          buttonOverlay.style === 'dashed-ring'
                            ? `3px dashed ${buttonOverlay.color}`
                            : buttonOverlay.style === 'tinted-dot'
                            ? `2px solid ${buttonOverlay.color}`
                            : `3px solid ${buttonOverlay.color}`,
                        backgroundColor:
                          buttonOverlay.style === 'tinted-dot'
                            ? `${buttonOverlay.color}30`
                            : `${buttonOverlay.color}1a`,
                        boxShadow: `0 0 24px -6px ${buttonOverlay.color}`,
                      }}
                    >
                      {buttonOverlay.style === 'cross-circle' && (
                        <>
                          <span
                            className="absolute inset-x-0 h-[2px] pointer-events-none"
                            style={{ backgroundColor: buttonOverlay.color, opacity: 0.7 }}
                          />
                          <span
                            className="absolute inset-y-0 w-[2px] pointer-events-none"
                            style={{ backgroundColor: buttonOverlay.color, opacity: 0.7 }}
                          />
                        </>
                      )}
                      <ButtonCenterGlyph
                        icon={buttonOverlay.centerIcon ?? 'cross'}
                        color={buttonOverlay.color}
                        size={28}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="text-xs font-medium text-zinc-300 mb-2.5">Ring Style</div>
                    <div className="grid grid-cols-4 gap-3">
                      {BUTTON_STYLES.map((item) => {
                        const selected = buttonOverlay.style === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => onUpdateButtonOverlay({ style: item.id })}
                            className={`h-20 rounded-2xl flex flex-col items-center justify-center gap-1 border transition-all cursor-pointer ${
                              selected
                                ? 'bg-rose-600/25 text-white border-rose-400'
                                : 'bg-[#100d11] text-zinc-200 border-[#2d2329] hover:border-rose-400/70'
                            }`}
                          >
                            <span
                              className={`w-9 h-9 rounded-full flex items-center justify-center relative ${
                                item.id === 'dashed-ring'
                                  ? 'border-2 border-dashed'
                                  : item.id === 'tinted-dot'
                                  ? 'bg-white/15 border'
                                  : 'border-2'
                              }`}
                              style={{ borderColor: selected ? buttonOverlay.color : '#e4e4e7' }}
                            >
                              {item.id === 'cross-circle' && (
                                <>
                                  <span className="absolute inset-x-0 h-[1.5px] bg-current" />
                                  <span className="absolute inset-y-0 w-[1.5px] bg-current" />
                                </>
                              )}
                              <span
                                className="w-1.5 h-1.5 rounded-full"
                                style={{
                                  backgroundColor: selected ? buttonOverlay.color : '#e4e4e7',
                                }}
                              />
                            </span>
                            <span className="text-[11px] font-medium">{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Center Icon Picker */}
                  <div>
                    <div className="text-xs font-medium text-zinc-300 mb-2.5">Center Icon</div>
                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                      {BUTTON_CENTER_ICONS.map((item) => {
                        const active = (buttonOverlay.centerIcon ?? 'cross') === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => onUpdateButtonOverlay({ centerIcon: item.id })}
                            className={`h-15 rounded-xl flex flex-col items-center justify-center gap-1 border transition-all cursor-pointer ${
                              active
                                ? 'bg-rose-600/20 border-rose-400 text-white shadow-[0_0_16px_-6px_rgba(225,29,72,0.8)]'
                                : 'bg-[#100d11] border-[#2d2329] text-zinc-300 hover:border-rose-400/70'
                            }`}
                          >
                            <ButtonCenterGlyph
                              icon={item.id}
                              color={active ? buttonOverlay.color : '#d4d4d8'}
                              size={18}
                              preview
                            />
                            <span className="text-[10px] font-medium leading-none">
                              {item.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Color Swatches + Custom Color Picker */}
                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="text-xs font-medium text-zinc-300">Color</span>
                      <label className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#100d11] border border-[#2f232a] text-[11px] font-mono text-zinc-200 cursor-pointer hover:border-rose-400">
                        <Palette className="w-3.5 h-3.5 text-rose-400" />
                        <span>Custom</span>
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-white/40"
                          style={{ backgroundColor: buttonOverlay.color }}
                        />
                        <span className="uppercase">{buttonOverlay.color}</span>
                        <input
                          type="color"
                          value={buttonOverlay.color}
                          onChange={(e) =>
                            onUpdateButtonOverlay({ color: e.target.value })
                          }
                          className="sr-only"
                          aria-label="Pick custom fire button ring color"
                        />
                      </label>
                    </div>
                    <div className="grid grid-cols-6 sm:grid-cols-12 gap-2">
                      {PALETTE_SWATCHES.map((swatch) => {
                        const active =
                          buttonOverlay.color.toLowerCase() === swatch.toLowerCase();
                        return (
                          <button
                            key={swatch}
                            type="button"
                            aria-label={`Button color ${swatch}`}
                            onClick={() => onUpdateButtonOverlay({ color: swatch })}
                            className={`w-8 h-8 rounded-full transition-transform cursor-pointer border-2 ${
                              active ? 'border-white scale-110' : 'border-white/10 hover:scale-105'
                            }`}
                            style={{ backgroundColor: swatch }}
                          />
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-zinc-300">Ring Size</span>
                        <span className="font-mono text-zinc-100">{buttonOverlay.size}px</span>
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
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-zinc-300">Opacity</span>
                        <span className="font-mono text-zinc-100">
                          {Math.round(buttonOverlay.opacity * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={20}
                        max={100}
                        value={Math.round(buttonOverlay.opacity * 100)}
                        onChange={(e) =>
                          onUpdateButtonOverlay({
                            opacity: Number(e.target.value) / 100,
                          })
                        }
                        className="sensi-slider"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Area Priority */}
          {activeTab === 'area' && (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-6 space-y-7">
              <h2 className="font-display text-3xl font-bold text-white tracking-wide">
                Area Priority
              </h2>

              <div className="relative w-64 h-44 flex items-center justify-center">
                <span className="absolute top-0 left-0 w-10 h-10 border-t-[4px] border-l-[4px] border-rose-500 rounded-tl-2xl" />
                <span className="absolute top-0 right-0 w-10 h-10 border-t-[4px] border-r-[4px] border-rose-500 rounded-tr-2xl" />
                <span className="absolute bottom-0 left-0 w-10 h-10 border-b-[4px] border-l-[4px] border-rose-500 rounded-bl-2xl" />
                <span className="absolute bottom-0 right-0 w-10 h-10 border-b-[4px] border-r-[4px] border-rose-500 rounded-br-2xl" />

                <div
                  className={`w-20 h-20 rounded-full border-2 flex items-center justify-center transition-transform duration-500 ${
                    calibrating
                      ? 'border-rose-400 scale-125'
                      : toggles.areaPrioritized
                      ? 'border-rose-400 shadow-[0_0_28px_rgba(225,29,72,0.55)]'
                      : 'border-white/90'
                  }`}
                >
                  <span className="w-3 h-3 rounded-full bg-white" />
                </div>
              </div>

              <div className="font-mono text-sm text-zinc-300 tabular-nums">
                [ Total area: {screenInfo.w}×{screenInfo.h} ]
              </div>

              <GlowButton
                onClick={handlePrioritizeArea}
                className="px-10 py-3 rounded-full tracking-wider"
              >
                <span>
                  {calibrating
                    ? 'CALIBRATING...'
                    : toggles.areaPrioritized
                    ? 'PRIORITIZED'
                    : 'PRIORITIZE'}
                </span>
              </GlowButton>
            </div>
          )}

          {/* TAB 4: Phone Icon Grid → Clicking replaces list with that phone's locked sensitivity + Back button! */}
          {activeTab === 'display' && (
            <div className="space-y-5 flex-1">
              {selectedPhone ? (
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onSelectPhone(null)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#201920] border border-rose-500/40 hover:border-rose-400 text-xs font-semibold text-white cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4 text-rose-400" />
                      <span>Back to Phones</span>
                    </button>
                    <div className="inline-flex items-center gap-2 text-sm font-semibold text-white">
                      <Smartphone className="w-4 h-4 text-rose-400" />
                      <span>{selectedPhone.model}</span>
                    </div>
                  </div>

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
                    onNotify={onNotify}
                  />
                </div>
              ) : (
                <>
                  <div>
                    <h2 className="font-display text-3xl font-bold text-white tracking-wide">
                      Select Phone ({PHONE_CATALOG.length})
                    </h2>
                    <p className="text-xs text-zinc-400 mt-1">
                      Tap your phone to open its unique locked sensitivity, Fire Button %, and DPI.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="relative">
                      <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={phoneSearch}
                        onChange={(e) => setPhoneSearch(e.target.value)}
                        placeholder="Search phone name..."
                        className="w-full h-10 pl-10 pr-3 rounded-xl bg-[#0e0b0f] border border-[#2f232a] text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-rose-500"
                      />
                    </div>

                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                      {PHONE_BRAND_GROUPS.map((group) => {
                        const active = brandFilter === group;
                        return (
                          <button
                            key={group}
                            type="button"
                            onClick={() => setBrandFilter(group)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                              active
                                ? 'bg-rose-600 text-white'
                                : 'bg-[#110e12] text-zinc-400 border border-[#2a2126] hover:text-white'
                            }`}
                          >
                            {group}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-3 max-h-[480px] overflow-y-auto pr-1">
                    {filteredPhones.map((phone) => (
                      <button
                        key={phone.id}
                        type="button"
                        onClick={() => onSelectPhone(phone)}
                        className="p-4 rounded-2xl border bg-[#110e12] border-[#292025] hover:border-rose-400 hover:bg-rose-950/25 flex flex-col items-center text-center gap-2.5 transition-all cursor-pointer group"
                      >
                        <span className="w-12 h-12 rounded-xl bg-rose-600/15 border border-rose-500/40 group-hover:bg-rose-600 group-hover:border-rose-300 flex items-center justify-center transition-colors">
                          <Smartphone className="w-6 h-6 text-rose-400 group-hover:text-white transition-colors" />
                        </span>
                        <span className="text-xs font-semibold text-white leading-snug">
                          {phone.model}
                        </span>
                      </button>
                    ))}
                  </div>
                  {filteredPhones.length === 0 && (
                    <div className="py-10 text-center text-sm text-zinc-500">
                      No phones match your search.
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* TAB 5: Booster & Performance */}
          {activeTab === 'booster' && (
            <div className="space-y-5 flex-1">
              <div className="rounded-2xl bg-gradient-to-r from-[#5c0d1b] via-[#7f1225] to-[#4a0b16] border border-rose-500/50 p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <OrbitLogo src={logoUrl} alt="Free Fire launch" size="sm" />
                  <div className="min-w-0">
                    <span className="inline-block px-3 py-0.5 rounded-full bg-rose-500 text-[11px] font-bold text-white">
                      Free Fire
                    </span>
                    <div className="mt-1 font-mono text-xs text-rose-100/85 tabular-nums">
                      DPI {sensi.recommendedDpi} · BTN {sensi.fireButtonSize}%
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleLaunchGame}
                  aria-label="Launch Free Fire with overlay"
                  className="w-12 h-12 rounded-full bg-rose-500 hover:bg-rose-400 text-white flex items-center justify-center shadow-[0_0_24px_rgba(244,63,94,0.7)] transition-transform active:scale-95 cursor-pointer shrink-0"
                >
                  <Rocket className="w-5 h-5" />
                </button>
              </div>

              <div className="rounded-2xl bg-[#110e12] border border-[#292025] divide-y divide-[#221b20]">
                <div className="flex items-center justify-between gap-3 p-3.5">
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-xl bg-rose-600 text-white flex items-center justify-center">
                      <BellOff className="w-4 h-4" />
                    </span>
                    <span className="text-sm font-medium text-white">Do Not Disturb</span>
                  </div>
                  <ToggleSwitch
                    checked={toggles.dndEnabled}
                    label="Toggle Do Not Disturb mode"
                    onChange={() =>
                      onUpdateToggles({ dndEnabled: !toggles.dndEnabled })
                    }
                  />
                </div>

                <div className="flex items-center justify-between gap-3 p-3.5">
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-xl bg-rose-600 text-white flex items-center justify-center">
                      <Trash2 className="w-4 h-4" />
                    </span>
                    <span className="text-sm font-medium text-white">Clear Cache</span>
                  </div>
                  <button
                    type="button"
                    onClick={onClearCache}
                    className="px-4 py-1.5 rounded-full bg-[#221a20] hover:bg-rose-600 border border-[#3a2a33] text-xs font-semibold text-white transition-colors cursor-pointer"
                  >
                    Clean
                  </button>
                </div>

                <div className="flex items-center justify-between gap-3 p-3.5">
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-xl bg-rose-600 text-white flex items-center justify-center font-mono text-[10px] font-bold">
                      FPS
                    </span>
                    <span className="text-sm font-medium text-white">FPS Metric Overlay</span>
                  </div>
                  <ToggleSwitch
                    checked={toggles.fpsOverlayEnabled}
                    label="Toggle live FPS metric overlay"
                    onChange={() =>
                      onUpdateToggles({ fpsOverlayEnabled: !toggles.fpsOverlayEnabled })
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {BOOSTER_MODES.map((mode) => {
                  const Icon = mode.icon;
                  const active = toggles.boosterProfile === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => {
                        onUpdateToggles({ boosterProfile: mode.id });
                        onNotify(`${mode.label} profile selected.`);
                      }}
                      className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                        active
                          ? 'bg-rose-950/35 border-rose-500 shadow-[0_0_20px_-10px_rgba(225,29,72,0.85)]'
                          : 'bg-[#110e12] border-[#292025] hover:border-rose-500/40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <Icon
                          className={`w-5 h-5 ${active ? 'text-rose-400' : 'text-zinc-200'}`}
                        />
                        <span
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                            active ? 'border-rose-500' : 'border-zinc-400'
                          }`}
                        >
                          {active && <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />}
                        </span>
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-white">{mode.label}</div>
                        <div className="text-xs text-zinc-500 mt-0.5">{mode.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
