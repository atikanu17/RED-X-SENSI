import React, { useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Check,
  ClipboardPaste,
  Copy,
  KeyRound,
  Lock,
  Plus,
  RefreshCw,
  Settings,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  Unlock,
} from 'lucide-react';
import type {
  AccessKey,
  ActivityLogEntry,
  AppConfig,
  SecurityRules,
  SensitivityPreset,
} from '../types';
import { LOCKED_TELEGRAM_URL } from '../data/defaults';
import { GlowButton } from './GlowButton';
import { OrbitLogo } from './OrbitLogo';

interface AdminPanelProps {
  isAdminAuthed: boolean;
  onVerifyAdmin: (password: string) => { ok: boolean; error?: string };
  onLockAdmin: () => void;
  onExitToUserApp: () => void;
  config: AppConfig;
  onUpdateConfig: (patch: Partial<AppConfig>) => void;
  onUpdateSecurity: (patch: Partial<SecurityRules>) => void;
  keys: AccessKey[];
  onAddKey: (entry: Omit<AccessKey, 'id' | 'uses' | 'createdAt'>) => void;
  onToggleKeyActive: (id: string) => void;
  onDeleteKey: (id: string) => void;
  sensi: SensitivityPreset;
  onUpdateSensi: (patch: Partial<SensitivityPreset>) => void;
  logs: ActivityLogEntry[];
  onClearLogs: () => void;
  onLogSecurityEvent: (event: string, detail: string) => void;
  onNotify: (msg: string) => void;
}

type AdminSection = 'keys' | 'defaults' | 'settings' | 'security' | 'logs';

