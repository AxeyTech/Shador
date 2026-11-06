"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Search,
  Loader2,
  ArrowRight,
  ShieldAlert,
  AlertCircle,
  Globe,
  Flame,
  Lock,
  Terminal,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  Sparkles,
  Radar,
  History,
  X,
} from "lucide-react";
import { useTacticalAudio } from "@/lib/audio/AudioContext";
import { DiagnosticTerminal } from "./DiagnosticTerminal";
import type { DiagnosticLog } from "@/lib/types/scanner";

interface ScanHeroProps {
  onScan: (domain: string) => void;
  isScanning: boolean;
  logs: DiagnosticLog[];
  errorMessage: string | null;
  hasActiveScan?: boolean;
  activeDomain?: string;
  onResetScan?: () => void;
}

const SAMPLE_DOMAINS = [
  {
    domain: "hackerone.com",
    dot: "bg-amber-400",
    badge:
      "border-amber-500/35 bg-[#18100a] text-amber-200 hover:border-amber-300/80 hover:bg-amber-500/15",
    icon: Flame,
  },
  {
    domain: "cloudflare.com",
    dot: "bg-purple-400",
    badge:
      "border-purple-500/35 bg-[#130c1e] text-purple-200 hover:border-purple-300/80 hover:bg-purple-500/15",
    icon: Globe,
  },
  {
    domain: "tesla.com",
    dot: "bg-[#faf7f2]",
    badge:
      "border-[#faf7f2]/25 bg-[#120e18] text-[#faf7f2] hover:border-[#faf7f2]/60 hover:bg-white/10",
    icon: Lock,
  },
];

const PREVIEW_METERS = [
  { label: "DNS / SPF", value: "96%", width: "96%", color: "from-amber-400 to-yellow-200", delay: "120ms" },
  { label: "DMARC", value: "p=reject", width: "100%", color: "from-emerald-400 to-teal-300", delay: "220ms" },
  { label: "TLS 1.3", value: "A+", width: "94%", color: "from-purple-400 to-fuchsia-300", delay: "320ms" },
  { label: "HEADERS", value: "88/100", width: "88%", color: "from-orange-400 to-amber-300", delay: "420ms" },
  { label: "ORIGIN", value: "SHIELDED", width: "91%", color: "from-violet-400 to-purple-300", delay: "520ms" },
];

const RECENT_SCANS_STORAGE_KEY = "shador:recent-scans";
const MAX_RECENT_SCANS = 4;

