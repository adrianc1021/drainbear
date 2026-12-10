/**
 * 自建頁面瀏覽記錄（POST /api/track/view）
 *
 * 每次瀏覽寫一列 pageViews；訪客以「salt + IP + UA + 香港日期」雜湊識別，
 * 每日輪換、不可逆推真實 IP（符合網站現有私隱取向）。
 * 任何錯誤都靜默處理（回應 204），絕不影響網站本身。
 */
import { createHash } from "node:crypto";
import type { Express, Request, Response } from "express";
import { getDb } from "../db";
import { ensureAnalyticsSchema } from "../analytics/schema";
import { pageViews } from "../../drizzle/schema";
import {
  detectDevice,
  isLikelyBot,
  requestIp,
  userAgentOf,
} from "./requestMeta";

const WINDOW_MS = 60_000;
const MAX_EVENTS_PER_WINDOW = 40;
const recentHits = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const entry = recentHits.get(ip);
  if (!entry || Date.now() >= entry.resetAt) {
    recentHits.set(ip, { count: 1, resetAt: Date.now() + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_EVENTS_PER_WINDOW;
}

const HK_OFFSET_MS = 8 * 60 * 60 * 1000;

function hkDateStamp(): string {
  return new Date(Date.now() + HK_OFFSET_MS).toISOString().slice(0, 10);
}

function sanitizePath(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const raw = value.split("?")[0]?.split("#")[0]?.trim() ?? "";
  if (!raw.startsWith("/") || raw.length > 300) return null;
  if (raw === "/admin" || raw.startsWith("/admin/")) return null;
  if (raw.startsWith("/api/") || raw.startsWith("/manus-storage/")) return null;
  return raw;
}

function sanitizeReferrer(value: unknown, ownHost?: string): string | null {
  if (typeof value !== "string" || !value) return null;
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    if (!host) return null;
    if (ownHost && host === ownHost.toLowerCase().replace(/^www\./, "")) {
      return null;
    }
    if (
      host === "localhost" ||
      host.endsWith(".onrender.com") ||
      host.endsWith(".vercel.app")
    ) {
      return null;
    }
    return host.slice(0, 200);
  } catch {
    return null;
  }
}

function visitorHash(ip: string, userAgent: string): string {
  const salt =
    process.env.ANALYTICS_HASH_SALT?.trim() ||
    process.env.JWT_SECRET?.trim() ||
    "drainbear-analytics";
  return createHash("sha256")
    .update(`${salt}|${ip}|${userAgent}|${hkDateStamp()}`)
    .digest("hex")
    .slice(0, 64);
}

async function record(payload: {
  path: string;
  referrerHost: string | null;
  device: "mobile" | "tablet" | "desktop";
  visitorHash: string;
}): Promise<void> {
  try {
    await ensureAnalyticsSchema();
    const db = await getDb();
    if (!db) return;
    await db.insert(pageViews).values({
      path: payload.path,
      referrerHost: payload.referrerHost,
      device: payload.device,
      visitorHash: payload.visitorHash,
    });
  } catch (error) {
    // 流量統計失效不可影響網站；只記錄一次整體警告。
    console.warn(
      "[Analytics] Failed to record page view:",
      error instanceof Error ? error.message : "unknown error"
    );
  }
}

export function registerPageviewRoutes(app: Express): void {
  app.post("/api/track/view", (req: Request, res: Response): void => {
    res.status(204).set("Cache-Control", "no-store").end();

    try {
      const userAgent = userAgentOf(req);
      if (!userAgent || isLikelyBot(userAgent)) return;
      const ip = requestIp(req);
      if (isRateLimited(ip)) return;

      const path = sanitizePath((req.body as { path?: unknown })?.path);
      if (!path) return;

      const ownHost = req.get("host")?.split(":")[0];
      const referrerHost = sanitizeReferrer(
        (req.body as { referrer?: unknown })?.referrer,
        ownHost
      );

      void record({
        path,
        referrerHost,
        device: detectDevice(userAgent),
        visitorHash: visitorHash(ip, userAgent),
      });
    } catch {
      // 靜默：追蹤失敗不屬於訪客需要知道的事。
    }
  });
}
