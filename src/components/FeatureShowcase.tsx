"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ShieldCheck,
  MailCheck,
  LockKeyhole,
  Layers,
  Terminal,
  Flame,
  Radar,
  Cpu,
  ArrowUpRight,
  Zap,
  Globe,
} from "lucide-react";

const PIPELINE_STEPS = [
  {
    step: "01",
    label: "Validate & Shield",
    detail: "RFC 1035 & Anti-SSRF",
    color: "text-amber-200 border-amber-400/35 bg-amber-500/15",
  },
  {
    step: "02",
    label: "Enumerate Surface",
    detail: "CT Logs & Dangling CNAMEs",
    color: "text-orange-200 border-orange-400/35 bg-orange-500/15",
  },
  {
    step: "03",
    label: "Audit Cryptography",
    detail: "TLS 1.3, SPF, DMARC & Edge",
    color: "text-purple-200 border-purple-400/35 bg-purple-500/15",
  },
  {
    step: "04",
    label: "Synthesize Diffs",
    detail: "Attack Chains & Hardening",
    color: "text-emerald-200 border-emerald-400/35 bg-emerald-500/15",
  },
];

const METRICS_STRIP = [
  { label: "Recon Mode", value: "100% Passive", sub: "Zero intrusion footprint", icon: Radar, color: "text-amber-300" },
  { label: "Threat Vectors", value: "Multi-Vector", sub: "Cloud & subdomain takeovers", icon: Flame, color: "text-orange-300" },
  { label: "Cryptography", value: "Zero-Trust TLS", sub: "TLSv1.3 & HSTS verified", icon: LockKeyhole, color: "text-[#faf7f2]" },
  { label: "Remediation", value: "Actionable Diffs", sub: "Nginx, BIND & Cloudflare", icon: Cpu, color: "text-purple-300" },
];

