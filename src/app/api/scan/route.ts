/**
 * SHADOR - API Route: /api/scan
 * Handles asynchronous domain scanning with SSRF validation, per-IP sliding-window
 * rate limiting, in-flight request coalescing, and short-TTL normalized-domain caching.
 */

import { NextResponse } from "next/server";
import { z } from "zod";
import { executeShadowTraceRecon } from "@/lib/scanner/orchestrator";
import { DomainValidationError, sanitizeDomainInput } from "@/lib/scanner/ssrf-guard";
import { saveScanRecord } from "@/lib/db/storage";
import type { CompleteScanResult } from "@/lib/types/scanner";

export const dynamic = "force-dynamic";

const scanRequestSchema = z.object({
  domain: z.string().min(1, "Domain is required").max(253, "Domain exceeds maximum length"),
  userId: z.string().optional().nullable(),
  forceRefresh: z.boolean().optional(),
});

// Bounded per-IP sliding-window rate limiter (protects Render Free-tier resources & prevents 429 cascades)
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 12;
const MAX_IP_ENTRIES = 500;
const ipRequestHistory = new Map<string, number[]>();

// Bounded short-TTL normalized-domain cache (5 minutes) for instant repeat scans
const CACHE_TTL_MS = 5 * 60_000;
const MAX_CACHE_ENTRIES = 80;
interface CachedScanEntry {
  expiresAt: number;
  scan: CompleteScanResult;
}
const scanResultCache = new Map<string, CachedScanEntry>();

// Coalesce concurrent scans for the exact same normalized domain
const inFlightScans = new Map<string, Promise<CompleteScanResult>>();

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first && first.length <= 64) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp && realIp.length <= 64) return realIp;
  return "unknown";
}

function checkRateLimit(clientIp: string): { allowed: boolean; remaining: number; retryAfterSec: number } {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;

  // Periodic bounded cleanup so memory stays strictly flat
  if (ipRequestHistory.size >= MAX_IP_ENTRIES) {
    for (const [ip, timestamps] of ipRequestHistory.entries()) {
      const recent = timestamps.filter((ts) => ts > windowStart);
      if (recent.length === 0) {
        ipRequestHistory.delete(ip);
      } else {
        ipRequestHistory.set(ip, recent);
      }
    }
    if (ipRequestHistory.size >= MAX_IP_ENTRIES) {
      const oldestKey = ipRequestHistory.keys().next().value;
      if (oldestKey) ipRequestHistory.delete(oldestKey);
    }
  }

  const timestamps = (ipRequestHistory.get(clientIp) || []).filter((ts) => ts > windowStart);
  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldestInWindow = timestamps[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldestInWindow + RATE_LIMIT_WINDOW_MS - now) / 1000));
    ipRequestHistory.set(clientIp, timestamps);
    return { allowed: false, remaining: 0, retryAfterSec };
  }

  timestamps.push(now);
  ipRequestHistory.set(clientIp, timestamps);
  return {
    allowed: true,
    remaining: Math.max(0, RATE_LIMIT_MAX_REQUESTS - timestamps.length),
    retryAfterSec: 0,
  };
}

function getCachedScan(normalizedDomain: string): CompleteScanResult | null {
  const entry = scanResultCache.get(normalizedDomain);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    scanResultCache.delete(normalizedDomain);
    return null;
  }
  // Refresh LRU order
  scanResultCache.delete(normalizedDomain);
  scanResultCache.set(normalizedDomain, entry);
  return entry.scan;
}

function setCachedScan(normalizedDomain: string, scan: CompleteScanResult): void {
  const now = Date.now();
  if (scanResultCache.size >= MAX_CACHE_ENTRIES) {
    for (const [key, entry] of scanResultCache.entries()) {
      if (now > entry.expiresAt) scanResultCache.delete(key);
    }
    if (scanResultCache.size >= MAX_CACHE_ENTRIES) {
      const oldestKey = scanResultCache.keys().next().value;
      if (oldestKey) scanResultCache.delete(oldestKey);
    }
  }
  scanResultCache.set(normalizedDomain, {
    expiresAt: now + CACHE_TTL_MS,
    scan,
  });
}

