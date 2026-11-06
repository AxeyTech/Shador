import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getScanById } from "@/lib/db/storage";
import { Navbar } from "@/components/Navbar";
import { AuditDashboard } from "@/components/AuditDashboard";
import { AiThreatReport } from "@/components/AiThreatReport";
import { ReportTopologyWrapper } from "@/components/ReportTopologyWrapper";
import { CyberBackground } from "@/components/CyberBackground";
import { CopyReportLinkButton } from "@/components/CopyReportLinkButton";
import { ArrowLeft, Clock, Activity, Printer } from "lucide-react";

interface ReportPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: ReportPageProps) {
  const { id } = await params;
  const scan = await getScanById(id);

  if (!scan) {
    return {
      title: "SHADOR — Report Not Found",
      description: "Passive attack surface intelligence, DNS security, and autonomous threat modeling.",
    };
  }

  const title = `SHADOR — ${scan.targetDomain} [${scan.score.letterGrade}]`;
  const description = `Attack surface audit snapshot for ${scan.targetDomain}. Posture Grade: [${scan.score.letterGrade}] (Risk Score: ${scan.score.score}/100).`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
      images: [
        {
          url: "/shador-oni-logo.jpg?v=2",
          width: 736,
          height: 736,
          alt: `${scan.targetDomain} SHADOR Report`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/shador-oni-logo.jpg?v=2"],
    },
  };
}

export default async function ReportPage({ params }: ReportPageProps) {
  const { id } = await params;
  const scan = await getScanById(id);

  if (!scan) {
    notFound();
  }

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col text-[#f7f4ee] relative selection:bg-amber-500/30 selection:text-amber-100">
      {/* Solar Eclipse Horizon Atmosphere */}
      <CyberBackground />

      <div className="relative z-10 flex-1 flex flex-col w-full max-w-full">
        <Navbar activeReportId={scan.id} hasActiveScan={true} />

        <main className="flex-1 mx-auto max-w-7xl w-full px-3 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-16 space-y-8 sm:space-y-10">
          {/* Navigation Breadcrumb & Snapshot Header */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#ffe8c2]/[0.14]">
            <div className="flex flex-col gap-1.5 min-w-0">
              <Link
                href="/"
                className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-amber-300 hover:text-amber-100 transition-colors w-fit focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70 rounded-lg px-1 -ml-1"
              >
                <ArrowLeft className="h-4 w-4 shrink-0" />
                <span>Launch New Recon Scan</span>
              </Link>
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <h1 className="text-lg sm:text-xl font-mono font-bold text-[#faf7f2] truncate">
                  {scan.targetDomain}
                </h1>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-mono font-bold tabular-nums text-amber-200 shrink-0">
                  <span>GRADE {scan.score.letterGrade}</span>
                  <span className="text-white/25">·</span>
                  <span>{scan.score.score} RISK</span>
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
              <CopyReportLinkButton reportId={scan.id} />

              <a
                href={`/api/reports/${scan.id}/print`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 min-h-[34px] px-3 py-1.5 rounded-full border border-amber-400/45 bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 text-xs font-mono font-bold transition-all shadow-[0_0_14px_rgba(255,122,24,0.18)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70"
                title="Print or Save Executive CISO Threat Dossier as PDF"
              >
                <Printer className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                <span>Executive PDF</span>
              </a>

              <span className="inline-flex items-center gap-1.5 min-h-[34px] text-[11px] sm:text-xs font-mono text-[#e8e3da] bg-[#0e0a15] border border-[#ffe8c2]/[0.14] px-3 py-1 rounded-full">
                <Clock className="h-3.5 w-3.5 text-purple-300 shrink-0" />
                <span className="truncate">{new Date(scan.sanitizedAt).toLocaleString()}</span>
              </span>

              <span className="text-[11px] font-mono text-[#a79f94] truncate max-w-[160px] sm:max-w-none" title={scan.id}>
                ID: {scan.id}
              </span>
            </div>
          </div>

          {/* Topological Attack Surface Canvas */}
          <div id="topology" className="space-y-4 scroll-mt-24">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-lg sm:text-2xl font-bold tracking-tight text-[#faf7f2] flex items-center gap-2 font-mono">
                  <span className="text-amber-400">[</span>
                  <Activity className="h-5 w-5 text-amber-400 shrink-0" />
                  <span>Interactive Relational Topology Canvas</span>
                  <span className="text-purple-400">]</span>
                </h2>
                <p className="text-xs text-[#c8c0b4] font-mono mt-1">
                  Visual attack surface topology with relational perimeter node mapping and vulnerability severity classification
                </p>
              </div>
            </div>

            <ReportTopologyWrapper topology={scan.topology} domain={scan.targetDomain} />
          </div>

          {/* Posture Dashboard */}
          <AuditDashboard scan={scan} />

          {/* Autonomous Threat Modeling & Remediation Scripts */}
          <AiThreatReport analysis={scan.aiAnalysis} targetDomain={scan.targetDomain} />
        </main>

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