const FEATURES = [
  {
    num: "01",
    icon: ShieldCheck,
    tag: "RFC 1035 / Anti-SSRF",
    badgeClass: "badge-chroma-amber",
    iconGlow: "from-amber-500/20 to-orange-600/10 border-amber-400/40 text-amber-300",
    spot: "rgba(255, 122, 24, 0.16)",
    hoverBorder: "rgba(251, 191, 36, 0.45)",
    line: "#fbbf24",
    title: "Hardened SSRF & RFC 1035 Fortress",
    description:
      "Normalizes octal, decimal, and hex IP evasions. Hard-blocks RFC 1918 private subnets, loopbacks, and cloud metadata (169.254.169.254) with dual-stack IPv4/IPv6 resolution.",
    highlight: "Zero Internal Ingestion Risk",
    highlightColor: "text-amber-300",
    span: "lg:col-span-2",
  },
  {
    num: "02",
    icon: Flame,
    tag: "Passive OSINT & CT",
    badgeClass: "badge-chroma-rose",
    iconGlow: "from-orange-500/20 to-rose-600/10 border-orange-400/40 text-orange-300",
    spot: "rgba(255, 84, 54, 0.16)",
    hoverBorder: "rgba(255, 122, 24, 0.45)",
    line: "#ff5436",
    title: "Dangling CNAME Takeover Radar",
    description:
      "Streams passive Certificate Transparency logs from crt.sh and tests orphaned DNS pointers across AWS S3, GitHub Pages, Heroku, Azure, and Surge.",
    highlight: "Hijacking Prevention",
    highlightColor: "text-orange-300",
    span: "",
  },
  {
    num: "03",
    icon: MailCheck,
    tag: "RFC 7208 / 7489",
    badgeClass: "badge-chroma-violet",
    iconGlow: "from-purple-500/20 to-violet-600/10 border-purple-400/40 text-purple-300",
    spot: "rgba(168, 85, 247, 0.16)",
    hoverBorder: "rgba(192, 132, 252, 0.45)",
    line: "#c084fc",
    title: "SPF PermError & DMARC Enforcer",
    description:
      "Audits SPF mechanisms against the strict 10-DNS lookup limit to catch fatal PermErrors. Evaluates DMARC p=reject/quarantine, MTA-STS, and BIMI trust.",
    highlight: "Phishing Risk Index",
    highlightColor: "text-purple-300",
    span: "",
  },
  {
    num: "04",
    icon: LockKeyhole,
    tag: "Port 443 TLS",
    badgeClass: "badge-chroma-emerald",
    iconGlow: "from-emerald-500/20 to-teal-600/10 border-emerald-400/40 text-emerald-300",
    spot: "rgba(16, 185, 129, 0.14)",
    hoverBorder: "rgba(52, 211, 153, 0.45)",
    line: "#34d399",
    title: "Cryptographic TLS & Cipher Posture",
    description:
      "Direct socket handshake on port 443 with SNI. Evaluates cipher resilience, protocol version (TLSv1.3), expiry countdown, and self-signed risks.",
    highlight: "Handshake Verification",
    highlightColor: "text-emerald-300",
    span: "",
  },
  {
    num: "05",
    icon: Layers,
    tag: "OWASP Edge",
    badgeClass: "badge-chroma-white",
    iconGlow: "from-amber-400/15 to-purple-500/15 border-white/25 text-[#faf7f2]",
    spot: "rgba(253, 230, 138, 0.12)",
    hoverBorder: "rgba(253, 230, 138, 0.42)",
    line: "#fde68a",
    title: "Edge Defensive Headers & RFC 9116",
    description:
      "Audits HSTS max-age, CSP restrictions, X-Frame-Options clickjacking mitigation, HTTPS redirects, and security.txt disclosure.",
    highlight: "OWASP Mapping",
    highlightColor: "text-amber-200",
    span: "",
  },
  {
    num: "06",
    icon: Terminal,
    tag: "Autonomous Defense",
    badgeClass: "badge-chroma-violet",
    iconGlow: "from-purple-500/20 to-fuchsia-600/10 border-purple-400/40 text-purple-200",
    spot: "rgba(168, 85, 247, 0.18)",
    hoverBorder: "rgba(192, 132, 252, 0.48)",
    line: "#a855f7",
    title: "Adversary Attack Chain Simulation & Hardening",
    description:
      "Synthesizes multi-stage adversary attack chain scenarios and generates copy-paste Nginx, BIND9 DNS, Cloudflare, and security header remediation configurations.",
    highlight: "1-Click Infrastructure Diffs",
    highlightColor: "text-purple-300",
    span: "lg:col-span-2",
  },
  {
    num: "07",
    icon: Globe,
    tag: "3D Spatial",
    badgeClass: "badge-chroma-amber",
    iconGlow: "from-amber-500/20 to-purple-600/10 border-amber-400/40 text-amber-200",
    spot: "rgba(255, 122, 24, 0.16)",
    hoverBorder: "rgba(251, 191, 36, 0.45)",
    line: "#ff7a18",
    title: "3D Orbital Geo-IP & Topology Graph",
    description:
      "Interactive orthographic globe, ASN/BGP routing visualization, and touch-accelerated attack surface node graph.",
    highlight: "Live Spatial Mapping",
    highlightColor: "text-amber-300",
    span: "",
  },
];

function handleSpotlightMove(e: React.PointerEvent<HTMLDivElement>) {
  if (e.pointerType !== "mouse") return;
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
}