export async function POST(request: Request) {
  const clientIp = getClientIp(request);
  const rateStatus = checkRateLimit(clientIp);

  if (!rateStatus.allowed) {
    return NextResponse.json(
      {
        error: `Too many scan requests from this connection. Please retry in ${rateStatus.retryAfterSec}s.`,
        code: "RATE_LIMITED",
        retryAfter: rateStatus.retryAfterSec,
      },
      {
        status: 429,
        headers: {
          "Cache-Control": "no-store, max-age=0",
          "Retry-After": String(rateStatus.retryAfterSec),
          "X-RateLimit-Limit": String(RATE_LIMIT_MAX_REQUESTS),
          "X-RateLimit-Remaining": "0",
        },
      }
    );
  }

  try {
    const body = await request.json().catch(() => ({}));
    const parseResult = scanRequestSchema.safeParse(body);

    if (!parseResult.success) {
      return NextResponse.json(
        {
          error: "Invalid request payload",
          details: parseResult.error.issues.map((i) => i.message),
        },
        {
          status: 400,
          headers: {
            "Cache-Control": "no-store, max-age=0",
            "X-RateLimit-Remaining": String(rateStatus.remaining),
          },
        }
      );
    }

    const { domain, userId, forceRefresh } = parseResult.data;
    const normalizedDomain = sanitizeDomainInput(domain);

    // 1. Instant hit from bounded short-TTL cache (unless user explicitly requested refresh)
    if (!forceRefresh) {
      const cached = getCachedScan(normalizedDomain);
      if (cached) {
        const cacheLog = {
          id: `log-cache-${Date.now()}`,
          timestamp: new Date().toISOString(),
          category: "CORE" as const,
          level: "success" as const,
          message: `Served verified reconnaissance snapshot for '${normalizedDomain}' from 5m edge cache.`,
        };
        return NextResponse.json(
          { ...cached, logs: [...cached.logs, cacheLog] },
          {
            status: 200,
            headers: {
              "Cache-Control": "no-store, max-age=0",
              "X-Cache": "HIT",
              "X-RateLimit-Limit": String(RATE_LIMIT_MAX_REQUESTS),
              "X-RateLimit-Remaining": String(rateStatus.remaining),
            },
          }
        );
      }
    }

    // 2. Coalesce concurrent requests for the same domain
    let cacheStatus = "MISS";
    let scanPromise = !forceRefresh ? inFlightScans.get(normalizedDomain) : undefined;
    if (scanPromise) {
      cacheStatus = "COALESCED";
    } else {
      scanPromise = (async () => {
        const scanResult = await executeShadowTraceRecon(domain);
        const { scan: savedScan } = await saveScanRecord(scanResult, userId);
        setCachedScan(normalizedDomain, savedScan);
        return savedScan;
      })();

      inFlightScans.set(normalizedDomain, scanPromise);
      const cleanup = () => {
        if (inFlightScans.get(normalizedDomain) === scanPromise) {
          inFlightScans.delete(normalizedDomain);
        }
      };
      // Attach both fulfillment and rejection handlers so cleanup never triggers unhandledRejection
      scanPromise.then(cleanup, cleanup);
    }

    const savedScan = await scanPromise;

    return NextResponse.json(savedScan, {
      status: 200,
      headers: {
        "Cache-Control": "no-store, max-age=0",
        "X-Cache": cacheStatus,
        "X-RateLimit-Limit": String(RATE_LIMIT_MAX_REQUESTS),
        "X-RateLimit-Remaining": String(rateStatus.remaining),
      },
    });
  } catch (err: unknown) {
    if (err instanceof DomainValidationError) {
      return NextResponse.json(
        {
          error: err.message,
          code: err.code,
        },
        {
          status: 400,
          headers: {
            "Cache-Control": "no-store, max-age=0",
            "X-RateLimit-Remaining": String(rateStatus.remaining),
          },
        }
      );
    }

    console.error("SHADOR /api/scan error:", err);
    return NextResponse.json(
      {
        error: "Reconnaissance execution failed. Please verify the target domain and try again.",
        code: "SCAN_EXECUTION_FAILED",
      },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-store, max-age=0",
          "X-RateLimit-Remaining": String(rateStatus.remaining),
        },
      }
    );
  }
}
