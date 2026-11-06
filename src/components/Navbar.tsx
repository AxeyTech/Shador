"use client";

import React, { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { Shield, Activity, Menu, X, Terminal, ExternalLink, Cpu, Layers, History, Command, Monitor, ChevronDown } from "lucide-react";
import { useTacticalAudio } from "@/lib/audio/AudioContext";
import { useCrtHud } from "@/lib/crt/CrtContext";

const HistoryDrawer = dynamic(
  () => import("./HistoryDrawer").then((mod) => mod.HistoryDrawer),
  { ssr: false }
);

const CommandPalette = dynamic(
  () => import("./CommandPalette").then((mod) => mod.CommandPalette),
  { ssr: false }
);

const FeaturesDropdown = dynamic(
  () => import("./FeaturesDropdown").then((mod) => mod.FeaturesDropdown),
  { ssr: false }
);

interface NavbarProps {
  onScanSample?: (domain: string) => void;
  activeReportId?: string | null;
  hasActiveScan?: boolean;
}

export function Navbar({ hasActiveScan = false, onScanSample }: NavbarProps) {
  const { playClick } = useTacticalAudio();
  const { isCrtEnabled, toggleCrt } = useCrtHud();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [historyDrawerOpen, setHistoryDrawerOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [featuresDropdownOpen, setFeaturesDropdownOpen] = useState(false);

  const jumpToWorkspaceSection = useCallback((sectionId: string) => {
    playClick();
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("shador:switch-tab", {
          detail: { sectionId },
        })
      );
    }
    requestAnimationFrame(() => {
      const el = document.getElementById(sectionId) || document.getElementById("scan-workspace");
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, [playClick]);

  // Global Ctrl+K / Cmd+K tactical shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 w-full px-3 sm:px-6 pt-2.5 sm:pt-3 pointer-events-none">
      {/* Floating Eclipse Glass Pill Navigation Dock — 100% Opaque on Mobile so Scrolled Text Never Bleeds Through */}
      <div
        className="pointer-events-auto relative w-full max-w-7xl mx-auto h-14 sm:h-16 rounded-2xl sm:rounded-full border border-[#ffe8c2]/[0.14] bg-[#0c0912] md:bg-[#0c0912]/95 md:backdrop-blur-md shadow-[0_14px_40px_-14px_rgba(0,0,0,0.92),inset_0_1px_0_rgba(255,244,224,0.08)] flex items-center justify-between px-3 sm:px-5 overflow-hidden"
      >
        {/* Animated Amber -> Gold -> Violet Hairline */}
        <div className="absolute bottom-0 left-8 right-8 h-[1px] overflow-hidden pointer-events-none">
          <div
            className="h-full w-1/3 bg-gradient-to-r from-transparent via-amber-400 via-amber-200 to-purple-500"
            style={{ animation: "beam-slide-x 6.5s cubic-bezier(0.4, 0, 0.2, 1) infinite" }}
          />
        </div>

        {/* Brand & Crest */}
        <Link
          href="/"
          prefetch={false}
          className="relative flex items-center gap-2.5 sm:gap-3 py-1 px-2 -ml-1 rounded-full group transition-colors duration-200 select-none hover:bg-white/[0.04]"
        >
          <div className="relative h-9 w-9 sm:h-10 sm:w-10 shrink-0 overflow-hidden rounded-xl border border-amber-300/35 p-[1px] bg-[#0b0a10] shadow-[0_4px_18px_rgba(251,191,36,0.18)] transition-transform duration-300 group-hover:scale-105 group-hover:border-amber-200/80">
            <Image
              src="/shador-nav-logo.jpg?v=2"
              alt="SHADOR Fox Emblem Crest"
              width={40}
              height={40}
              unoptimized
              priority
              className="h-full w-full object-cover rounded-[10px]"
            />
          </div>

          <div className="flex flex-col justify-center">
            <div className="flex items-center gap-2">
              <span className="text-base sm:text-[18px] font-black tracking-[0.12em] font-mono text-[#faf7f2] group-hover:text-amber-200 transition-colors">
                SHADOR
              </span>
              <span className="hidden lg:inline-flex items-center gap-1 rounded-full border border-amber-400/35 bg-amber-500/10 px-2 py-0.5 text-[8.5px] font-mono font-bold tracking-wider text-amber-200 uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
                {hasActiveScan ? "LOCKED" : "ECLIPSE"}
              </span>
            </div>
            <span className="text-[8.5px] font-mono font-bold tracking-[0.22em] text-[#c8c0b4]/70 uppercase hidden sm:block">
              Attack Surface &amp; OSINT
            </span>
          </div>
        </Link>

        {/* Center Desktop Pill Nav */}
        <nav className="hidden md:flex items-center gap-1 rounded-full border border-white/[0.08] bg-[#07050a]/80 p-1 font-mono text-xs text-[#d6cfc4] font-semibold">
          <button
            onClick={() => {
              playClick();
              setFeaturesDropdownOpen((prev) => !prev);
            }}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition-colors cursor-pointer ${
              featuresDropdownOpen
                ? "bg-amber-500/20 text-amber-200 border border-amber-400/40"
                : "hover:text-white hover:bg-white/[0.06]"
            }`}
            title="Browse & Teleport to Platform Features"
            aria-expanded={featuresDropdownOpen}
          >
            <Layers className="h-3.5 w-3.5 text-amber-400" />
            <span>Features</span>
            <ChevronDown
              className={`h-3 w-3 transition-transform duration-200 ${
                featuresDropdownOpen ? "rotate-180 text-amber-300" : "text-slate-400"
              }`}
            />
          </button>

          {hasActiveScan ? (
            <>
              <button
                type="button"
                onClick={() => jumpToWorkspaceSection("topology")}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full hover:text-amber-200 hover:bg-white/[0.06] transition-colors cursor-pointer"
              >
                <Activity className="h-3.5 w-3.5 text-amber-400" />
                Topology
              </button>
              <button
                type="button"
                onClick={() => jumpToWorkspaceSection("posture")}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full hover:text-purple-200 hover:bg-white/[0.06] transition-colors cursor-pointer"
              >
                <Shield className="h-3.5 w-3.5 text-purple-400" />
                Posture
              </button>
              <button
                type="button"
                onClick={() => jumpToWorkspaceSection("remediation")}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full hover:text-emerald-200 hover:bg-white/[0.06] transition-colors cursor-pointer"
              >
                <ExternalLink className="h-3.5 w-3.5 text-emerald-400" />
                Fixes
              </button>
            </>
          ) : (
            <>
              <a
                href="#architecture"
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full hover:text-amber-200 hover:bg-white/[0.06] transition-colors"
              >
                <Cpu className="h-3.5 w-3.5 text-amber-400" />
                Architecture
              </a>
              <a
                href="#scanner"
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full hover:text-purple-200 hover:bg-white/[0.06] transition-colors"
              >
                <Terminal className="h-3.5 w-3.5 text-purple-400" />
                Scanner
              </a>
            </>
          )}
        </nav>

        {/* Right Utility Actions */}
        <div className="hidden md:flex items-center gap-2">
          <button
            onClick={() => setCommandPaletteOpen(true)}
            className="flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.04] px-3 py-1.5 text-xs font-mono font-medium text-[#e8e3da] hover:border-amber-400/50 hover:bg-amber-500/10 active:scale-95 transition-colors cursor-pointer"
            title="Open Command Palette (Ctrl+K)"
          >
            <Command className="h-3.5 w-3.5 text-amber-400" />
            <kbd className="rounded bg-black/40 px-1.5 py-0.5 text-[10px] text-amber-200/80 border border-white/[0.1]">
              ⌘K
            </kbd>
          </button>

          <button
            onClick={() => {
              playClick();
              setHistoryDrawerOpen(true);
            }}
            className="flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.04] px-3.5 py-1.5 text-xs font-mono font-semibold text-[#e8e3da] hover:border-purple-400/50 hover:bg-purple-500/10 active:scale-95 transition-colors cursor-pointer"
          >
            <History className="h-3.5 w-3.5 text-purple-400" />
            <span className="hidden lg:inline">History</span>
          </button>

          <button
            onClick={() => {
              playClick();
              toggleCrt();
            }}
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-mono font-semibold active:scale-95 transition-colors cursor-pointer ${
              isCrtEnabled
                ? "border-amber-400/60 bg-amber-500/20 text-amber-200"
                : "border-white/[0.1] bg-white/[0.04] text-[#c8c0b4] hover:text-white"
            }`}
            title={isCrtEnabled ? "Disable CRT Scanline Filter" : "Enable CRT Scanline Filter"}
          >
            <Monitor className={`h-3.5 w-3.5 ${isCrtEnabled ? "text-amber-300" : "text-[#c8c0b4]"}`} />
            <span className="hidden xl:inline">{isCrtEnabled ? "CRT" : "CRT"}</span>
          </button>
        </div>

        {/* Mobile Menu Toggle */}
        <div className="md:hidden flex items-center shrink-0 ml-auto">
          <button
            onClick={() => {
              playClick();
              setMobileMenuOpen(!mobileMenuOpen);
            }}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-400/25 bg-[#150f1e] text-[#faf7f2] hover:border-amber-400/60 transition-colors cursor-pointer active:scale-95"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5 text-amber-300" /> : <Menu className="h-5 w-5 text-[#faf7f2]" />}
          </button>
        </div>
      </div>

      {/* Mobile Slide-Over Menu — 100% Opaque Obsidian Surface */}
      {mobileMenuOpen && (
        <div
          className="pointer-events-auto md:hidden mt-2 mx-auto max-w-7xl rounded-2xl border border-[#ffe8c2]/[0.14] px-4 py-4 shadow-2xl max-h-[calc(100dvh-5.5rem)] overflow-y-auto overscroll-contain reveal-scale"
          style={{ backgroundColor: "#0c0912" }}
        >
          <nav className="flex flex-col gap-2 font-mono text-xs font-medium text-[#e8e3da]">
            <button
              type="button"
              onClick={() => {
                playClick();
                setMobileMenuOpen(false);
                setFeaturesDropdownOpen(true);
              }}
              className="w-full min-h-[44px] flex items-center justify-between px-3 py-2.5 rounded-xl border border-amber-400/35 bg-amber-500/15 text-xs font-mono font-semibold text-amber-100 hover:bg-amber-500/20 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70"
            >
              <div className="flex items-center gap-2.5">
                <Layers className="h-4 w-4 text-amber-300 shrink-0" />
                <span>Platform Features Matrix (24+)</span>
              </div>
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-200 border border-amber-400/35">
                OPEN
              </span>
            </button>

            {hasActiveScan ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    jumpToWorkspaceSection("topology");
                  }}
                  className="min-h-[44px] flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-white/[0.06] hover:text-purple-200 transition-colors text-left cursor-pointer"
                >
                  <Activity className="h-4 w-4 text-purple-400 shrink-0" />
                  Interactive Topology
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    jumpToWorkspaceSection("posture");
                  }}
                  className="min-h-[44px] flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-white/[0.06] hover:text-amber-200 transition-colors text-left cursor-pointer"
                >
                  <Shield className="h-4 w-4 text-amber-400 shrink-0" />
                  Attack Surface Posture
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    jumpToWorkspaceSection("remediation");
                  }}
                  className="min-h-[44px] flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-white/[0.06] hover:text-emerald-200 transition-colors text-left cursor-pointer"
                >
                  <ExternalLink className="h-4 w-4 text-emerald-400 shrink-0" />
                  Threat Remediation Scripts
                </button>
              </>
            ) : (
              <>
                <a
                  href="#architecture"
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-[44px] flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-white/[0.05] hover:text-purple-200 transition-colors"
                >
                  <Cpu className="h-4 w-4 text-purple-400 shrink-0" />
                  Engine Architecture
                </a>
                <a
                  href="#scanner"
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-[44px] flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-white/[0.05] hover:text-amber-200 transition-colors"
                >
                  <Terminal className="h-4 w-4 text-amber-400 shrink-0" />
                  Audit Scanner
                </a>
              </>
            )}

            {/* Mobile Command Palette Trigger */}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setCommandPaletteOpen(true);
              }}
              className="min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-xs font-mono text-amber-200 hover:bg-amber-500/10 transition-colors border-t border-[#ffe8c2]/10 mt-1 pt-3 cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <Command className="h-4 w-4 text-amber-300 shrink-0" />
                <span>Command HUD</span>
              </div>
              <kbd className="rounded bg-white/[0.08] px-1.5 py-0.5 text-[9px] text-[#c8c0b4]">Ctrl+K</kbd>
            </button>

            {/* Mobile History Trigger */}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setHistoryDrawerOpen(true);
              }}
              className="min-h-[44px] flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-mono text-purple-200 hover:bg-purple-500/10 transition-colors cursor-pointer"
            >
              <History className="h-4 w-4 text-purple-300 shrink-0" />
              <span>Audit History</span>
            </button>

            {/* Mobile CRT HUD Toggle */}
            <button
              type="button"
              onClick={() => {
                playClick();
                toggleCrt();
              }}
              className={`min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-xs font-mono transition-colors cursor-pointer ${
                isCrtEnabled
                  ? "bg-emerald-500/15 text-emerald-200 border border-emerald-500/30"
                  : "text-[#c8c0b4] hover:bg-white/[0.04]"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Monitor className={`h-4 w-4 shrink-0 ${isCrtEnabled ? "text-emerald-400" : "text-[#a79f94]"}`} />
                <span>Black-Ops CRT Filter</span>
              </div>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                isCrtEnabled
                  ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-300"
                  : "border-white/[0.1] text-[#a79f94]"
              }`}>
                {isCrtEnabled ? "ACTIVE" : "OFF"}
              </span>
            </button>
          </nav>
        </div>
      )}

      {/* Conditionally Lazy-Loaded Modals & Drawers */}
      {historyDrawerOpen && (
        <HistoryDrawer isOpen={historyDrawerOpen} onClose={() => setHistoryDrawerOpen(false)} />
      )}

      {commandPaletteOpen && (
        <CommandPalette
          isOpen={commandPaletteOpen}
          onClose={() => setCommandPaletteOpen(false)}
          onOpenHistory={() => setHistoryDrawerOpen(true)}
          onScanSample={onScanSample}
        />
      )}

      {featuresDropdownOpen && (
        <FeaturesDropdown
          isOpen={featuresDropdownOpen}
          onClose={() => setFeaturesDropdownOpen(false)}
          hasActiveScan={hasActiveScan}
        />
      )}
    </header>
    {/* Precision Flow Spacer for Floating Pill Header */}
    <div className="h-[4.5rem] sm:h-20 w-full shrink-0 pointer-events-none" aria-hidden="true" />
  </>
  );
}
