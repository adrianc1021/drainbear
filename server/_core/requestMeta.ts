import type { Request } from "express";

/**
 * 由代理標頭／socket 取得訪客 IP，用於防刷限流及匿名流量統計。
 * 只在伺服器端使用；不會寫入公開回應。
 */
export function requestIp(req: {
  ip?: string;
  headers: Record<string, unknown>;
}): string {
  const cloudflare = req.headers?.["cf-connecting-ip"];
  if (typeof cloudflare === "string" && cloudflare.trim())
    return cloudflare.trim().slice(0, 45);
  const forwarded = req.headers?.["x-forwarded-for"];
  const value =
    typeof forwarded === "string" ? forwarded.split(",")[0]?.trim() : undefined;
  return (value || req.ip || "unknown").slice(0, 45);
}

export function userAgentOf(req: Request): string {
  const value = req.get?.("user-agent");
  return typeof value === "string" ? value.slice(0, 500) : "";
}

export type DeviceType = "mobile" | "tablet" | "desktop";

export function detectDevice(userAgent: string): DeviceType {
  const ua = userAgent.toLowerCase();
  if (/ipad|tablet|playbook|silk/.test(ua)) return "tablet";
  if (/mobi|iphone|ipod|android.*mobile|windows phone/.test(ua))
    return "mobile";
  return "desktop";
}

/** 明顯的機械人／預先渲染瀏覽，不計入流量 */
export function isLikelyBot(userAgent: string): boolean {
  return /bot|crawl|spider|headless|prerender|preview|curl|wget|python-requests|uptime|monitor|pingdom|lighthouse|scrapy|facebookexternalhit|slackbot|telegrambot|whatsapp\/|line\/|kakaotalk|skypeuripreview/i.test(
    userAgent
  );
}
