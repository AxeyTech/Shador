"use client";

import React, { useState, useCallback } from "react";
import { Check, Link2 } from "lucide-react";

interface CopyReportLinkButtonProps {
  reportId: string;
}

export function CopyReportLinkButton({ reportId }: CopyReportLinkButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    const shareUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/report/${encodeURIComponent(reportId)}`
        : `/report/${encodeURIComponent(reportId)}`;

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = shareUrl;
        textArea.style.position = "fixed";
        textArea.style.opacity = "0";
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand("copy");
        document.body.removeChild(textArea);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }, [reportId]);

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label="Copy shareable report link"
      className={`inline-flex items-center justify-center gap-1.5 min-h-[34px] px-3 py-1.5 rounded-full border text-xs font-mono font-bold transition-all active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70 ${
        copied
          ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-200 shadow-[0_0_14px_rgba(16,185,129,0.22)]"
          : "border-[#ffe8c2]/[0.14] bg-[#140f1d] hover:border-amber-400/50 hover:bg-amber-500/15 text-[#faf7f2] hover:text-amber-100"
      }`}
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
          <span>Link Copied</span>
        </>
      ) : (
        <>
          <Link2 className="h-3.5 w-3.5 text-amber-300 shrink-0" />
          <span>Copy Link</span>
        </>
      )}
    </button>
  );
}
