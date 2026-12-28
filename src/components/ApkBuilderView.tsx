import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode, FolderGit2, ShieldCheck } from 'lucide-react';
import type { AccessKey, AppConfig, SensitivityPreset } from '../types';
import {
  downloadAndroidProjectZip,
  generateAndroidProjectFiles,
} from '../utils/androidExporter';
import { GlowButton } from './GlowButton';

interface ApkBuilderViewProps {
  config: AppConfig;
  presets: SensitivityPreset[];
  keys: AccessKey[];
  onNotify: (msg: string) => void;
}

export const ApkBuilderView: React.FC<ApkBuilderViewProps> = ({
  config,
  presets,
  keys,
  onNotify,
}) => {
  const files = useMemo(
    () => generateAndroidProjectFiles(config, presets, keys),
    [config, presets, keys]
  );
  const [selectedPath, setSelectedPath] = useState(files[0].path);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const selectedFile = files.find((f) => f.path === selectedPath) || files[0];

  const handleCopyFile = async () => {
    try {
      await navigator.clipboard.writeText(selectedFile.content);
      setCopied(true);
      onNotify(`Copied ${selectedFile.path}`);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      onNotify('Copy blocked by browser.');
    }
  };

  const handleDownloadZip = async () => {
    setDownloading(true);
    try {
      await downloadAndroidProjectZip(config, files);
      onNotify('Android APK project ZIP downloaded.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Export Hero */}
      <div className="rounded-2xl bg-[#121013] border border-[#2a2126] p-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-wide">
            Android APK / APZ Exporter
          </h1>
          <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
            Includes your current <strong className="text-zinc-200">{config.appName}</strong> branding, rotating-ring logo bubble, automatic Telegram launch + return-to-login flow, clipboard Paste login (<strong className="text-zinc-200">{config.requirePassword ? 'Password Locked' : 'Open until locked in #/admin'}</strong>), 36 unique phone profiles, lockable Fire Button ring, anti-tamper <span className="font-mono text-zinc-200">IntegrityGuard.kt</span>, and a GitHub Actions workflow outputting the built APK into <span className="font-mono text-rose-300">apz/</span> &amp; <span className="font-mono text-rose-300">APKs/</span>.
          </p>
        </div>

        <GlowButton onClick={handleDownloadZip} disabled={downloading}>
          <Download className="w-4 h-4 shrink-0" />
          <span>{downloading ? 'Packaging ZIP...' : 'Download Android ZIP'}</span>
        </GlowButton>
      </div>

      {/* Quick 3-step guide */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-[#121013] border border-[#272025]">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-rose-400">
            <Download className="w-3.5 h-3.5" />
            Step 1
          </div>
          <div className="mt-1.5 text-sm font-semibold text-white">Download & extract ZIP</div>
          <p className="mt-1 text-xs text-zinc-400">
            All Kotlin files, Gradle configs, and the GitHub workflow are pre-wired.
          </p>
        </div>
        <div className="p-4 rounded-xl bg-[#121013] border border-[#272025]">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-rose-400">
            <FolderGit2 className="w-3.5 h-3.5" />
            Step 2
          </div>
          <div className="mt-1.5 text-sm font-semibold text-white">Push to GitHub main branch</div>
          <p className="mt-1 text-xs text-zinc-400">
            Keep <span className="font-mono">.github/workflows/build-apk.yml</span> intact so Actions triggers automatically.
          </p>
        </div>
        <div className="p-4 rounded-xl bg-[#121013] border border-[#272025]">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-rose-400">
            <ShieldCheck className="w-3.5 h-3.5" />
            Step 3
          </div>
          <div className="mt-1.5 text-sm font-semibold text-white">Grab APK from APKs/</div>
          <p className="mt-1 text-xs text-zinc-400">
            GitHub Actions commits the built <span className="font-mono">.apk</span> right inside your repo&apos;s <span className="font-mono">APKs/</span> folder.
          </p>
        </div>
      </div>

      {/* File browser + code preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-4 rounded-2xl bg-[#121013] border border-[#2a2126] p-3 space-y-1 max-h-[540px] overflow-y-auto">
          {files.map((file) => {
            const active = file.path === selectedFile.path;
            return (
              <button
                key={file.path}
                type="button"
                onClick={() => setSelectedPath(file.path)}
                className={`w-full text-left px-3 py-2.5 rounded-xl transition-colors cursor-pointer flex items-start gap-2.5 ${
                  active
                    ? 'bg-rose-950/45 border border-rose-500/40'
                    : 'border border-transparent hover:bg-white/[0.03]'
                }`}
              >
                <FileCode
                  className={`w-4 h-4 mt-0.5 shrink-0 ${
                    active ? 'text-rose-400' : 'text-zinc-500'
                  }`}
                />
                <div className="min-w-0">
                  <div className="font-mono text-xs text-white truncate">{file.path}</div>
                  <div className="text-[11px] text-zinc-500 truncate mt-0.5">
                    {file.description}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-8 rounded-2xl bg-[#0d0b0e] border border-[#2a2126] flex flex-col overflow-hidden max-h-[540px]">
          <div className="px-4 py-3 bg-[#151216] border-b border-[#261e23] flex items-center justify-between gap-3">
            <span className="font-mono text-xs text-zinc-200 truncate">
              {selectedFile.path}
            </span>
            <button
              type="button"
              onClick={handleCopyFile}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#211b21] hover:bg-rose-600 text-xs font-medium text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <pre className="p-4 text-xs font-mono text-zinc-300 leading-relaxed overflow-auto flex-1">
            <code>{selectedFile.content}</code>
          </pre>
        </div>
      </div>
    </div>
  );
};
