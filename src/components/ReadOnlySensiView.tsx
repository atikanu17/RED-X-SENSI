import React, { useState } from 'react';
import { Check, Copy, Crosshair, Lock, Smartphone, Target } from 'lucide-react';

interface ReadOnlySensiViewProps {
  title: string;
  general: number;
  redDot: number;
  scope2x: number;
  scope4x: number;
  sniperScope: number;
  freeLook: number;
  fireButtonSize: number;
  dpi: number;
  compact?: boolean;
  onNotify: (msg: string) => void;
}

export const ReadOnlySensiView: React.FC<ReadOnlySensiViewProps> = ({
  title,
  general,
  redDot,
  scope2x,
  scope4x,
  sniperScope,
  freeLook,
  fireButtonSize,
  dpi,
  compact = false,
  onNotify,
}) => {
  const [copied, setCopied] = useState(false);

  const rows = [
    { label: 'GENERAL', value: general },
    { label: 'RED DOT', value: redDot },
    { label: '2X SCOPE', value: scope2x },
    { label: '4X SCOPE', value: scope4x },
    { label: 'AWM SCOPE', value: sniperScope },
    { label: 'FREE LOOK', value: freeLook },
  ];

  const handleCopy = async () => {
    const text = [
      title,
      `GENERAL: ${general}`,
      `RED DOT: ${redDot}`,
      `2X: ${scope2x}`,
      `4X: ${scope4x}`,
      `AWM: ${sniperScope}`,
      `FREE LOOK: ${freeLook}`,
      `FIRE BUTTON: ${fireButtonSize}%`,
      `DPI: ${dpi}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onNotify(`${title} values copied.`);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify('Copy blocked by browser permissions.');
    }
  };

  return (
    <div className={compact ? 'space-y-3' : 'space-y-5'}>
      {/* Locked Header */}
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#2c1e24]">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-zinc-400 text-[11px]">
            <Lock className="w-3 h-3 text-rose-400 shrink-0" />
            <span className="truncate">{title} · Fixed</span>
          </div>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className={`inline-flex items-center gap-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
            compact ? 'px-2.5 py-1 text-[10px]' : 'px-3.5 py-1.5 text-xs'
          }`}
        >
          {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>

      {/* Read-only Locked Meter Bars (NO sliders!) */}
      <div className={compact ? 'space-y-2' : 'space-y-3.5'}>
        {rows.map((row) => {
          const pct = Math.min(100, Math.round((row.value / 200) * 100));
          return (
            <div key={row.label} className={compact ? 'space-y-1' : 'space-y-1.5'}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  {!compact && (
                    <span className="w-7 h-7 rounded-lg bg-rose-600/20 border border-rose-500/40 flex items-center justify-center shrink-0">
                      <Target className="w-3.5 h-3.5 text-rose-400" />
                    </span>
                  )}
                  <span
                    className={`font-semibold tracking-wide text-zinc-200 ${
                      compact ? 'text-[10px]' : 'text-xs'
                    }`}
                  >
                    {row.label}
                  </span>
                </div>
                <span
                  className={`font-mono font-bold text-white tabular-nums ${
                    compact ? 'text-xs' : 'text-sm'
                  }`}
                >
                  {row.value}
                </span>
              </div>
              <div
                className={`w-full rounded-full bg-[#241a20] overflow-hidden border border-[#34232c] ${
                  compact ? 'h-1.5' : 'h-2'
                }`}
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#881337] via-[#e11d48] to-[#fda4af]"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Dangerous Dual Readout Cards for Fire Button & DPI */}
      <div className={`grid grid-cols-2 ${compact ? 'gap-2 pt-1' : 'gap-4 pt-2'}`}>
        <div
          className={`danger-readout-card rounded-2xl ${
            compact ? 'p-2.5' : 'p-5'
          } flex flex-col justify-between`}
        >
          <span className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-rose-400/90 rounded-tl-xl pointer-events-none" />
          <span className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-rose-400/90 rounded-br-xl pointer-events-none" />

          <div className="flex items-center gap-1.5 text-rose-300 font-semibold">
            <Crosshair className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
            <span className={compact ? 'text-[10px]' : 'text-xs'}>Fire Button</span>
          </div>
          <div
            className={`font-display font-bold text-white tracking-tight tabular-nums mt-1 leading-none ${
              compact ? 'text-3xl' : 'text-5xl'
            }`}
          >
            {fireButtonSize}
            <span className={compact ? 'text-base text-rose-400' : 'text-2xl text-rose-400'}>
              %
            </span>
          </div>
        </div>

        <div
          className={`danger-readout-card rounded-2xl ${
            compact ? 'p-2.5' : 'p-5'
          } flex flex-col justify-between`}
        >
          <span className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-rose-400/90 rounded-tl-xl pointer-events-none" />
          <span className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-rose-400/90 rounded-br-xl pointer-events-none" />

          <div className="flex items-center gap-1.5 text-rose-300 font-semibold">
            <Smartphone className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
            <span className={compact ? 'text-[10px]' : 'text-xs'}>DPI</span>
          </div>
          <div
            className={`font-display font-bold text-white tracking-tight tabular-nums mt-1 leading-none ${
              compact ? 'text-3xl' : 'text-5xl'
            }`}
          >
            {dpi}
          </div>
        </div>
      </div>
    </div>
  );
};