function generateRandomKey(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const seg = () =>
    Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `RX-${seg()}-${seg()}`;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  isAdminAuthed,
  onVerifyAdmin,
  onLockAdmin,
  onExitToUserApp,
  config,
  onUpdateConfig,
  onUpdateSecurity,
  keys,
  onAddKey,
  onToggleKeyActive,
  onDeleteKey,
  sensi,
  onUpdateSensi,
  logs,
  onClearLogs,
  onLogSecurityEvent,
  onNotify,
}) => {
  const [adminPassInput, setAdminPassInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [section, setSection] = useState<AdminSection>('keys');

  // New access key form
  const [newKeyValue, setNewKeyValue] = useState(generateRandomKey);
  const [newKeyLabel, setNewKeyLabel] = useState('');
  const [newKeyTier, setNewKeyTier] = useState<AccessKey['tier']>('VIP');
  const [newKeyExpiry, setNewKeyExpiry] = useState('Never');
  const [copiedKeyId, setCopiedKeyId] = useState<string | null>(null);

  // Admin password form
  const [nextAdminPassword, setNextAdminPassword] = useState('');
  const [tamperSimulated, setTamperSimulated] = useState(false);

  // Log search
  const [logQuery, setLogQuery] = useState('');

  const handlePasteAdminPass = async () => {
    try {
      const txt = await navigator.clipboard.readText();
      if (txt) setAdminPassInput(txt.trim());
    } catch {
      onNotify('Allow clipboard access or use Ctrl+V.');
    }
  };

  if (!isAdminAuthed) {
    return (
      <div className="min-h-screen bg-[#09090B] tactical-grid flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl bg-[#121013] border border-[#2c2126] p-8 text-center">
          <div className="flex justify-center mb-4">
            <OrbitLogo src={config.logoUrl} alt={config.appName} size="md" fast />
          </div>
          <h1 className="font-display text-3xl font-bold text-white tracking-wide">
            {config.appName} Admin
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            {config.adminPassword
              ? 'Enter the administrator password to continue.'
              : 'No admin password is set yet. Click Unlock to configure your password.'}
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setAuthError('');
              const res = onVerifyAdmin(adminPassInput.trim());
              if (!res.ok) setAuthError(res.error || 'Incorrect password.');
            }}
            className="mt-6 space-y-3 text-left"
          >
            {config.adminPassword && (
              <div className="flex gap-2">
                <input
                  type="password"
                  value={adminPassInput}
                  onChange={(e) => setAdminPassInput(e.target.value)}
                  placeholder="Admin password"
                  className="flex-1 h-11 px-4 rounded-xl bg-[#0b090c] border border-[#30242b] font-mono text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-rose-500"
                />
                <button
                  type="button"
                  onClick={handlePasteAdminPass}
                  className="h-11 px-3 rounded-xl bg-[#1c161c] border border-[#35262f] text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ClipboardPaste className="w-4 h-4 text-rose-400" />
                  <span>Paste</span>
                </button>
              </div>
            )}
            {authError && (
              <div className="p-2.5 rounded-lg bg-rose-950/50 border border-rose-500/40 text-xs text-rose-200">
                {authError}
              </div>
            )}
            <GlowButton type="submit" fullWidth className="py-3">
              <Unlock className="w-4 h-4 shrink-0" />
              <span>Unlock Admin Console</span>
            </GlowButton>
          </form>

          <button
            type="button"
            onClick={onExitToUserApp}
            className="mt-5 inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-200 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to App</span>
          </button>
        </div>
      </div>
    );
  }

  const handleCopyKey = async (k: AccessKey) => {
    try {
      await navigator.clipboard.writeText(k.key);
      setCopiedKeyId(k.id);
      onNotify(`Copied key ${k.key}`);
      window.setTimeout(() => setCopiedKeyId(null), 1500);
    } catch {
      onNotify('Copy blocked by browser.');
    }
  };

  const filteredLogs = logQuery.trim()
    ? logs.filter(
        (l) =>
          l.event.toLowerCase().includes(logQuery.toLowerCase()) ||
          l.detail.toLowerCase().includes(logQuery.toLowerCase()) ||
          l.actor.toLowerCase().includes(logQuery.toLowerCase())
      )
    : logs;

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100 tactical-grid flex flex-col">
      {/* Standalone Admin Header */}
      <header className="sticky top-0 z-40 h-16 px-4 sm:px-6 lg:px-8 bg-[#0b090c]/95 backdrop-blur-md border-b border-[#221b20] flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <OrbitLogo src={config.logoUrl} alt={config.appName} size="xs" />
          <span className="font-display text-2xl font-bold tracking-wide text-white truncate">
            {config.appName} Admin Console
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onExitToUserApp}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-zinc-300 bg-[#181419] border border-[#2f242b] hover:text-white cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>User App</span>
          </button>
          <GlowButton variant="secondary" onClick={onLockAdmin} className="py-2 px-3 text-xs">
            <Lock className="w-3.5 h-3.5" />
            <span>Lock</span>
          </GlowButton>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Login Lock Toggle Banner */}
        <div className="rounded-2xl bg-[#121013] border border-[#2a2126] p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-white">
              Member Login Password Protection
            </div>
            <div className="text-xs text-zinc-400 mt-1">
              {config.requirePassword
                ? `Enabled · Users must enter one of your ${keys.filter((k) => k.active).length} active keys.`
                : 'Disabled · Users can click Login directly without a password until you enable this.'}
            </div>
          </div>
          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
            <span className="text-xs font-medium text-zinc-300">
              {config.requirePassword ? 'Locked' : 'Open'}
            </span>
            <input
              type="checkbox"
              checked={config.requirePassword}
              onChange={(e) => onUpdateConfig({ requirePassword: e.target.checked })}
              className="accent-rose-600 w-5 h-5"
            />
          </label>
        </div>

        {/* Section Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {(
            [
              { id: 'keys', label: 'Access Keys', icon: KeyRound },
              { id: 'defaults', label: 'Default Sensi', icon: SlidersHorizontal },
              { id: 'settings', label: 'App & Telegram', icon: Settings },
              { id: 'security', label: 'Anti-Tamper', icon: ShieldCheck },
              { id: 'logs', label: 'Activity Log', icon: Activity },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
                  active
                    ? 'bg-rose-600 text-white border-rose-400/60'
                    : 'bg-[#121013] text-zinc-400 border-[#292026] hover:text-white hover:border-rose-500/40'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* SECTION 1: Access Keys */}
        {section === 'keys' && (
          <div className="space-y-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newKeyValue.trim()) return;
                onAddKey({
                  key: newKeyValue.trim().toUpperCase(),
                  label: newKeyLabel.trim() || 'Member Key',
                  tier: newKeyTier,
                  expiresAt: newKeyExpiry.trim() || 'Never',
                  active: true,
                });
                setNewKeyValue(generateRandomKey());
                setNewKeyLabel('');
              }}
              className="rounded-2xl bg-[#121013] border border-[#2a2126] p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
            >
              <div className="lg:col-span-2">
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  New Login Password / Key
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newKeyValue}
                    onChange={(e) => setNewKeyValue(e.target.value.toUpperCase())}
                    className="flex-1 h-10 px-3 rounded-xl bg-[#0c0a0d] border border-[#30242b] font-mono text-sm text-white focus:outline-none focus:border-rose-500"
                  />
                  <button
                    type="button"
                    onClick={() => setNewKeyValue(generateRandomKey())}
                    aria-label="Generate random key"
                    className="h-10 px-3 rounded-xl bg-[#1d171d] border border-[#332730] text-zinc-300 hover:text-white cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">Label</label>
                <input
                  type="text"
                  value={newKeyLabel}
                  onChange={(e) => setNewKeyLabel(e.target.value)}
                  placeholder="Buyer name"
                  className="w-full h-10 px-3 rounded-xl bg-[#0c0a0d] border border-[#30242b] text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">Tier</label>
                  <select
                    value={newKeyTier}
                    onChange={(e) => setNewKeyTier(e.target.value as AccessKey['tier'])}
                    className="w-full h-10 px-2.5 rounded-xl bg-[#0c0a0d] border border-[#30242b] text-xs text-white focus:outline-none focus:border-rose-500"
                  >
                    <option value="Standard">Standard</option>
                    <option value="VIP">VIP</option>
                    <option value="Lifetime">Lifetime</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">Expires</label>
                  <input
                    type="text"
                    value={newKeyExpiry}
                    onChange={(e) => setNewKeyExpiry(e.target.value)}
                    placeholder="Never"
                    className="w-full h-10 px-2.5 rounded-xl bg-[#0c0a0d] border border-[#30242b] font-mono text-xs text-white focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              <GlowButton type="submit" fullWidth className="h-10 py-0">
                <Plus className="w-4 h-4" />
                <span>Create Key</span>
              </GlowButton>
            </form>

            <div className="rounded-2xl bg-[#121013] border border-[#2a2126] overflow-x-auto">
              {keys.length === 0 ? (
                <div className="p-8 text-center text-sm text-zinc-500">
                  No member keys created yet. Add a key above and turn on Member Login Password Protection when ready.
                </div>
              ) : (
                <table className="w-full text-left border-collapse min-w-[680px]">
                  <thead>
                    <tr className="border-b border-[#241c21] text-xs font-medium text-zinc-400">
                      <th className="py-3.5 px-5">Key</th>
                      <th className="py-3.5 px-4">Label</th>
                      <th className="py-3.5 px-4">Tier</th>
                      <th className="py-3.5 px-4">Expires</th>
                      <th className="py-3.5 px-4 text-right">Uses</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1f181c] text-sm">
                    {keys.map((k) => (
                      <tr key={k.id} className="hover:bg-white/[0.02] transition-colors">
                        <td className="py-3 px-5 font-mono font-semibold text-white">{k.key}</td>
                        <td className="py-3 px-4 text-zinc-300">{k.label}</td>
                        <td className="py-3 px-4 text-zinc-400 text-xs">{k.tier}</td>
                        <td className="py-3 px-4 font-mono text-xs text-zinc-400 tabular-nums">
                          {k.expiresAt}
                        </td>
                        <td className="py-3 px-4 font-mono text-xs text-zinc-300 text-right tabular-nums">
                          {k.uses}
                        </td>
                        <td className="py-3 px-4 text-xs">
                          <span className={k.active ? 'text-emerald-400' : 'text-rose-400'}>
                            {k.active ? 'Active' : 'Revoked'}
                          </span>
                        </td>
                        <td className="py-3 px-5">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => handleCopyKey(k)}
                              aria-label={`Copy ${k.key}`}
                              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 cursor-pointer"
                            >
                              {copiedKeyId === k.id ? (
                                <Check className="w-4 h-4 text-emerald-400" />
                              ) : (
                                <Copy className="w-4 h-4" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleKeyActive(k.id)}
                              className="px-2.5 py-1 rounded-lg text-xs font-medium bg-[#1d171d] border border-[#32262e] text-zinc-300 hover:text-white cursor-pointer whitespace-nowrap"
                            >
                              {k.active ? 'Revoke' : 'Restore'}
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteKey(k.id)}
                              aria-label={`Delete ${k.key}`}
                              className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* SECTION 2: Unified Baseline Sensitivity */}
        {section === 'defaults' && (
          <div className="rounded-2xl bg-[#121013] border border-[#2a2126] p-6 space-y-5">
            <div>
              <h2 className="font-display text-2xl font-bold text-white">
                Unified Section-1 Sensitivity
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                Everyone opening the first tab sees these exact values until they select a phone in Device Mode.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {(
                [
                  ['general', 'General', 0, 200],
                  ['redDot', 'Red Dot', 0, 200],
                  ['scope2x', '2x Scope', 0, 200],
                  ['scope4x', '4x Scope', 0, 200],
                  ['sniperScope', 'AWM Scope', 0, 200],
                  ['freeLook', 'Free Look', 0, 200],
                  ['recommendedDpi', 'DPI', 320, 960],
                  ['fireButtonSize', 'Fire Button %', 40, 72],
                ] as const
              ).map(([field, label, min, max]) => (
                <div key={field} className="p-4 rounded-xl bg-[#161317] border border-[#292025]">
                  <div className="flex justify-between text-xs mb-2">
                    <span className="text-zinc-300">{label}</span>
                    <span className="font-mono font-semibold text-rose-400 tabular-nums">
                      {sensi[field]}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={min}
                    max={max}
                    value={sensi[field]}
                    onChange={(e) => onUpdateSensi({ [field]: Number(e.target.value) })}
                    className="sensi-slider"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SECTION 3: App & Telegram Settings */}
        {section === 'settings' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl bg-[#121013] border border-[#2a2126] p-6 space-y-4">
              <h2 className="font-display text-2xl font-bold text-white">App Branding</h2>
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">App Name</label>
                <input
                  type="text"
                  value={config.appName}
                  onChange={(e) => onUpdateConfig({ appName: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl bg-[#0c0a0d] border border-[#30242b] text-sm text-white focus:outline-none focus:border-rose-500"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">Logo Image URL</label>
                <input
                  type="text"
                  value={config.logoUrl}
                  onChange={(e) => onUpdateConfig({ logoUrl: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl bg-[#0c0a0d] border border-[#30242b] font-mono text-xs text-white focus:outline-none focus:border-rose-500"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">Announcement</label>
                <textarea
                  rows={3}
                  value={config.announcement}
                  onChange={(e) => onUpdateConfig({ announcement: e.target.value })}
                  className="w-full p-3 rounded-xl bg-[#0c0a0d] border border-[#30242b] text-sm text-white focus:outline-none focus:border-rose-500"
                />
              </div>
              <label className="flex items-center justify-between pt-2 border-t border-[#241c21] cursor-pointer">
                <div>
                  <div className="text-sm font-medium text-white">Maintenance Mode</div>
                  <div className="text-xs text-zinc-500">Show maintenance banner on login</div>
                </div>
                <input
                  type="checkbox"
                  checked={config.maintenanceMode}
                  onChange={(e) => onUpdateConfig({ maintenanceMode: e.target.checked })}
                  className="accent-rose-600 w-5 h-5"
                />
              </label>
            </div>

            <div className="rounded-2xl bg-[#121013] border border-[#2a2126] p-6 space-y-5">
              <div>
                <h2 className="font-display text-2xl font-bold text-white">
                  Locked Telegram Channel
                </h2>
                <p className="text-xs text-zinc-400 mt-1">
                  XOR-encoded inside IntegrityGuard.kt so APK editors cannot swap the link easily.
                </p>
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">Telegram URL</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={config.telegramUrl}
                    disabled={config.security.lockTelegramEdit}
                    onChange={(e) => onUpdateConfig({ telegramUrl: e.target.value })}
                    className="flex-1 h-10 px-3 rounded-xl bg-[#0c0a0d] border border-[#30242b] font-mono text-xs text-white disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSecurity({
                        lockTelegramEdit: !config.security.lockTelegramEdit,
                      })
                    }
                    className="h-10 px-3 rounded-xl bg-[#1c161c] border border-[#32262e] text-xs font-medium text-zinc-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    {config.security.lockTelegramEdit ? (
                      <>
                        <Lock className="w-3.5 h-3.5 text-rose-400" />
                        <span>Locked</span>
                      </>
                    ) : (
                      <>
                        <Unlock className="w-3.5 h-3.5 text-amber-400" />
                        <span>Unlocked</span>
                      </>
                    )}
                  </button>
                </div>
                {config.telegramUrl !== LOCKED_TELEGRAM_URL && (
                  <button
                    type="button"
                    onClick={() => onUpdateConfig({ telegramUrl: LOCKED_TELEGRAM_URL })}
                    className="mt-2 text-xs text-rose-400 hover:text-rose-300 cursor-pointer"
                  >
                    Reset to original ({LOCKED_TELEGRAM_URL})
                  </button>
                )}
              </div>

              <div className="pt-4 border-t border-[#241c21] space-y-3">
                <h3 className="text-sm font-semibold text-white">Set Admin Console Password</h3>
                <div className="flex gap-2">
                  <input
                    type="password"
                    value={nextAdminPassword}
                    onChange={(e) => setNextAdminPassword(e.target.value)}
                    placeholder="New admin password"
                    className="flex-1 h-10 px-3 rounded-xl bg-[#0c0a0d] border border-[#30242b] font-mono text-sm text-white focus:outline-none focus:border-rose-500"
                  />
                  <GlowButton
                    variant="secondary"
                    className="h-10 py-0"
                    onClick={() => {
                      if (nextAdminPassword.trim().length < 4) {
                        onNotify('Use at least 4 characters.');
                        return;
                      }
                      onUpdateConfig({ adminPassword: nextAdminPassword.trim() });
                      setNextAdminPassword('');
                      onNotify('Admin console password saved.');
                    }}
                  >
                    Save
                  </GlowButton>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SECTION 4: Anti-Tamper */}
        {section === 'security' && (
          <div className="rounded-2xl bg-[#121013] border border-[#2a2126] p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#241c21]">
              <div>
                <h2 className="font-display text-2xl font-bold text-white">
                  Android Anti-Tamper Rules
                </h2>
                <p className="text-xs text-zinc-400 mt-1">
                  Compiled straight into IntegrityGuard.kt inside the exported APK / apz project.
                </p>
              </div>
              <GlowButton
                variant="danger"
                onClick={() => {
                  setTamperSimulated(true);
                  onLogSecurityEvent(
                    'Tamper guard tested',
                    'Simulated MT Manager modification triggered IntegrityGuard crash.'
                  );
                  window.setTimeout(() => setTamperSimulated(false), 3500);
                }}
              >
                <ShieldAlert className="w-4 h-4" />
                <span>Test Tamper Alert</span>
              </GlowButton>
            </div>

            {tamperSimulated && (
              <div className="p-4 rounded-xl bg-rose-950/70 border border-rose-500/60 text-sm text-rose-100">
                Integrity violation simulated: In the compiled Android APK, altering any byte, string, or signature immediately terminates the app process.
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(
                [
                  ['signatureCheckEnabled', 'SHA-256 Signature Check', 'Verify APK signing certificate against your release keystore.'],
                  ['blockModToolsEnabled', 'Block MT Manager & APK Editors', 'Detect APK editor/cloning packages at launch.'],
                  ['antiDebugEnabled', 'Anti-Debug Protection', 'Terminate if a debugger attaches to the process.'],
                  ['fridaHookDetection', 'Frida / Xposed Hook Check', 'Scan /proc/self/maps for instrumentation frameworks.'],
                  ['crashOnTamper', 'Crash Immediately on Tamper', 'Call Process.killProcess & exitProcess(1) on mismatch.'],
                  ['autoTelegramOnLaunch', 'Auto-Open Telegram on Launch', 'Open Telegram once per launch and return to login.'],
                ] as const
              ).map(([key, title, desc]) => (
                <label
                  key={key}
                  className="p-4 rounded-xl bg-[#161317] border border-[#2a2126] flex items-start justify-between gap-4 cursor-pointer"
                >
                  <div>
                    <div className="text-sm font-semibold text-white">{title}</div>
                    <div className="text-xs text-zinc-500 mt-1">{desc}</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(config.security[key])}
                    onChange={(e) => onUpdateSecurity({ [key]: e.target.checked })}
                    className="accent-rose-600 w-5 h-5 mt-0.5 shrink-0"
                  />
                </label>
              ))}
            </div>

            <div className="pt-2">
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                Expected Release Keystore SHA-256 Fingerprint
              </label>
              <input
                type="text"
                value={config.security.expectedSignatureSha256}
                onChange={(e) =>
                  onUpdateSecurity({ expectedSignatureSha256: e.target.value })
                }
                className="w-full h-11 px-3 rounded-xl bg-[#0c0a0d] border border-[#30242b] font-mono text-xs text-white focus:outline-none focus:border-rose-500"
              />
            </div>
          </div>
        )}

        {/* SECTION 5: Activity Log */}
        {section === 'logs' && (
          <div className="rounded-2xl bg-[#121013] border border-[#2a2126] overflow-hidden">
            <div className="p-4 border-b border-[#241c21] flex flex-wrap items-center justify-between gap-3">
              <input
                type="text"
                value={logQuery}
                onChange={(e) => setLogQuery(e.target.value)}
                placeholder="Filter logs..."
                className="h-9 px-3 rounded-lg bg-[#0c0a0d] border border-[#30242b] text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:border-rose-500 w-full sm:w-64"
              />
              <button
                type="button"
                onClick={onClearLogs}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-rose-300 bg-[#1a161b] border border-[#2d2329] cursor-pointer"
              >
                Clear Logs
              </button>
            </div>
            <div className="divide-y divide-[#1f181c] max-h-[420px] overflow-y-auto">
              {filteredLogs.map((log) => (
                <div
                  key={log.id}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white">{log.event}</span>
                      <span
                        className={
                          log.severity === 'danger'
                            ? 'text-rose-400'
                            : log.severity === 'warning'
                            ? 'text-amber-400'
                            : log.severity === 'success'
                            ? 'text-emerald-400'
                            : 'text-zinc-400'
                        }
                      >
                        · {log.actor}
                      </span>
                    </div>
                    <div className="text-zinc-400 mt-0.5">{log.detail}</div>
                  </div>
                  <span className="font-mono text-zinc-500 tabular-nums shrink-0">
                    {log.timestamp}
                  </span>
                </div>
              ))}
              {filteredLogs.length === 0 && (
                <div className="p-8 text-center text-sm text-zinc-500">
                  No activity logs yet.
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
