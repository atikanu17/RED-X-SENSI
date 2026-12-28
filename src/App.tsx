import React, { useEffect, useState } from 'react';
import { Layers, LogOut, ShieldCheck } from 'lucide-react';
import type {
  AccessKey,
  ActivityLogEntry,
  AppConfig,
  CrosshairConfig,
  FireButtonOverlayConfig,
  NavTab,
  OverlayToggles,
  PhoneProfile,
  SensitivityPreset,
} from './types';
import {
  DEFAULT_ACCESS_KEYS,
  DEFAULT_APP_CONFIG,
  DEFAULT_BUTTON_OVERLAY,
  DEFAULT_CROSSHAIR,
  DEFAULT_FIXED_SENSI,
  DEFAULT_LOGS,
  DEFAULT_OVERLAY_TOGGLES,
  formatNow,
} from './data/defaults';
import { TelegramGate } from './components/TelegramGate';
import { LoginScreen } from './components/LoginScreen';
import { RedXPanelView } from './components/RedXPanelView';
import { AdminPanel } from './components/AdminPanel';
import { ApkBuilderView } from './components/ApkBuilderView';
import { FloatingOverlay } from './components/FloatingOverlay';
import { CrosshairOverlay } from './components/CrosshairOverlay';
import { ButtonOverlay } from './components/ButtonOverlay';
import { FpsOverlay } from './components/FpsOverlay';
import { OrbitLogo } from './components/OrbitLogo';
import { GlowButton } from './components/GlowButton';