export function FeatureShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="features"
      className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-24 space-y-12 sm:space-y-16"
    >
      {/* Editorial Asymmetric Section Header */}
      <div
        className={`flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-white/[0.08] ${
          visible ? "reveal-up" : "opacity-0"
        }`}
      >
        <div className="space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-[10.5px] font-mono font-bold uppercase tracking-[0.2em] text-amber-300">
            <span className="h-[1px] w-6 bg-gradient-to-r from-amber-400 to-purple-400" />
            <span>Engine Capabilities &amp; Architecture</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-[-0.03em] leading-[1.08] text-[#faf7f2] font-mono">
            Full-spectrum visibility.{" "}
            <span className="bg-gradient-to-r from-[#ff9436] via-[#fde68a] to-[#c084fc] bg-clip-text text-transparent">
              Zero noise.
            </span>
          </h2>
        </div>

        <p className="max-w-md text-xs sm:text-sm text-[#c8c0b4] leading-relaxed font-sans">
          Purpose-built for security engineers and founders who want crystal-clear external perimeter intelligence with instant remediation playbooks.
        </p>
      </div>

      {/* Unified Architectural Metrics Strip */}
      <div
        id="architecture"
        className={`rounded-3xl border border-[#ffe8c2]/10 bg-[#0e0a15]/95 overflow-hidden grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.08] scroll-mt-24 ${
          visible ? "reveal-up" : "opacity-0"
        }`}
        style={{ ["--reveal-delay" as string]: "80ms" }}
      >
        {METRICS_STRIP.map((m) => {
          const Icon = m.icon;
          return (
            <div key={m.label} className="p-5 sm:p-6 space-y-1.5 hover:bg-white/[0.025] transition-colors">
              <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.16em] text-[#a79f94]">
                <Icon className={`h-3.5 w-3.5 ${m.color}`} />
                <span>{m.label}</span>
              </div>
              <div className={`text-lg sm:text-xl font-black font-mono ${m.color}`}>
                {m.value}
              </div>
              <div className="text-xs text-[#c8c0b4]/75 font-sans">
                {m.sub}
              </div>
            </div>
          );
        })}
      </div>

      {/* 4-Phase Kinetic Execution Rail */}
      <div
        className={`relative rounded-3xl border border-white/[0.08] bg-[#0b0811] p-5 sm:p-7 space-y-5 ${
          visible ? "reveal-up" : "opacity-0"
        }`}
        style={{ ["--reveal-delay" as string]: "130ms" }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-mono font-bold uppercase tracking-[0.18em] text-[#faf7f2] flex items-center gap-2">
            <Zap className="h-4 w-4 text-amber-400" />
            Parallel Execution Pipeline
          </span>
          <span className="text-[10px] font-mono text-amber-200 bg-amber-500/15 border border-amber-400/30 px-2.5 py-1 rounded-full uppercase">
            Concurrent · Non-Intrusive
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {PIPELINE_STEPS.map((item, idx) => (
            <div key={item.step} className="rounded-2xl border border-white/[0.08] bg-[#130e1c] p-4 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border tabular-nums ${item.color}`}>
                  {item.step}
                </span>
                {idx < PIPELINE_STEPS.length - 1 && (
                  <span className="hidden lg:block flex-1 signal-pulse-track rounded-full" />
                )}
              </div>
              <div>
                <div className="text-sm font-mono font-bold text-[#faf7f2]">{item.label}</div>
                <div className="text-[11px] font-sans text-[#c8c0b4]/80 mt-0.5">{item.detail}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Asymmetric Precision Bento Feature Grid */}
      <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feat, idx) => {
          const Icon = feat.icon;
          return (
            <div
              key={feat.num}
              onPointerMove={handleSpotlightMove}
              className={`bento-card group rounded-3xl p-6 sm:p-7 flex flex-col justify-between contain-paint ${feat.span} ${
                visible ? "reveal-up" : "opacity-0"
              }`}
              style={
                {
                  "--spot-color": feat.spot,
                  "--hover-border": feat.hoverBorder,
                  "--accent-line": feat.line,
                  "--reveal-delay": `${140 + idx * 45}ms`,
                } as React.CSSProperties
              }
            >
              <span className="absolute -right-1 -top-4 text-7xl font-black font-mono text-white/[0.03] select-none pointer-events-none tabular-nums">
                {feat.num}
              </span>

              <div className="relative space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className={`h-12 w-12 rounded-2xl bg-gradient-to-br border flex items-center justify-center transition-transform duration-200 md:group-hover:scale-105 ${feat.iconGlow}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className={`text-[10px] font-mono font-bold px-3 py-1 rounded-full ${feat.badgeClass}`}>
                    {feat.tag}
                  </span>
                </div>

                <div>
                  <h3 className="text-base sm:text-lg font-bold text-[#faf7f2] group-hover:text-amber-200 transition-colors font-mono tracking-tight">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-[13.5px] text-[#d0c8bc] leading-relaxed font-sans">
                    {feat.description}
                  </p>
                </div>
              </div>

              <div className="relative mt-6 pt-3.5 border-t border-white/[0.07] flex items-center justify-between text-xs font-mono">
                <span className={`text-[11px] font-bold ${feat.highlightColor}`}>
                  {feat.highlight}
                </span>
                <ArrowUpRight className="h-4 w-4 text-[#a79f94] transition-all duration-200 group-hover:text-amber-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
