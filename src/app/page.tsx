"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import dynamic from "next/dynamic";
import { Navbar } from "@/components/Navbar";
import { ScanHero } from "@/components/ScanHero";
import { FeatureShowcase } from "@/components/FeatureShowcase";
import { CyberBackground } from "@/components/CyberBackground";
import { useTacticalAudio } from "@/lib/audio/AudioContext";
import type { CompleteScanResult, DiagnosticLog } from "@/lib/types/scanner";
import { Activity, Shield, ShieldCheck, Layers, Rows } from "lucide-react";

type WorkspacePillar = "posture" | "topology" | "remediation" | "stacked";

// Code-split heavy post-scan workspaces so initial Render landing load is near-instantaneous
const TopologyCanvas = dynamic(
  () => import("@/components/TopologyCanvas").then((mod) => mod.TopologyCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[420px] rounded-2xl border border-[#ffe8c2]/[0.14] bg-[#0e0a15] flex flex-col items-center justify-center text-[#c8c0b4] font-mono text-xs gap-3">
        <div className="h-8 w-8 rounded-full border-2 border-purple-400 border-t-transparent animate-spin" />
        <span>Initializing accelerated topology canvas...</span>
      </div>
    ),
  }
);

const AuditDashboard = dynamic(
  () => import("@/components/AuditDashboard").then((mod) => mod.AuditDashboard),
  {
    ssr: false,
    loading: () => (
      <div className="w-full min-h-[360px] rounded-2xl border border-[#ffe8c2]/[0.14] bg-[#0e0a15] flex flex-col items-center justify-center text-[#c8c0b4] font-mono text-xs gap-3">
        <div className="h-8 w-8 rounded-full border-2 border-amber-400 border-t-transparent animate-spin" />
        <span>Hydrating posture telemetry modules...</span>
      </div>
    ),
  }
);

const AiThreatReport = dynamic(
  () => import("@/components/AiThreatReport").then((mod) => mod.AiThreatReport),
  {
    ssr: false,
    loading: () => (
      <div className="w-full min-h-[320px] rounded-2xl border border-[#ffe8c2]/[0.14] bg-[#0e0a15] flex flex-col items-center justify-center text-[#c8c0b4] font-mono text-xs gap-3">
        <div className="h-8 w-8 rounded-full border-2 border-emerald-400 border-t-transparent animate-spin" />
        <span>Synthesizing remediation playbooks...</span>
      </div>
    ),
  }
);