const STORAGE_KEYS = {
  config: 'redx_config_v3',
  sensi: 'redx_sensi_v3',
  keys: 'redx_keys_v3',
  crosshair: 'redx_crosshair_v3',
  buttonOverlay: 'redx_button_overlay_v3',
  toggles: 'redx_toggles_v3',
  logs: 'redx_logs_v3',
  sessionAuth: 'redx_session_auth_v3',
  telegramSeen: 'redx_telegram_seen_v3',
  overlayPerm: 'redx_overlay_perm_v3',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function isAdminHash(): boolean {
  const h = window.location.hash.toLowerCase();
  return h === '#/admin' || h === '#admin';
}

export default function App() {
  const [adminRoute, setAdminRoute] = useState<boolean>(isAdminHash);

  const [config, setConfig] = useState<AppConfig>(() =>
    readStorage(STORAGE_KEYS.config, DEFAULT_APP_CONFIG)
  );
  const [sensi, setSensi] = useState<SensitivityPreset>(() =>
    readStorage(STORAGE_KEYS.sensi, DEFAULT_FIXED_SENSI)
  );
  const [selectedPhone, setSelectedPhone] = useState<PhoneProfile | null>(null);
  const [accessKeys, setAccessKeys] = useState<AccessKey[]>(() =>
    readStorage(STORAGE_KEYS.keys, DEFAULT_ACCESS_KEYS)
  );
  const [crosshair, setCrosshair] = useState<CrosshairConfig>(() =>
    readStorage(STORAGE_KEYS.crosshair, DEFAULT_CROSSHAIR)
  );
  const [buttonOverlay, setButtonOverlay] = useState<FireButtonOverlayConfig>(() => ({
    ...DEFAULT_BUTTON_OVERLAY,
    ...readStorage(STORAGE_KEYS.buttonOverlay, DEFAULT_BUTTON_OVERLAY),
  }));
  const [toggles, setToggles] = useState<OverlayToggles>(() =>
    readStorage(STORAGE_KEYS.toggles, DEFAULT_OVERLAY_TOGGLES)
  );
  const [logs, setLogs] = useState<ActivityLogEntry[]>(() =>
    readStorage(STORAGE_KEYS.logs, DEFAULT_LOGS)
  );

  // Separate user & admin session state
  const [telegramSeen, setTelegramSeen] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(STORAGE_KEYS.telegramSeen) === '1';
    } catch {
      return false;
    }
  });
  const [authenticated, setAuthenticated] = useState<boolean>(() => {
    try {
      return (
        window.localStorage.getItem(STORAGE_KEYS.sessionAuth) === '1' ||
        window.sessionStorage.getItem(STORAGE_KEYS.sessionAuth) === '1'
      );
    } catch {
      return false;
    }
  });
  const [isAdminAuthed, setIsAdminAuthed] = useState(false);
  const [overlayPermissionGranted, setOverlayPermissionGranted] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEYS.overlayPerm) === '1';
    } catch {
      return false;
    }
  });
  const [showPermissionPrompt, setShowPermissionPrompt] = useState(false);

  const [navTab, setNavTab] = useState<NavTab>('panel');
  const [floatingVisible, setFloatingVisible] = useState(false);
  const [floatingExpanded, setFloatingExpanded] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const onHash = () => setAdminRoute(isAdminHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.config, JSON.stringify(config));
    } catch {
      // ignore
    }
  }, [config]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.sensi, JSON.stringify(sensi));
    } catch {
      // ignore
    }
  }, [sensi]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.keys, JSON.stringify(accessKeys));
    } catch {
      // ignore
    }
  }, [accessKeys]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.crosshair, JSON.stringify(crosshair));
    } catch {
      // ignore
    }
  }, [crosshair]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.buttonOverlay, JSON.stringify(buttonOverlay));
    } catch {
      // ignore
    }
  }, [buttonOverlay]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.toggles, JSON.stringify(toggles));
    } catch {
      // ignore
    }
  }, [toggles]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.logs, JSON.stringify(logs));
    } catch {
      // ignore
    }
  }, [logs]);

  useEffect(() => {
    if (!adminRoute && authenticated && overlayPermissionGranted && !floatingVisible) {
      setFloatingVisible(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adminRoute, authenticated, overlayPermissionGranted]);

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2600);
  };

  const pushLog = (
    actor: ActivityLogEntry['actor'],
    event: string,
    detail: string,
    severity: ActivityLogEntry['severity'] = 'info'
  ) => {
    const entry: ActivityLogEntry = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: formatNow(),
      actor,
      event,
      detail,
      severity,
    };
    setLogs((prev) => [entry, ...prev].slice(0, 120));
  };

  // --- SEPARATE STANDALONE ADMIN PANEL ROUTE (#/admin) ---
  if (adminRoute) {
    return (
      <>
        <AdminPanel
          isAdminAuthed={isAdminAuthed}
          onVerifyAdmin={(pw) => {
            if (!config.adminPassword) {
              setIsAdminAuthed(true);
              pushLog('Admin', 'Admin console opened', 'Initial open setup session.', 'info');
              return { ok: true };
            }
            if (pw !== config.adminPassword) {
              pushLog('Security', 'Failed admin unlock', 'Incorrect admin password.', 'warning');
              return { ok: false, error: 'Incorrect administrator password.' };
            }
            setIsAdminAuthed(true);
            pushLog('Admin', 'Admin console unlocked', 'Authenticated via #/admin.', 'success');
            return { ok: true };
          }}
          onLockAdmin={() => setIsAdminAuthed(false)}
          onExitToUserApp={() => {
            window.location.hash = '';
            setAdminRoute(false);
          }}
          config={config}
          onUpdateConfig={(patch) => {
            setConfig((prev) => ({ ...prev, ...patch }));
            pushLog('Admin', 'App config updated', Object.keys(patch).join(', '), 'info');
          }}
          onUpdateSecurity={(patch) => {
            setConfig((prev) => ({
              ...prev,
              security: { ...prev.security, ...patch },
            }));
            pushLog('Security', 'Integrity rules updated', Object.keys(patch).join(', '), 'info');
          }}
          keys={accessKeys}
          onAddKey={(entry) => {
            const created: AccessKey = {
              ...entry,
              id: `key-${Date.now()}`,
              uses: 0,
              createdAt: formatNow().slice(0, 10),
            };
            setAccessKeys((prev) => [created, ...prev]);
            pushLog('Admin', 'Access key created', `${created.key} (${created.label})`, 'success');
            notify(`Created key ${created.key}`);
          }}
          onToggleKeyActive={(id) => {
            setAccessKeys((prev) =>
              prev.map((k) => {
                if (k.id !== id) return k;
                const next = !k.active;
                pushLog(
                  'Admin',
                  next ? 'Access key restored' : 'Access key revoked',
                  k.key,
                  next ? 'info' : 'warning'
                );
                return { ...k, active: next };
              })
            );
          }}
          onDeleteKey={(id) => {
            const target = accessKeys.find((k) => k.id === id);
            setAccessKeys((prev) => prev.filter((k) => k.id !== id));
            if (target) {
              pushLog('Admin', 'Access key deleted', target.key, 'warning');
            }
          }}
          sensi={sensi}
          onUpdateSensi={(patch) => setSensi((prev) => ({ ...prev, ...patch }))}
          logs={logs}
          onClearLogs={() => setLogs([])}
          onLogSecurityEvent={(event, detail) => pushLog('Security', event, detail, 'danger')}
          onNotify={notify}
        />
        {toast && (
          <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[95] px-4 py-2.5 rounded-xl bg-[#1a1317]/95 border border-rose-500/50 text-xs font-medium text-white shadow-xl backdrop-blur-md whitespace-nowrap">
            {toast}
          </div>
        )}
      </>
    );
  }

  // --- USER APP FLOW ---
  const handleTelegramReturned = () => {
    setTelegramSeen(true);
    try {
      window.sessionStorage.setItem(STORAGE_KEYS.telegramSeen, '1');
    } catch {
      // ignore
    }
  };

  const handleUserLogin = (keyValue: string, remember: boolean) => {
    if (config.requirePassword) {
      const normalized = keyValue.toUpperCase();
      if (!normalized) {
        return { ok: false, error: 'Enter your password.' };
      }
      const matched = accessKeys.find((k) => k.key.toUpperCase() === normalized);
      if (!matched) {
        pushLog('Security', 'Failed login attempt', `Unknown key entered.`, 'warning');
        return { ok: false, error: 'Invalid password.' };
      }
      if (!matched.active) {
        pushLog('Security', 'Revoked key attempt', `Blocked revoked key: ${matched.key}`, 'danger');
        return { ok: false, error: 'This password has been disabled.' };
      }
      setAccessKeys((prev) =>
        prev.map((k) => (k.id === matched.id ? { ...k, uses: k.uses + 1 } : k))
      );
      pushLog('User', 'Member unlocked panel', `Key ${matched.key}`, 'success');
    } else {
      pushLog('User', 'Entered panel', 'Password lock disabled (open mode).', 'info');
    }

    setAuthenticated(true);
    setNavTab('panel');
    try {
      if (remember) {
        window.localStorage.setItem(STORAGE_KEYS.sessionAuth, '1');
      } else {
        window.sessionStorage.setItem(STORAGE_KEYS.sessionAuth, '1');
      }
    } catch {
      // ignore
    }

    if (!overlayPermissionGranted) {
      setShowPermissionPrompt(true);
    } else {
      setFloatingVisible(true);
    }
    return { ok: true };
  };

  const handleGrantOverlayPermission = () => {
    setOverlayPermissionGranted(true);
    setShowPermissionPrompt(false);
    setFloatingVisible(true);
    setFloatingExpanded(false);
    try {
      window.localStorage.setItem(STORAGE_KEYS.overlayPerm, '1');
    } catch {
      // ignore
    }
    notify('Floating logo active. Drag or tap it anytime.');
  };

  const handleLogout = () => {
    setAuthenticated(false);
    setFloatingVisible(false);
    setFloatingExpanded(false);
    setShowPermissionPrompt(false);
    try {
      window.localStorage.removeItem(STORAGE_KEYS.sessionAuth);
      window.sessionStorage.removeItem(STORAGE_KEYS.sessionAuth);
    } catch {
      // ignore
    }
  };

  // STEP 1: Telegram-only Launch Gate (no "Continue to App" button!)
  if (config.security.autoTelegramOnLaunch && !telegramSeen) {
    return (
      <TelegramGate
        appName={config.appName}
        logoUrl={config.logoUrl}
        telegramUrl={config.telegramUrl}
        onReturnedFromTelegram={handleTelegramReturned}
      />
    );
  }

  // STEP 2: Clean Login Screen (with Paste button, no hints, no admin tab)
  if (!authenticated) {
    return (
      <LoginScreen
        appName={config.appName}
        logoUrl={config.logoUrl}
        telegramUrl={config.telegramUrl}
        maintenanceMode={config.maintenanceMode}
        requirePassword={config.requirePassword}
        onUserLogin={handleUserLogin}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100 tactical-grid flex flex-col">
      {/* Live viewport overlays */}
      <CrosshairOverlay config={crosshair} />
      <ButtonOverlay
        config={buttonOverlay}
        onResize={(nextSize) =>
          setButtonOverlay((prev) => ({ ...prev, size: nextSize }))
        }
        onToggleLock={() =>
          setButtonOverlay((prev) => {
            const nextLocked = !prev.locked;
            notify(nextLocked ? 'Fire button ring locked.' : 'Fire button ring unlocked.');
            return { ...prev, locked: nextLocked };
          })
        }
      />
      <FpsOverlay visible={toggles.fpsOverlayEnabled} />
      <FloatingOverlay
        visible={floatingVisible}
        expanded={floatingExpanded}
        onToggleExpand={() => setFloatingExpanded((v) => !v)}
        onHide={() => {
          setFloatingExpanded(false);
          setFloatingVisible(false);
        }}
        appName={config.appName}
        logoUrl={config.logoUrl}
        telegramUrl={config.telegramUrl}
        sensi={sensi}
        selectedPhone={selectedPhone}
        onSelectPhone={(phone) => {
          setSelectedPhone(phone);
          if (phone) {
            notify(`${phone.model} — DPI ${phone.dpi} · BTN ${phone.fireButtonSize}%`);
          }
        }}
        crosshair={crosshair}
        onUpdateCrosshair={(patch) =>
          setCrosshair((prev) => ({ ...prev, ...patch }))
        }
        buttonOverlay={buttonOverlay}
        onUpdateButtonOverlay={(patch) =>
          setButtonOverlay((prev) => ({ ...prev, ...patch }))
        }
        toggles={toggles}
        onUpdateToggles={(patch) =>
          setToggles((prev) => ({ ...prev, ...patch }))
        }
        onClearCache={() => notify('Overlay cache cleared.')}
        onNotify={notify}
      />

      {/* Overlay Permission Prompt */}
      {showPermissionPrompt && (
        <div className="fixed inset-0 z-[90] bg-black/75 backdrop-blur-sm flex items-center justify-center p-5">
          <div className="w-full max-w-md rounded-2xl bg-[#121013] border border-rose-500/45 p-7 text-center shadow-2xl">
            <div className="flex justify-center mb-5">
              <OrbitLogo src={config.logoUrl} alt={config.appName} size="md" fast />
            </div>
            <h2 className="font-display text-3xl font-bold text-white tracking-wide">
              Enable Floating Window
            </h2>
            <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
              Grant <strong className="text-zinc-200">Display Over Other Apps</strong> permission so the rotating {config.appName} floating logo appears automatically at the top of your screen.
            </p>
            <div className="mt-6 flex flex-col gap-2.5">
              <GlowButton fullWidth onClick={handleGrantOverlayPermission} className="py-3">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Allow Permission & Launch Logo</span>
              </GlowButton>
              <button
                type="button"
                onClick={() => setShowPermissionPrompt(false)}
                className="py-2 text-xs text-zinc-400 hover:text-zinc-200 cursor-pointer"
              >
                Maybe later
              </button>
            </div>
          </div>
        </div>
      )}

      {/* User Header — NO Admin Panel link mixed in! */}
      <header className="sticky top-0 z-40 h-16 px-4 sm:px-6 lg:px-8 bg-[#0b090c]/90 backdrop-blur-md border-b border-[#221b20] flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => setNavTab('panel')}
          className="font-display text-2xl font-bold tracking-wide text-white whitespace-nowrap shrink-0 cursor-pointer"
        >
          {config.appName}
        </button>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          {(
            [
              { id: 'panel', label: 'Control Panel' },
              { id: 'builder', label: 'APK / APZ Builder' },
            ] as const
          ).map((item) => {
            const active = navTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setNavTab(item.id)}
                className={`whitespace-nowrap shrink-0 pb-1 border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'text-white border-rose-500'
                    : 'text-zinc-400 border-transparent hover:text-zinc-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <GlowButton
            className="py-2 px-3.5 text-xs"
            onClick={() => {
              if (!overlayPermissionGranted) {
                handleGrantOverlayPermission();
              } else {
                setFloatingVisible(true);
                setFloatingExpanded((v) => !v);
              }
            }}
          >
            <Layers className="w-3.5 h-3.5 shrink-0" />
            <span>{floatingVisible ? 'Floating Menu' : 'Launch Floating'}</span>
          </GlowButton>
        </div>
      </header>

      {/* Mobile Nav */}
      <div className="md:hidden px-4 py-2 bg-[#0d0b0e] border-b border-[#221b20] flex items-center gap-2">
        {(
          [
            { id: 'panel', label: 'Panel' },
            { id: 'builder', label: 'APK / APZ' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setNavTab(item.id)}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer ${
              navTab === item.id ? 'bg-rose-600 text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {navTab === 'panel' && (
          <RedXPanelView
            appName={config.appName}
            logoUrl={config.logoUrl}
            telegramUrl={config.telegramUrl}
            announcement={config.announcement}
            overlayPermissionGranted={overlayPermissionGranted}
            onGrantOverlayPermission={handleGrantOverlayPermission}
            floatingVisible={floatingVisible}
            onOpenFloating={() => {
              setFloatingVisible(true);
              setFloatingExpanded(true);
            }}
            sensi={sensi}
            selectedPhone={selectedPhone}
            onSelectPhone={(phone) => {
              setSelectedPhone(phone);
              if (phone) {
                notify(`${phone.model} — DPI ${phone.dpi} · BTN ${phone.fireButtonSize}%`);
              }
            }}
            crosshair={crosshair}
            onUpdateCrosshair={(patch) =>
              setCrosshair((prev) => ({ ...prev, ...patch }))
            }
            buttonOverlay={buttonOverlay}
            onUpdateButtonOverlay={(patch) =>
              setButtonOverlay((prev) => ({ ...prev, ...patch }))
            }
            toggles={toggles}
            onUpdateToggles={(patch) =>
              setToggles((prev) => ({ ...prev, ...patch }))
            }
            onClearCache={() => notify('Temporary overlay cache cleared.')}
            onNotify={notify}
            onGoToBuilder={() => setNavTab('builder')}
          />
        )}

        {navTab === 'builder' && (
          <ApkBuilderView
            config={config}
            presets={[sensi]}
            keys={accessKeys}
            onNotify={notify}
          />
        )}
      </main>

      <footer className="border-t border-[#1e181d] px-4 sm:px-6 lg:px-8 py-4">
        <div className="max-w-[1360px] mx-auto flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-500">
          <span>{config.appName} · Sensitivity & Floating Overlay Suite</span>
          <div className="flex items-center gap-4">
            <a
              href={config.telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-rose-300 transition-colors"
            >
              Telegram
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 hover:text-zinc-200 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </footer>

      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[95] px-4 py-2.5 rounded-xl bg-[#1a1317]/95 border border-rose-500/50 text-xs font-medium text-white shadow-xl backdrop-blur-md whitespace-nowrap">
          {toast}
        </div>
      )}
    </div>
  );
}
