"use client";

import React, { useEffect, useRef, useState } from "react";
import { Activity, Radio, ChevronDown, ChevronUp, Copy, Check } from "lucide-react";
import { TextScramble } from "./TextScramble";
import type { DiagnosticLog } from "@/lib/types/scanner";

interface DiagnosticTerminalProps {
  logs: DiagnosticLog[];
  isScanning: boolean;
}

export function DiagnosticTerminal({ logs, isScanning }: DiagnosticTerminalProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [copied, setCopied] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current && !collapsed) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs, collapsed]);

  const handleCopyLogs = () => {
    const text = logs
      .map((l) => `[${l.timestamp.split("T")[1]?.replace("Z", "") || ""}] [${l.category}] ${l.message}`)
      .join("\n");
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getCategoryColor = (cat: DiagnosticLog["category"]) => {
    switch (cat) {
      case "SSRF":
        return "badge-chroma-violet";
      case "DNS":
        return "badge-chroma-white";
      case "EMAIL":
        return "badge-chroma-amber";
      case "SUBDOMAINS":
        return "badge-chroma-rose";
      case "TLS":
        return "badge-chroma-emerald";
      case "HEADERS":
        return "badge-chroma-crimson";
      case "INTEL":
      case "SYNTH":
        return "badge-chroma-violet";
      default:
        return "bg-white/[0.06] border border-white/[0.15] text-[#faf7f2]";
    }
  };

  const getLevelColor = (level: DiagnosticLog["level"]) => {
    switch (level) {
      case "error":
        return "text-rose-300 font-semibold";
      case "warn":
        return "text-amber-300";
      case "success":
        return "text-emerald-300 font-medium";
      default:
        return "text-[#e8e3da]";
    }
  };

  return (
    <div
      id="sensor-feed"
      className={`relative w-full rounded-2xl border border-[#ffe8c2]/[0.14] bg-[#0c0913] shadow-[0_24px_60px_-22px_rgba(0,0,0,0.92)] overflow-hidden scroll-mt-24 transition-colors duration-200 ${
        isScanning ? "edge-laser-top border-amber-400/40" : ""
      }`}
    >
      {/* Window Bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-[#110d1b] border-b border-white/[0.08]">
        <div className="flex items-center gap-3 min-w-0">
          {/* Sleek Window Dots */}
          <div className="hidden sm:flex items-center gap-1.5 mr-1">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-orange-500/75" />
            <span className="h-2.5 w-2.5 rounded-full bg-purple-500/80" />
          </div>

          <div className="relative h-7 w-7 rounded-lg bg-[#1a1326] border border-amber-400/35 flex items-center justify-center shrink-0">
            <span className="h-2 w-2 rounded-full bg-amber-400 animate-optic-pulse" />
            <Activity className="absolute h-3.5 w-3.5 text-purple-300/45" />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2.5 min-w-0">
            <span className="text-[11px] sm:text-xs font-mono font-bold tracking-[0.12em] text-[#faf7f2] uppercase truncate">
              Eclipse Telemetry Console
            </span>
            <span className="text-[10px] font-mono text-[#c8c0b4]/80 tabular-nums">
              {logs.length > 0 ? (
                <span className="text-amber-200 bg-amber-500/15 px-2 py-0.5 rounded-full border border-amber-400/30">
                  {logs.length} events
                </span>
              ) : (
                "Standby · Waiting for FQDN"
              )}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isScanning ? (
            <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-amber-200 bg-amber-500/15 border border-amber-400/40 px-2.5 py-1 rounded-full">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-ping" />
              <span className="hidden sm:inline">HARVESTING</span>
            </div>
          ) : logs.length > 0 ? (
            <div className="hidden sm:flex items-center gap-1.5 text-[10px] font-mono font-medium text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 rounded-full">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              <span>COMPLETED</span>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-1.5 text-[10px] font-mono text-[#c8c0b4] bg-white/[0.04] border border-white/[0.08] px-2.5 py-1 rounded-full">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              <span>READY</span>
            </div>
          )}

          {logs.length > 0 && (
            <button
              type="button"
              onClick={handleCopyLogs}
              className="flex items-center gap-1 text-[11px] font-mono text-[#e8e3da] hover:text-white px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] transition-colors cursor-pointer"
              title="Copy raw audit logs"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5 text-[#c8c0b4]" />}
              <span className="hidden sm:inline">{copied ? "Copied" : "Copy"}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="text-[#c8c0b4] hover:text-white p-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] transition-colors cursor-pointer"
            title={collapsed ? "Expand telemetry console" : "Collapse telemetry console"}
            aria-label={collapsed ? "Expand telemetry console" : "Collapse telemetry console"}
          >
            {collapsed ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {isScanning && (
        <div className="h-[2px] w-full bg-white/[0.04] overflow-hidden">
          <div
            className="h-full w-1/3 bg-gradient-to-r from-transparent via-amber-400 to-purple-500"
            style={{ animation: "beam-slide-x 1.4s ease-in-out infinite" }}
          />
        </div>
      )}

      {!collapsed && (
        <div
          ref={scrollRef}
          className="relative h-40 overflow-y-auto p-4 space-y-2 font-mono text-xs bg-[#08060c] custom-scrollbar"
        >
          {isScanning && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-0 right-0 top-0 h-10 bg-gradient-to-b from-amber-400/15 to-transparent terminal-scan-beam"
            />
          )}

          {logs.length === 0 ? (
            <div className="h-full flex flex-col sm:flex-row items-center justify-center gap-3 text-[#c8c0b4]/85 py-4 text-center sm:text-left">
              <div className="h-9 w-9 rounded-xl bg-amber-500/10 border border-amber-400/30 flex items-center justify-center shrink-0">
                <Radio className="h-4 w-4 text-amber-400 animate-pulse" />
              </div>
              <div>
                <div className="text-[#faf7f2] text-xs font-mono font-bold">
                  Sensors Armed &amp; Awaiting Target Domain
                </div>
                <div className="text-[11px] text-[#c8c0b4]/70 font-sans mt-0.5">
                  Live DNS, CT logs, TLS handshake, SPF/DMARC, and OWASP header telemetry streams here.
                </div>
              </div>
            </div>
          ) : (
            logs.map((log, idx) => (
              <div
                key={log.id}
                className="flex items-start gap-2.5 leading-relaxed hover:bg-white/[0.03] px-2 py-1 rounded-lg border-l-2 border-transparent hover:border-amber-400/50 transition-colors"
              >
                <span className="text-[10px] text-[#a79f94] select-none shrink-0 pt-0.5 tabular-nums">
                  {log.timestamp.split("T")[1]?.replace("Z", "").slice(0, 8)}
                </span>
                <span
                  className={`text-[9px] font-bold px-1.5 py-0.5 rounded shrink-0 uppercase tracking-wider ${getCategoryColor(
                    log.category
                  )}`}
                >
                  {log.category}
                </span>
                <span className={`break-words sm:break-all flex-1 ${getLevelColor(log.level)}`}>
                  <TextScramble text={log.message} enabled={idx >= logs.length - 3 && isScanning} />
                </span>
                {log.durationMs !== undefined && log.durationMs > 0 && (
                  <span className="text-[10px] text-[#a79f94] shrink-0 ml-auto tabular-nums">
                    {log.durationMs}ms
                  </span>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
