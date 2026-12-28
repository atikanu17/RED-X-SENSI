export type NavTab = 'panel' | 'builder';

export type PanelRailTab = 'generator' | 'overlays' | 'area' | 'display' | 'booster';

export type PlaystyleTag = 'Insta Player' | 'Insane Drive' | 'One-Tap Drag' | 'Balanced' | 'Sniper Pro';

export type PhoneBrandGroup =
  | 'All'
  | 'Samsung'
  | 'Xiaomi / POCO'
  | 'iPhone'
  | 'Realme'
  | 'iQOO / Vivo'
  | 'Infinix / Tecno'
  | 'OnePlus / Gaming';

export type PhoneCameraLayout =
  | 'triple-vertical'
  | 'quad-square'
  | 'visor-bar'
  | 'island-circle'
  | 'diagonal-dual'
  | 'gaming-led';

export interface PhoneProfile {
  id: string;
  brand: Exclude<PhoneBrandGroup, 'All'>;
  model: string;
  ram: string;
  refreshHz: string;
  screenSize: string;
  cameraLayout: PhoneCameraLayout;
  bodyFrom: string;
  bodyTo: string;
  accent: string;
  general: number;
  redDot: number;
  scope2x: number;
  scope4x: number;
  sniperScope: number;
  freeLook: number;
  dpi: number;
  fireButtonSize: number;
}

export type CrosshairShape =
  | 'star'
  | 'brackets'
  | 'arc-ring'
  | 'target'
  | 'radial'
  | 'classic'
  | 'x-scope'
  | 'micro-dots'
  | 'thick-ring'
  | 'dash-ring';

export type ButtonRingStyle = 'solid-ring' | 'tinted-dot' | 'dashed-ring' | 'cross-circle';

export type ButtonCenterIcon =
  | 'dot'
  | 'cross'
  | 'x-mark'
  | 'crosshair'
  | 'target'
  | 'flame'
  | 'skull'
  | 'crown'
  | 'zap'
  | 'shield'
  | 'star'
  | 'none';

export type BoosterProfile = 'quick-start' | 'performance' | 'high-performance' | 'battery-saver';

export interface SensitivityPreset {
  id: string;
  name: string;
  deviceTier: string;
  playstyle: PlaystyleTag;
  general: number;
  redDot: number;
  scope2x: number;
  scope4x: number;
  sniperScope: number;
  freeLook: number;
  recommendedDpi: number;
  fireButtonSize: number;
  touchResponse: 'Standard' | 'High' | 'Ultra';
  notes: string;
  updatedAt: string;
}

export interface AccessKey {
  id: string;
  key: string;
  label: string;
  tier: 'Standard' | 'VIP' | 'Lifetime';
  expiresAt: string;
  active: boolean;
  uses: number;
  createdAt: string;
}

export interface SecurityRules {
  signatureCheckEnabled: boolean;
  expectedSignatureSha256: string;
  blockModToolsEnabled: boolean;
  antiDebugEnabled: boolean;
  fridaHookDetection: boolean;
  crashOnTamper: boolean;
  obfuscateTelegramUrl: boolean;
  autoTelegramOnLaunch: boolean;
  lockTelegramEdit: boolean;
}

export interface CrosshairConfig {
  enabled: boolean;
  shape: CrosshairShape;
  color: string;
  size: number;
  thickness: number;
  gap: number;
  opacity: number;
  offsetX: number;
  offsetY: number;
}

export interface FireButtonOverlayConfig {
  enabled: boolean;
  locked: boolean;
  style: ButtonRingStyle;
  centerIcon: ButtonCenterIcon;
  color: string;
  size: number;
  opacity: number;
}

export interface OverlayToggles {
  aimFocusGuide: boolean;
  smoothDragGuide: boolean;
  stabilizeScopeGuide: boolean;
  dndEnabled: boolean;
  fpsOverlayEnabled: boolean;
  boosterProfile: BoosterProfile;
  areaPrioritized: boolean;
}

export interface AppConfig {
  appName: string;
  packageName: string;
  versionName: string;
  logoUrl: string;
  telegramUrl: string;
  announcement: string;
  maintenanceMode: boolean;
  requirePassword: boolean;
  adminPassword: string;
  security: SecurityRules;
}

export interface ActivityLogEntry {
  id: string;
  timestamp: string;
  actor: 'User' | 'Admin' | 'Security' | 'System';
  event: string;
  detail: string;
  severity: 'info' | 'success' | 'warning' | 'danger';
}
