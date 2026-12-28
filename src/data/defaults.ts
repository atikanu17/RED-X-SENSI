import type {
  AccessKey,
  ActivityLogEntry,
  AppConfig,
  CrosshairConfig,
  FireButtonOverlayConfig,
  OverlayToggles,
  SensitivityPreset,
} from '../types';

export const LOCKED_TELEGRAM_URL = 'https://t.me/only_teenex2';
export const DEFAULT_LOGO_URL =
  'https://i.postimg.cc/c1Bs47BG/file-00000000ceec9211b84e93a97b2f5af5.png';

export const PALETTE_SWATCHES = [
  '#e11d48',
  '#ef4444',
  '#f97316',
  '#facc15',
  '#84cc16',
  '#22c55e',
  '#14b8a6',
  '#06b6d4',
  '#38bdf8',
  '#a855f7',
  '#ec4899',
  '#ffffff',
];

export const DEFAULT_FIXED_SENSI: SensitivityPreset = {
  id: 'default-fixed-sensi',
  name: 'RED X Standard',
  deviceTier: 'Universal',
  playstyle: 'Balanced',
  general: 192,
  redDot: 176,
  scope2x: 162,
  scope4x: 146,
  sniperScope: 98,
  freeLook: 160,
  recommendedDpi: 560,
  fireButtonSize: 49,
  touchResponse: 'Ultra',
  notes: 'Unified baseline sensitivity shown to every user on launch. Pick a phone in Device Mode for a device-specific profile.',
  updatedAt: '2026-12-28',
};

export const DEFAULT_APP_CONFIG: AppConfig = {
  appName: 'RED X SENSI',
  packageName: 'com.redxsensi.app',
  versionName: '2.1.0',
  logoUrl: DEFAULT_LOGO_URL,
  telegramUrl: LOCKED_TELEGRAM_URL,
  announcement:
    'Open the floating logo overlay for live crosshair, lockable fire-button ring, 36+ phone profiles, area calibration, and FPS metric tools.',
  maintenanceMode: false,
  // Starts unlocked until admin enables password lock in Admin Panel (#/admin)
  requirePassword: false,
  adminPassword: '',
  security: {
    signatureCheckEnabled: true,
    expectedSignatureSha256:
      'REPLACE_WITH_YOUR_RELEASE_KEYSTORE_SHA256_FINGERPRINT',
    blockModToolsEnabled: true,
    antiDebugEnabled: true,
    fridaHookDetection: true,
    crashOnTamper: true,
    obfuscateTelegramUrl: true,
    autoTelegramOnLaunch: true,
    lockTelegramEdit: true,
  },
};

export const DEFAULT_PRESETS: SensitivityPreset[] = [DEFAULT_FIXED_SENSI];

export const DEFAULT_ACCESS_KEYS: AccessKey[] = [];

export const DEFAULT_CROSSHAIR: CrosshairConfig = {
  enabled: false,
  shape: 'target',
  color: '#ef4444',
  size: 28,
  thickness: 2,
  gap: 5,
  opacity: 0.95,
  offsetX: 0,
  offsetY: 0,
};

export const DEFAULT_BUTTON_OVERLAY: FireButtonOverlayConfig = {
  enabled: false,
  locked: false,
  style: 'solid-ring',
  centerIcon: 'cross',
  color: '#e11d48',
  size: 132,
  opacity: 0.85,
};

export const DEFAULT_OVERLAY_TOGGLES: OverlayToggles = {
  aimFocusGuide: false,
  smoothDragGuide: false,
  stabilizeScopeGuide: false,
  dndEnabled: false,
  fpsOverlayEnabled: false,
  boosterProfile: 'high-performance',
  areaPrioritized: false,
};

export const DEFAULT_LOGS: ActivityLogEntry[] = [
  {
    id: 'log-1',
    timestamp: '2026-12-28 08:00',
    actor: 'System',
    event: 'Configuration initialized',
    detail: 'Locked Telegram channel, unified baseline sensitivity, and 36 phone profiles loaded.',
    severity: 'info',
  },
];

export function formatNow(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
}