export function ScanHero({
  onScan,
  isScanning,
  logs,
  errorMessage,
  hasActiveScan = false,
  activeDomain,
  onResetScan,
}: ScanHeroProps) {
  const { playClick, playPing, triggerHaptic } = useTacticalAudio();
  const [domainInput, setDomainInput] = useState("");
  const [inputWarning, setInputWarning] = useState<string | null>(null);
  const [isSurging, setIsSurging] = useState(false);
  const [clickPos, setClickPos] = useState({ x: 0, y: 0 });
  const [showCompactLogs, setShowCompactLogs] = useState(false);
  const [recentScans, setRecentScans] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  // Hydrate privacy-local recent scans safely after mount (prevents SSR mismatch)
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(RECENT_SCANS_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const cleaned = parsed
          .filter((d): d is string => typeof d === "string" && d.trim().length > 0 && d.length <= 253)
          .slice(0, MAX_RECENT_SCANS);
        setRecentScans(cleaned);
      }
    } catch {
      // Ignore restricted storage environments
    }
  }, []);

  // Persist each completed target domain locally for 1-tap re-scans
  useEffect(() => {
    if (!hasActiveScan || !activeDomain) return;
    const normalized = activeDomain.trim().toLowerCase();
    if (!normalized) return;

    setRecentScans((prev) => {
      const next = [normalized, ...prev.filter((d) => d !== normalized)].slice(0, MAX_RECENT_SCANS);
      try {
        window.localStorage.setItem(RECENT_SCANS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }, [hasActiveScan, activeDomain]);

  const clearRecentScans = () => {
    playClick();
    setRecentScans([]);
    try {
      window.localStorage.removeItem(RECENT_SCANS_STORAGE_KEY);
    } catch {
      // Ignore restricted storage environments
    }
  };

  useEffect(() => {
    if (isScanning) {
      setShowCompactLogs(false);
    }
  }, [isScanning]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
      const active = document.activeElement;
      if (
        active &&
        (active.tagName === "INPUT" ||
          active.tagName === "TEXTAREA" ||
          active.getAttribute("contenteditable") === "true")
      ) {
        return;
      }
      e.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleTitleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setClickPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
    triggerHaptic("heavy");
    playPing();
    setIsSurging(true);
    setTimeout(() => setIsSurging(false), 700);
  };

  const validateInputRealtime = (val: string) => {
    const clean = val.trim().toLowerCase();
    if (!clean) {
      setInputWarning(null);
      return;
    }

    if (
      clean.includes("127.0.0.1") ||
      clean.includes("localhost") ||
      clean.startsWith("192.168.") ||
      clean.startsWith("10.") ||
      clean.startsWith("172.16.") ||
      clean.includes("169.254.169.254") ||
      clean.includes("::1") ||
      clean.startsWith("fe80:")
    ) {
      setInputWarning("SSRF Safety Guard: Local/private addresses are strictly prohibited.");
      return;
    }

    if (/^0x[0-9a-f]+/i.test(clean) || /^0[0-7]+/.test(clean)) {
      setInputWarning("SSRF Safety Guard: Hex/Octal IP encoding detected.");
      return;
    }

    setInputWarning(null);
  };

  const handleInputChange = (val: string) => {
    setDomainInput(val);
    validateInputRealtime(val);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!domainInput.trim() || isScanning) return;
    triggerHaptic("heavy");
    playClick();
    onScan(domainInput.trim());
  };

  const handleSampleClick = (sample: string) => {
    triggerHaptic("light");
    playClick();
    setDomainInput(sample);
    setInputWarning(null);
    onScan(sample);
  };

  // Compact Active Target Bar post-scan
  if (hasActiveScan && !isScanning) {
    return (
      <section id="scanner" className="relative w-full pt-3 pb-2 border-b border-[#ffe8c2]/10 bg-[#0b0811]/95 edge-laser-top reveal-scale">
        <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 space-y-2.5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
            <form onSubmit={handleSubmit} className="flex-1 flex items-center gap-2 min-w-0">
              <div className="hidden sm:flex items-center gap-2 shrink-0 px-3 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/35">
                <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
                <span className="text-[10.5px] font-mono font-bold text-amber-200 uppercase tracking-wider">
                  {activeDomain || "ACTIVE TARGET"}
                </span>
              </div>

              <div className="flex-1 flex items-center rounded-full border border-white/[0.12] bg-[#140f1e] px-3 py-1 focus-within:border-amber-400/70 transition-colors min-w-0">
                <Search className="h-4 w-4 text-amber-400 shrink-0 mr-2" />
                <input
                  ref={inputRef}
                  type="text"
                  value={domainInput}
                  onChange={(e) => handleInputChange(e.target.value)}
                  placeholder={activeDomain ? `Switch target (current: ${activeDomain})...` : "Enter new domain..."}
                  disabled={isScanning}
                  className="w-full bg-transparent py-1.5 text-xs sm:text-sm font-mono text-[#faf7f2] placeholder-[#c8c0b4]/55 focus:outline-none min-w-0"
                />
                <button
                  type="submit"
                  disabled={isScanning || !domainInput.trim() || Boolean(inputWarning)}
                  className="ml-1.5 shrink-0 flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-400 via-orange-400 to-purple-500 px-4 py-1.5 text-[11px] font-mono font-black uppercase text-[#140b05] disabled:opacity-40 active:scale-95 transition-transform cursor-pointer"
                >
                  <span>Scan</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>

            <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setShowCompactLogs((prev) => !prev);
                }}
                className={`flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[11px] font-mono font-semibold transition-colors cursor-pointer ${
                  showCompactLogs
                    ? "border-amber-400/50 bg-amber-500/15 text-amber-200"
                    : "border-white/[0.1] bg-[#140f1d] text-[#d6cfc4] hover:text-white"
                }`}
              >
                <Terminal className="h-3.5 w-3.5 text-amber-400" />
                <span className="tabular-nums">Logs ({logs.length})</span>
                {showCompactLogs ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
              </button>

              {onResetScan && (
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    onResetScan();
                  }}
                  className="flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#140f1d] px-3.5 py-1.5 text-[11px] font-mono font-semibold text-[#faf7f2] hover:border-purple-400/50 active:scale-95 transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-purple-400" />
                  <span>New Audit</span>
                </button>
              )}
            </div>
          </div>

          {inputWarning && (
            <div className="flex items-center gap-2 text-xs font-mono text-rose-300 bg-rose-500/15 border border-rose-500/40 rounded-xl p-2.5">
              <ShieldAlert className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{inputWarning}</span>
            </div>
          )}

          {errorMessage && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/15 p-2.5 text-xs text-rose-300 font-mono">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{errorMessage}</span>
            </div>
          )}

          {showCompactLogs && (
            <div className="pb-3 reveal-scale">
              <DiagnosticTerminal logs={logs} isScanning={isScanning} />
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <section id="scanner" className="relative w-full pt-8 pb-10 sm:pt-12 sm:pb-16 overflow-hidden">
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        {/* Asymmetric 12-Column Split Command Hero */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          {/* LEFT COLUMN (7 cols): Editorial Headline + Eclipse Command Visor */}
          <div className="lg:col-span-7 text-left space-y-5 sm:space-y-6">
            {/* Edition Eyebrow Pill */}
            <div
              className="inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-[#160f14]/90 px-3.5 py-1.5 text-[10px] sm:text-[11px] font-mono font-bold tracking-[0.16em] uppercase text-amber-200 reveal-up"
              style={{ ["--reveal-delay" as string]: "0ms" }}
            >
              <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
              <span>SHADOR · Eclipse Edition</span>
              <span className="text-white/20">|</span>
              <span className="text-purple-300">Zero-Intrusion OSINT</span>
            </div>

            {/* Hero Title — 100% Rock-Solid Static Across All Devices (Zero Hover Shift) */}
            <div
              onClick={handleTitleClick}
              className="relative select-none reveal-up"
              style={{ ["--reveal-delay" as string]: "70ms" }}
            >
              {isSurging && (
                <>
                  <div
                    className="absolute pointer-events-none rounded-full border-2 border-amber-400 animate-ping"
                    style={{
                      left: clickPos.x - 40,
                      top: clickPos.y - 40,
                      width: 80,
                      height: 80,
                      animationDuration: "500ms",
                    }}
                  />
                  <div
                    className="absolute pointer-events-none rounded-full border border-purple-400 animate-ping"
                    style={{
                      left: clickPos.x - 70,
                      top: clickPos.y - 70,
                      width: 140,
                      height: 140,
                      animationDuration: "700ms",
                    }}
                  />
                </>
              )}
              <h1 className="text-[2.1rem] sm:text-5xl xl:text-[4.15rem] font-black font-mono tracking-[-0.035em] leading-[1.06]">
                <span className="block text-[#faf7f2]">
                  Attack Surface &amp; OSINT
                </span>
                <span className="inline-block mt-1.5 bg-gradient-to-r from-[#ff9436] via-[#fde68a] via-48% to-[#c084fc] bg-clip-text text-transparent">
                  Reconnaissance Engine
                </span>
              </h1>
            </div>

            {/* Subtitle */}
            <p
              className="max-w-xl text-sm sm:text-[15.5px] text-[#d6cfc4] font-sans leading-relaxed reveal-up"
              style={{ ["--reveal-delay" as string]: "130ms" }}
            >
              Map any external perimeter in seconds without touching a single packet. Catch dangling cloud takeovers, SPF/DMARC spoofing gaps, TLS weaknesses, and origin IP leaks with ready-to-deploy hardening diffs.
            </p>

            {/* Command Search Deck */}
            <form
              onSubmit={handleSubmit}
              className="space-y-3.5 reveal-up"
              style={{ ["--reveal-delay" as string]: "190ms" }}
            >
              <div
                className={`relative transition-colors duration-200 ${
                  inputWarning
                    ? "rounded-[1.25rem] border-2 border-rose-500 bg-rose-950/25 p-1.5"
                    : "eclipse-visor"
                }`}
              >
                <div className={`flex flex-col sm:flex-row sm:items-center gap-2 p-2 ${!inputWarning ? "eclipse-visor-inner" : ""}`}>
                  <div className="flex items-center flex-1 min-w-0 px-2">
                    <Search className="h-5 w-5 text-amber-400 shrink-0 mr-2.5" />
                    <input
                      ref={inputRef}
                      type="text"
                      value={domainInput}
                      onChange={(e) => handleInputChange(e.target.value)}
                      placeholder="Enter target domain (e.g. target.com)..."
                      disabled={isScanning}
                      autoComplete="off"
                      spellCheck={false}
                      className="w-full bg-transparent py-2.5 text-sm sm:text-[15px] font-mono text-[#faf7f2] placeholder-[#c8c0b4]/55 focus:outline-none min-w-0"
                    />
                    <kbd className="hidden md:inline-flex items-center rounded-md border border-white/15 bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-mono text-[#c8c0b4] shrink-0">
                      /
                    </kbd>
                  </div>

                  <button
                    type="submit"
                    disabled={isScanning || !domainInput.trim() || Boolean(inputWarning)}
                    className="shimmer-btn group/btn flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#ff7a18] via-[#fbbf24] to-[#ff9436] px-6 py-3 text-xs sm:text-sm font-black font-mono tracking-wider uppercase text-[#160b03] shadow-[0_10px_28px_-8px_rgba(255,122,24,0.55)] active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed transition-transform shrink-0 min-h-[46px] whitespace-nowrap cursor-pointer"
                  >
                    {isScanning ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin text-[#160b03]" />
                        <span>Auditing...</span>
                      </>
                    ) : (
                      <>
                        <span>Scan Target</span>
                        <ArrowRight className="h-4 w-4 text-[#160b03] transition-transform duration-200 group-hover/btn:translate-x-0.5" />
                      </>
                    )}
                  </button>
                </div>
              </div>

              {inputWarning && (
                <div className="flex items-center gap-2 text-xs font-mono text-rose-300 bg-rose-500/15 border border-rose-500/40 rounded-xl p-3 reveal-scale">
                  <ShieldAlert className="h-4 w-4 shrink-0 text-rose-400" />
                  <span>{inputWarning}</span>
                </div>
              )}

              {/* Quick-Sample Pills */}
              <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs font-mono">
                <span className="text-[#c8c0b4]/70 text-[10.5px] font-bold uppercase tracking-[0.14em] mr-1">
                  Try:
                </span>
                {SAMPLE_DOMAINS.map((item) => {
                  const IconComponent = item.icon;
                  return (
                    <button
                      key={item.domain}
                      type="button"
                      onClick={() => handleSampleClick(item.domain)}
                      disabled={isScanning}
                      className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-semibold transition-all duration-150 active:scale-95 md:hover:-translate-y-0.5 border cursor-pointer ${item.badge}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${item.dot}`} />
                      <IconComponent className="h-3 w-3 opacity-80" />
                      <span>{item.domain}</span>
                    </button>
                  );
                })}
              </div>

              {/* Privacy-Local Recent Scans Chips (1-Tap Re-Scan) */}
              {recentScans.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs font-mono">
                  <span className="inline-flex items-center gap-1 text-[#c8c0b4]/70 text-[10.5px] font-bold uppercase tracking-[0.14em] mr-0.5">
                    <History className="h-3 w-3 text-purple-300" />
                    <span>Recent:</span>
                  </span>
                  {recentScans.map((domain) => (
                    <button
                      key={domain}
                      type="button"
                      onClick={() => handleSampleClick(domain)}
                      disabled={isScanning}
                      className="inline-flex items-center gap-1.5 min-h-[30px] max-w-full rounded-full border border-purple-400/30 bg-[#140d1e] px-3 py-1 text-[11px] font-semibold text-purple-100 hover:border-purple-300/70 hover:bg-purple-500/15 transition-colors active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400/60"
                      title={`Re-scan ${domain}`}
                    >
                      <span className="truncate max-w-[180px] sm:max-w-[220px]">{domain}</span>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={clearRecentScans}
                    disabled={isScanning}
                    aria-label="Clear recent scans"
                    className="inline-flex items-center gap-1 min-h-[30px] rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[10px] font-semibold text-[#a79f94] hover:text-[#faf7f2] hover:border-white/25 transition-colors cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                    <span>Clear</span>
                  </button>
                </div>
              )}

              {errorMessage && (
                <div className="flex items-center gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/15 p-3.5 text-xs text-rose-300 font-mono reveal-scale">
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                  <span>{errorMessage}</span>
                </div>
              )}
            </form>

            {/* Compact Trust / Capabilities Line */}
            <div
              className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 border-t border-white/[0.08] text-xs font-mono reveal-up"
              style={{ ["--reveal-delay" as string]: "250ms" }}
            >
              <div>
                <span className="text-[#faf7f2] font-black tabular-nums">100%</span>{" "}
                <span className="text-[#c8c0b4]/75">Passive</span>
              </div>
              <div>
                <span className="text-amber-300 font-black tabular-nums">25</span>{" "}
                <span className="text-[#c8c0b4]/75">Modules</span>
              </div>
              <div>
                <span className="text-purple-300 font-black tabular-nums">TLS 1.3</span>{" "}
                <span className="text-[#c8c0b4]/75">Verified</span>
              </div>
              <div>
                <span className="text-emerald-300 font-black tabular-nums">&lt;8s</span>{" "}
                <span className="text-[#c8c0b4]/75">Full Audit</span>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN (5 cols): Live Isometric Eclipse Telemetry Preview Card */}
          <div
            className="lg:col-span-5 reveal-scale"
            style={{ ["--reveal-delay" as string]: "180ms" }}
          >
            <div className={`relative rounded-3xl border border-[#ffe8c2]/15 bg-gradient-to-br from-[#161022] via-[#0e0a16] to-[#1a0e0c] p-5 sm:p-6 shadow-[0_30px_80px_-24px_rgba(0,0,0,0.95)] overflow-hidden edge-laser-top ${isScanning ? "" : "md:animate-float-hud"}`}>
              {/* Soft internal radial highlights */}
              <div
                className="absolute -top-16 -right-16 w-56 h-56 rounded-full pointer-events-none"
                style={{ background: "radial-gradient(closest-side, rgba(168,85,247,0.22), transparent)" }}
              />
              <div
                className="absolute -bottom-16 -left-16 w-56 h-56 rounded-full pointer-events-none"
                style={{ background: "radial-gradient(closest-side, rgba(255,122,24,0.2), transparent)" }}
              />

              {/* Card Header */}
              <div className="relative flex items-center justify-between pb-4 border-b border-white/[0.08]">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-xl border border-amber-400/40 bg-amber-500/15 flex items-center justify-center">
                    <Radar className={`h-4 w-4 text-amber-300 ${isScanning ? "animate-spin" : ""}`} />
                  </div>
                  <div>
                    <div className="text-[11px] font-mono font-bold text-[#faf7f2] tracking-wider uppercase">
                      {isScanning ? "Active Reconnaissance" : "Telemetry Snapshot"}
                    </div>
                    <div className="text-[9.5px] font-mono text-[#c8c0b4]/70">
                      {isScanning ? "Harvesting live signals..." : "Sample · Perimeter Blueprint"}
                    </div>
                  </div>
                </div>
                <span className={`text-[9.5px] font-mono font-bold px-2.5 py-1 rounded-full border uppercase ${
                  isScanning
                    ? "border-amber-400/50 bg-amber-500/20 text-amber-200 animate-pulse"
                    : "border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
                }`}>
                  {isScanning ? "SCANNING" : "ARMED"}
                </span>
              </div>

              {/* Center Grade Arc + Live Summary */}
              <div className="relative flex items-center gap-4 py-5 border-b border-white/[0.08]">
                <div className="relative h-24 w-24 shrink-0 flex items-center justify-center">
                  <svg className={`h-24 w-24 -rotate-90 ${isScanning ? "animate-spin-slow" : ""}`} viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="42" stroke="rgba(255,255,255,0.08)" strokeWidth="7" fill="none" />
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      stroke="url(#eclipseArcGrad)"
                      strokeWidth="7"
                      strokeLinecap="round"
                      fill="none"
                      strokeDasharray={264}
                      strokeDashoffset={isScanning ? 110 : 38}
                    />
                    <defs>
                      <linearGradient id="eclipseArcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#ff7a18" />
                        <stop offset="50%" stopColor="#fde68a" />
                        <stop offset="100%" stopColor="#a855f7" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute flex flex-col items-center">
                    <span className="text-2xl font-black font-mono text-[#faf7f2] tabular-nums">
                      {isScanning ? "..." : "A"}
                    </span>
                    <span className="text-[8.5px] font-mono uppercase tracking-widest text-amber-300">
                      {isScanning ? "LIVE" : "14 RISK"}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-1.5 text-[10px] font-mono text-amber-300 font-bold uppercase tracking-wider">
                    <Sparkles className="h-3 w-3" />
                    <span>{isScanning ? "Executing Auditors" : "Zero-Trust Ready"}</span>
                  </div>
                  <div className="text-sm font-mono font-bold text-[#faf7f2] truncate">
                    {isScanning ? "DNS · CT · TLS · Headers" : "Hardened Edge Posture"}
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <span className="inline-flex items-center gap-1 text-[9.5px] font-mono px-2 py-0.5 rounded-md bg-white/[0.06] text-[#e8e3da]">
                      <ShieldCheck className="h-2.5 w-2.5 text-emerald-400" />
                      No Agent
                    </span>
                    <span className="inline-flex items-center gap-1 text-[9.5px] font-mono px-2 py-0.5 rounded-md bg-white/[0.06] text-[#e8e3da]">
                      SSRF Shield
                    </span>
                  </div>
                </div>
              </div>

              {/* Animated Protocol Meters */}
              <div className="relative pt-4 space-y-2.5">
                {PREVIEW_METERS.map((m) => (
                  <div key={m.label} className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-mono">
                      <span className="text-[#c8c0b4] font-semibold tracking-wider">{m.label}</span>
                      <span className="text-[#faf7f2] font-bold tabular-nums">{isScanning ? "PROBING" : m.value}</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-white/[0.06] overflow-hidden">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${m.color} meter-fill`}
                        style={{
                          width: m.width,
                          ["--meter-delay" as string]: m.delay,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Live Telemetry Console Docked Cleanly Across Full Width */}
        <div className="reveal-up" style={{ ["--reveal-delay" as string]: "280ms" }}>
          <DiagnosticTerminal logs={logs} isScanning={isScanning} />
        </div>
      </div>
    </section>
  );
}
