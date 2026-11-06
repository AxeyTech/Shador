import Link from "next/link";
import { ShieldAlert, ArrowLeft } from "lucide-react";

export const dynamic = "force-static";

export default function NotFound() {
  return (
    <main
      className="min-h-screen flex items-center justify-center p-4 sm:p-6 select-none relative overflow-hidden"
      style={{ backgroundColor: "#07050a" }}
    >
      <div
        className="absolute top-1/4 -left-20 w-80 h-80 rounded-full pointer-events-none"
        style={{ background: "radial-gradient(closest-side, rgba(255,122,24,0.16), transparent)" }}
      />
      <div
        className="absolute bottom-1/4 -right-20 w-80 h-80 rounded-full pointer-events-none"
        style={{ background: "radial-gradient(closest-side, rgba(168,85,247,0.16), transparent)" }}
      />

      <div
        className="max-w-md w-full rounded-2xl border border-[#ffe8c2]/[0.14] p-6 sm:p-8 text-center space-y-5 shadow-2xl relative z-10"
        style={{ backgroundColor: "#0e0a15" }}
      >
        <div className="h-14 w-14 rounded-2xl border border-amber-400/40 bg-amber-500/15 flex items-center justify-center mx-auto shadow-[0_0_24px_rgba(255,122,24,0.25)]">
          <ShieldAlert className="h-7 w-7 text-amber-300" />
        </div>

        <div className="space-y-1.5">
          <div className="text-[11px] font-mono font-bold text-amber-300 tracking-widest uppercase">
            ERR_TARGET_NODE_UNRESOLVED · 404
          </div>
          <h1 className="text-xl sm:text-2xl font-mono font-bold text-[#faf7f2] tracking-tight">
            Perimeter Path Not Found
          </h1>
          <p className="text-xs sm:text-sm text-[#c8c0b4] font-sans leading-relaxed pt-1">
            The requested intelligence vector, dossier ID, or audit path does not exist on this active network topology fabric.
          </p>
        </div>

        <div className="pt-2 flex justify-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-xl border border-amber-400/50 bg-amber-500/20 hover:bg-amber-500/30 text-amber-100 text-xs font-mono font-bold transition-all shadow-[0_0_18px_rgba(255,122,24,0.22)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            <span>Return to SHADOR Radar</span>
          </Link>
        </div>

        <div className="pt-4 border-t border-[#ffe8c2]/10 text-[10px] font-mono text-[#a79f94]">
          SHADOR Eclipse Edition · Attack Surface &amp; OSINT Engine
        </div>
      </div>
    </main>
  );
}