export default function HomePage() {
  const { playScanDispatch, playSuccess, playAlert } = useTacticalAudio();
  const [currentScan, setCurrentScan] = useState<CompleteScanResult | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [logs, setLogs] = useState<DiagnosticLog[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activePillar, setActivePillar] = useState<WorkspacePillar>("posture");
  const scanTimersRef = useRef<number[]>([]);

  const clearScanTimers = useCallback(() => {
    scanTimersRef.current.forEach((id) => window.clearTimeout(id));
    scanTimersRef.current = [];
  }, []);

  useEffect(() => clearScanTimers, [clearScanTimers]);

  const addLog = useCallback((
    category: DiagnosticLog["category"],
    level: DiagnosticLog["level"],
    message: string
  ) => {
    const newLog: DiagnosticLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      category,
      level,
      message,
    };
    setLogs((prev) => [...prev, newLog]);
  }, []);

  const handleScan = useCallback(async (domain: string) => {
    clearScanTimers();
    setErrorMessage(null);
    setIsScanning(true);
    setLogs([]);
    playScanDispatch();

    // Warm up post-scan studio chunks during the active API scan (zero impact on initial page open)
    void import("@/components/AuditDashboard");
    void import("@/components/TopologyCanvas");

    addLog("CORE", "info", `Initializing target reconnaissance for '${domain}'...`);
    addLog("SSRF", "info", "Normalizing FQDN and executing anti-SSRF pre-flight checks...");

    scanTimersRef.current.push(
      window.setTimeout(() => {
        document.getElementById("sensor-feed")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60)
    );

    try {
      const stagedLogs: Array<[number, DiagnosticLog["category"], string]> = [
        [100, "DNS", "Dispatching concurrent DNS lookups (A, AAAA, MX, TXT, NS, SOA)..."],
        [220, "EMAIL", "Auditing SPF policy mechanism and DMARC enforcement (_dmarc)..."],
        [340, "SUBDOMAINS", "Ingesting Certificate Transparency logs & checking dangling CNAMEs..."],
        [460, "TLS", "Connecting to port 443 with SNI to verify certificate authority & ciphers..."],
        [580, "HEADERS", "Executing safe HEAD request to audit HSTS, CSP, and edge defensive headers..."],
        [700, "INTEL", "Aggregating telemetry and dispatching to cognitive threat synthesizer..."],
      ];
      stagedLogs.forEach(([delay, category, message]) => {
        scanTimersRef.current.push(window.setTimeout(() => addLog(category, "info", message), delay));
      });

      const executeFetch = async () => {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 35000);
        try {
          return await fetch("/api/scan", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ domain }),
            signal: controller.signal,
          });
        } finally {
          clearTimeout(timeoutId);
        }
      };

      let response = await executeFetch();

      if (response.status === 502 || response.status === 503 || response.status === 504) {
        addLog("CORE", "warn", "Cloud node waking from idle sleep, retrying telemetry handshake...");
        await new Promise((resolve) => setTimeout(resolve, 2500));
        response = await executeFetch();
      }

      clearScanTimers();

      const rawText = await response.text();
      let data: CompleteScanResult & { error?: string };
      try {
        data = JSON.parse(rawText);
      } catch {
        throw new Error(
          response.ok
            ? "Received malformed telemetry response from server."
            : `Render gateway temporarily unavailable (HTTP ${response.status}). Please retry in a few seconds.`
        );
      }

      if (!response.ok) {
        throw new Error(data.error || "Reconnaissance execution encountered an error.");
      }

      if (data.logs && Array.isArray(data.logs)) {
        setLogs(data.logs);
      }
      setActivePillar("posture");
      setCurrentScan(data);
      playSuccess();

      requestAnimationFrame(() => {
        document.getElementById("scan-workspace")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    } catch (err: unknown) {
      clearScanTimers();
      playAlert();
      const msg =
        err instanceof Error && err.name === "AbortError"
          ? "Scan timed out (35s) while waiting for target/server response. Please try again."
          : err instanceof Error
          ? err.message
          : "Failed to execute scan.";
      setErrorMessage(msg);
      addLog("CORE", "error", `Reconnaissance failed: ${msg}`);
    } finally {
      setIsScanning(false);
    }
  }, [addLog, clearScanTimers, playAlert, playScanDispatch, playSuccess]);

  // Synchronize Navbar / FeaturesDropdown / Mobile Dock jumps with active Post-Scan Workspace Pillar
  useEffect(() => {
    const handleWorkspaceJump = (e: Event) => {
      const detail = (e as CustomEvent<{ tab?: string; sectionId?: string }>).detail;
      if (!detail) return;
      if (detail.sectionId === "topology") {
        setActivePillar("topology");
      } else if (detail.sectionId === "remediation") {
        setActivePillar("remediation");
      } else if (detail.sectionId === "posture" || detail.tab) {
        setActivePillar((prev) => (prev === "stacked" ? "stacked" : "posture"));
        if (detail.tab) {
          setTimeout(() => {
            window.dispatchEvent(new CustomEvent("shador:sync-tab", { detail }));
          }, 60);
        }
      }
    };

    window.addEventListener("shador:switch-tab", handleWorkspaceJump);
    return () => {
      window.removeEventListener("shador:switch-tab", handleWorkspaceJump);
    };
  }, []);

  // Inspect query parameter on mount for automated command palette & batch hub triggers
  const initialTriggerRef = useRef(false);
  useEffect(() => {
    if (typeof window !== "undefined" && !initialTriggerRef.current) {
      initialTriggerRef.current = true;
      const params = new URLSearchParams(window.location.search);
      const scanTarget = params.get("scan") || params.get("domain");
      if (scanTarget && !isScanning && !currentScan) {
        handleScan(scanTarget);
      }
    }
  }, [handleScan, isScanning, currentScan]);

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col text-[#f7f4ee] relative selection:bg-amber-500/30 selection:text-amber-100">
      {/* Precision Tactical Cyber Intelligence Radar & Threat Constellation Engine */}
      <CyberBackground />

      <div className="relative z-10 flex-1 flex flex-col w-full max-w-full">
        {/* Tactical Navbar */}
        <Navbar
          onScanSample={handleScan}
          activeReportId={currentScan?.id}
          hasActiveScan={Boolean(currentScan)}
        />

        {/* Hero Section & Search Terminal (Auto-compacts when scan results are active) */}
        <main className="flex-1">
          <ScanHero
            onScan={handleScan}
            isScanning={isScanning}
            logs={logs}
            errorMessage={errorMessage}
            hasActiveScan={Boolean(currentScan)}
            activeDomain={currentScan?.targetDomain}
            onResetScan={() => {
              setCurrentScan(null);
              setLogs([]);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />

        {/* Post-Scan Focused Workspace (Eliminates Excessive Vertical Scrolling on Mobile) */}
        {currentScan ? (
          <div id="scan-workspace" className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 py-4 sm:py-6 pb-24 sm:pb-12 space-y-6 scroll-mt-20">
            {/* Eclipse Segmented Pillar Switcher */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-2 rounded-2xl border border-[#ffe8c2]/[0.14] bg-[#0e0a15] shadow-[0_14px_38px_-14px_rgba(0,0,0,0.9)] reveal-scale">
              <div className="grid grid-cols-3 sm:flex sm:items-center gap-1.5 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setActivePillar("posture")}
                  className={`flex items-center justify-center gap-1.5 px-2.5 sm:px-4 py-2.5 rounded-xl text-[11px] sm:text-xs font-mono font-bold transition-all duration-150 cursor-pointer ${
                    activePillar === "posture"
                      ? "bg-amber-500/20 text-amber-200 border border-amber-400/50 shadow-[0_0_16px_rgba(255,122,24,0.22)]"
                      : "text-[#c8c0b4] hover:text-white border border-transparent hover:bg-white/[0.04]"
                  }`}
                >
                  <Shield className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                  <span className="truncate">Posture</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActivePillar("topology")}
                  className={`flex items-center justify-center gap-1.5 px-2.5 sm:px-4 py-2.5 rounded-xl text-[11px] sm:text-xs font-mono font-bold transition-all duration-150 cursor-pointer ${
                    activePillar === "topology"
                      ? "bg-purple-500/20 text-purple-200 border border-purple-400/50 shadow-[0_0_16px_rgba(168,85,247,0.24)]"
                      : "text-[#c8c0b4] hover:text-white border border-transparent hover:bg-white/[0.04]"
                  }`}
                >
                  <Activity className="h-3.5 w-3.5 text-purple-400 shrink-0" />
                  <span className="truncate">Topology</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActivePillar("remediation")}
                  className={`flex items-center justify-center gap-1.5 px-2.5 sm:px-4 py-2.5 rounded-xl text-[11px] sm:text-xs font-mono font-bold transition-all duration-150 cursor-pointer ${
                    activePillar === "remediation"
                      ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/50 shadow-[0_0_16px_rgba(16,185,129,0.2)]"
                      : "text-[#c8c0b4] hover:text-white border border-transparent hover:bg-white/[0.04]"
                  }`}
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  <span className="truncate">AI Fixes</span>
                </button>
              </div>

              <div className="hidden sm:flex items-center gap-2 shrink-0 pr-1">
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#161022] px-2.5 py-1.5 text-[10.5px] font-mono font-bold tabular-nums text-[#e8e3da]">
                  <span className="text-amber-300">GRADE {currentScan.score.letterGrade}</span>
                  <span className="text-white/20">·</span>
                  <span className={currentScan.score.score <= 35 ? "text-emerald-300" : currentScan.score.score <= 65 ? "text-amber-300" : "text-rose-300"}>
                    {currentScan.score.score} RISK
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setActivePillar((prev) => (prev === "stacked" ? "posture" : "stacked"))}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-mono font-semibold border transition-colors cursor-pointer ${
                    activePillar === "stacked"
                      ? "border-amber-400/50 bg-amber-500/15 text-amber-200"
                      : "border-white/[0.1] bg-white/[0.03] text-[#e8e3da] hover:text-white"
                  }`}
                  title="Toggle Focused View vs Stacked Scrollable View"
                >
                  {activePillar === "stacked" ? <Layers className="h-3.5 w-3.5 text-amber-400" /> : <Rows className="h-3.5 w-3.5 text-amber-400" />}
                  <span>{activePillar === "stacked" ? "Focused Mode" : "All Stacked"}</span>
                </button>
              </div>
            </div>

            {/* Posture Dashboard & Analytical Breakdown */}
            {(activePillar === "posture" || activePillar === "stacked") && (
              <div key={`posture-${currentScan.id}`} className="reveal-up">
                <AuditDashboard scan={currentScan} />
              </div>
            )}

            {/* Interactive Topological Graph Section */}
            {(activePillar === "topology" || activePillar === "stacked") && (
              <div id="topology" key={`topology-${currentScan.id}`} className="space-y-4 scroll-mt-24 reveal-up">
                <div>
                  <h2 className="text-lg sm:text-2xl font-bold tracking-tight text-[#faf7f2] flex items-center gap-2 font-mono">
                    <span className="text-amber-400">[</span>
                    <Activity className="h-5 w-5 text-amber-400" />
                    <span>Interactive Relational Topology Canvas</span>
                    <span className="text-purple-400">]</span>
                  </h2>
                  <p className="text-xs text-[#c8c0b4] font-mono mt-1">
                    Visual attack surface topology with relational perimeter node mapping and vulnerability severity classification
                  </p>
                </div>

                <TopologyCanvas topology={currentScan.topology} domain={currentScan.targetDomain} />
              </div>
            )}

            {/* Autonomous Threat Modeling Studio & Remediation Diffs */}
            {(activePillar === "remediation" || activePillar === "stacked") && (
              <div key={`remediation-${currentScan.id}`} className="reveal-up">
                <AiThreatReport
                  analysis={currentScan.aiAnalysis}
                  targetDomain={currentScan.targetDomain}
                />
              </div>
            )}
          </div>
        ) : (
          /* Landing Feature Matrix Showcase */
          <FeatureShowcase />
        )}
      </main>

      {/* Eclipse Production Footer */}
      <footer className="w-full border-t border-[#ffe8c2]/10 bg-[#08060c] relative py-8 text-xs font-mono text-[#a79f94] overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-amber-400/50 via-amber-200/55 via-purple-500/50 to-transparent pointer-events-none" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <span className="font-semibold text-[#e8e3da] tracking-wide">
            © 2026 SHADOR by Akshay Sharma. All rights reserved.
          </span>
          <span className="inline-flex items-center gap-2 text-[10.5px] uppercase tracking-[0.16em] text-[#a79f94]">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            <span>Eclipse Edition · Zero-Intrusion EASM</span>
          </span>
        </div>
      </footer>
    </div>
  </div>
);
}
