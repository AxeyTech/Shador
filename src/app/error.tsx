"use client";

import React, { useEffect } from "react";
import { ShieldAlert, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("SHADOR Runtime Error:", error);
  }, [error]);

  return (
    <main className="min-h-screen flex items-center justify-center p-4 sm:p-6 bg-[#07050a] text-[#f7f4ee] relative overflow-hidden">
      <div
        className="absolute top-1/4 -left-20 w-72 h-72 rounded-full pointer-events-none"
        style={{ background: "radial-gradient(closest-side, rgba(255,122,24,0.14), transparent)" }}
      />
      <div
        className="absolute bottom-1/4 -right-20 w-72 h-72 rounded-full pointer-events-none"
        style={{ background: "radial-gradient(closest-side, rgba(168,85,247,0.14), transparent)" }}
      />

      <div className="max-w-md w-full rounded-2xl border border-[#ffe8c2]/[0.14] bg-[#0e0a15] p-6 sm:p-8 text-center space-y-5 shadow-2xl relative z-10">
        <div className="h-14 w-14 rounded-2xl border border-amber-400/40 bg-amber-500/15 flex items-center justify-center mx-auto shadow-[0_0_24px_rgba(255,122,24,0.22)]">
          <ShieldAlert className="h-7 w-7 text-amber-300" />
        </div>
        <div className="space-y-1.5">
          <p className="text-[11px] font-mono font-bold uppercase tracking-widest text-amber-300">
            SHADOR TELEMETRY RECOVERY
          </p>
          <h2 className="text-lg sm:text-xl font-mono font-bold text-[#faf7f2]">
            Transient Connection Interrupt
          </h2>
          <p className="text-xs sm:text-sm text-[#c8c0b4] font-sans leading-relaxed">
            {error.message || "The interface encountered a temporary load interrupt."}
          </p>
        </div>
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl border border-amber-400/50 bg-amber-500/20 px-6 py-2.5 text-xs font-mono font-bold text-amber-100 hover:bg-amber-500/30 transition-colors cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70"
        >
          <RotateCcw className="h-4 w-4 shrink-0" />
          <span>Recover Interface</span>
        </button>
      </div>
    </main>
  );
}
