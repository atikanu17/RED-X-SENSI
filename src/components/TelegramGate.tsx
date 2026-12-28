import React, { useEffect, useRef } from 'react';
import { ExternalLink, Lock, Send } from 'lucide-react';
import { OrbitLogo } from './OrbitLogo';

interface TelegramGateProps {
  appName: string;
  logoUrl: string;
  telegramUrl: string;
  onReturnedFromTelegram: () => void;
}

export const TelegramGate: React.FC<TelegramGateProps> = ({
  appName,
  logoUrl,
  telegramUrl,
  onReturnedFromTelegram,
}) => {
  const launchedRef = useRef(false);

  useEffect(() => {
    const completeIfReturned = () => {
      if (launchedRef.current && document.visibilityState === 'visible') {
        onReturnedFromTelegram();
      }
    };

    const handleFocus = () => {
      if (launchedRef.current) {
        onReturnedFromTelegram();
      }
    };

    document.addEventListener('visibilitychange', completeIfReturned);
    window.addEventListener('focus', handleFocus);
    return () => {
      document.removeEventListener('visibilitychange', completeIfReturned);
      window.removeEventListener('focus', handleFocus);
    };
  }, [onReturnedFromTelegram]);

  const handleTelegramClick = () => {
    launchedRef.current = true;
    // Transition behind the scenes so returning to this tab lands directly on Login
    window.setTimeout(() => {
      onReturnedFromTelegram();
    }, 600);
  };

  return (
    <div className="min-h-screen w-full bg-[#09090B] tactical-grid flex items-center justify-center p-6 relative overflow-hidden">
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] rounded-full opacity-25 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(225,29,72,0.5) 0%, rgba(136,19,55,0.2) 45%, transparent 72%)',
        }}
      />

      <div className="relative z-10 w-full max-w-md bg-[#121013] border border-[#2c2126] rounded-2xl p-8 text-center">
        <div className="flex justify-center mb-6">
          <OrbitLogo src={logoUrl} alt={`${appName} logo`} size="lg" fast />
        </div>

        <h1 className="font-display text-4xl font-bold tracking-wide text-white leading-tight">
          {appName}
        </h1>
        <p className="mt-2.5 text-sm text-zinc-400 leading-relaxed">
          Tap Telegram below to visit our official channel. Returning back opens the login screen automatically.
        </p>

        <div className="mt-5 flex items-center justify-center gap-2 text-xs text-zinc-400 font-mono">
          <Lock className="w-3.5 h-3.5 text-rose-400 shrink-0" />
          <span className="truncate">{telegramUrl}</span>
        </div>

        <div className="mt-6">
          <a
            href={telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleTelegramClick}
            className="btn-glow-wrap w-full"
          >
            <span className="btn-glow-inner w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-white bg-gradient-to-r from-[#881337] via-[#be123c] to-[#e11d48] hover:from-[#9f1239] hover:via-[#e11d48] hover:to-[#f43f5e] transition-colors whitespace-nowrap">
              <Send className="w-4 h-4 shrink-0" />
              <span>Open Telegram</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-80" />
            </span>
          </a>
        </div>
      </div>
    </div>
  );
};
