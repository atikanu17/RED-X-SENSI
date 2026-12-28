import React, { useState } from 'react';
import { ClipboardPaste, Eye, EyeOff, KeyRound, Lock, Send } from 'lucide-react';
import { OrbitLogo } from './OrbitLogo';
import { GlowButton } from './GlowButton';

interface LoginScreenProps {
  appName: string;
  logoUrl: string;
  telegramUrl: string;
  maintenanceMode: boolean;
  requirePassword: boolean;
  onUserLogin: (keyValue: string, remember: boolean) => { ok: boolean; error?: string };
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  appName,
  logoUrl,
  telegramUrl,
  maintenanceMode,
  requirePassword,
  onUserLogin,
}) => {
  const [inputValue, setInputValue] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [pasteNote, setPasteNote] = useState('');

  const handlePaste = async () => {
    setError('');
    setPasteNote('');
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setInputValue(text.trim());
        setPasteNote('Pasted from clipboard.');
        window.setTimeout(() => setPasteNote(''), 1800);
      } else {
        setPasteNote('Clipboard is empty.');
        window.setTimeout(() => setPasteNote(''), 1800);
      }
    } catch {
      setPasteNote('Allow clipboard access or use Ctrl+V.');
      window.setTimeout(() => setPasteNote(''), 2200);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const result = onUserLogin(inputValue.trim(), remember);
    if (!result.ok) {
      setError(result.error || 'Access denied.');
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#09090B] tactical-grid flex flex-col lg:flex-row relative overflow-hidden">
      <div
        className="pointer-events-none absolute -top-24 -left-24 w-[520px] h-[520px] rounded-full opacity-20 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(225,29,72,0.6) 0%, transparent 70%)',
        }}
      />

      {/* Desktop showcase column */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 border-r border-[#211b20] relative z-10">
        <div className="flex items-center gap-3">
          <OrbitLogo src={logoUrl} alt={appName} size="xs" />
          <span className="font-display text-2xl font-bold tracking-wide text-white whitespace-nowrap">
            {appName}
          </span>
        </div>

        <div className="max-w-md">
          <h1
            className="font-display text-6xl font-bold text-white leading-[0.98] tracking-tight"
            style={{ textWrap: 'balance' }}
          >
            Precision sensitivity & floating overlay control.
          </h1>
          <p className="mt-5 text-base text-zinc-400 leading-relaxed">
            Access calibrated sensitivity controls, custom crosshair reticles, lockable fire-button ring overlays, and 36+ dedicated device profiles from a draggable floating panel.
          </p>
        </div>

        <div className="flex items-center justify-between text-xs text-zinc-500">
          <a
            href={telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 hover:text-rose-300 transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{telegramUrl.replace('https://', '')}</span>
          </a>
          <span>Companion Suite</span>
        </div>
      </div>

      {/* Login card column */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 relative z-10">
        <div className="w-full max-w-md bg-[#121013] border border-[#2a2126] rounded-2xl p-8">
          <div className="flex flex-col items-center text-center mb-7">
            <OrbitLogo src={logoUrl} alt={`${appName} logo`} size="md" fast />
            <h2 className="mt-4 font-display text-3xl font-bold tracking-wide text-white">
              {appName}
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              {requirePassword
                ? 'Enter your access password to unlock the panel'
                : 'Tap Login to enter the panel'}
            </p>
          </div>

          {maintenanceMode && (
            <div className="mb-5 p-3 rounded-xl bg-amber-950/40 border border-amber-500/30 text-xs text-amber-200">
              Maintenance mode is currently active. Please check Telegram for updates.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="access-input"
                className="block text-xs font-medium text-zinc-300 mb-2"
              >
                Password
              </label>
              <div className="flex items-stretch gap-2">
                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <KeyRound className="w-4 h-4 text-zinc-500" />
                  </div>
                  <input
                    id="access-input"
                    type={showPassword ? 'text' : 'password'}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Enter password"
                    autoComplete="off"
                    className="w-full h-11 pl-10 pr-10 rounded-xl bg-[#0d0b0e] border border-[#2f242a] text-sm font-mono text-white placeholder:text-zinc-600 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 px-3 flex items-center text-zinc-500 hover:text-zinc-200 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handlePaste}
                  className="h-11 px-3.5 rounded-xl bg-[#1c161c] border border-[#35262f] hover:border-rose-500/60 hover:bg-[#241a23] text-xs font-semibold text-zinc-100 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                >
                  <ClipboardPaste className="w-4 h-4 text-rose-400" />
                  <span>Paste</span>
                </button>
              </div>
              {pasteNote && (
                <p className="mt-1.5 text-[11px] text-zinc-400">{pasteNote}</p>
              )}
            </div>

            <div className="flex items-center justify-between text-xs text-zinc-400">
              <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="accent-rose-600 rounded"
                />
                <span>Keep session unlocked</span>
              </label>
              <a
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-rose-400 hover:text-rose-300 transition-colors"
              >
                Telegram
              </a>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-xs text-rose-200">
                {error}
              </div>
            )}

            <GlowButton type="submit" fullWidth className="py-3">
              <Lock className="w-4 h-4 shrink-0" />
              <span>Login</span>
            </GlowButton>
          </form>
        </div>
      </div>
    </div>
  );
};
