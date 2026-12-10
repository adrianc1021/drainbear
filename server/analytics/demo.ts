/**
 * 示範數據（ADMIN_PREVIEW_DEMO=1）
 * 未連接 GA4 / 未開始記錄流量之前，俾老闆預覽後台版面。
 * 用日期做種子，確保同一日內數據穩定、唔會每次刷新都跳。
 */
import { lastNDates } from "./dates";
import type { BuiltinTrafficPayload, DailyPoint } from "./builtin";
import type { Ga4TrafficPayload } from "./ga4";

function hashSeed(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed: number): () => number {
  let state = seed;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildDaily(days: number, seedBase: string): DailyPoint[] {
  return lastNDates(days).map(date => {
    const rand = mulberry32(hashSeed(`${seedBase}-${date}`));
    const weekday = new Date(`${date}T12:00:00+08:00`).getDay();
    const weekendBoost = weekday === 0 || weekday === 6 ? 1.35 : 1;
    const views = Math.round((210 + rand() * 190) * weekendBoost);
    const visitors = Math.max(40, Math.round(views / (1.65 + rand() * 0.4)));
    return { date, views, visitors };
  });
}

const DEMO_PAGES = [
  { path: "/", share: 0.31 },
  { path: "/services", share: 0.14 },
  { path: "/areas/kwun-tong", share: 0.1 },
  { path: "/cases", share: 0.09 },
  { path: "/drain-diagnosis", share: 0.08 },
  { path: "/blog/洗手盆去水慢", share: 0.06 },
  { path: "/areas/sha-tin", share: 0.05 },
  { path: "/faq", share: 0.045 },
];

export function buildBuiltinDemo(days: number): BuiltinTrafficPayload {
  const daily = buildDaily(days, `builtin-${days}`);
  const totalViews = daily.reduce((sum, point) => sum + point.views, 0);
  const totalVisitors = daily.reduce((sum, point) => sum + point.visitors, 0);
  const rand = mulberry32(hashSeed(`inquiries-${days}`));
  const todayPoint = daily[daily.length - 1];

  return {
    available: true,
    demo: true,
    days,
    generatedAt: new Date().toISOString(),
    startedAt: daily[0]?.date ?? null,
    today: {
      visitors: todayPoint?.visitors ?? 0,
      views: todayPoint?.views ?? 0,
      inquiries: 2 + Math.floor(rand() * 5),
    },
    totals: {
      visitors: totalVisitors,
      views: totalViews,
      inquiries: Math.round(totalViews * 0.028),
    },
    daily,
    topPages: DEMO_PAGES.map(page => ({
      path: page.path,
      views: Math.round(totalViews * page.share),
      visitors: Math.round(totalVisitors * page.share * 0.92),
    })),
    referrers: [
      { host: "google.com", views: Math.round(totalViews * 0.46) },
      { host: null, views: Math.round(totalViews * 0.24) },
      { host: "instagram.com", views: Math.round(totalViews * 0.11) },
      { host: "facebook.com", views: Math.round(totalViews * 0.07) },
      { host: "search.yahoo.com", views: Math.round(totalViews * 0.03) },
    ],
    devices: [
      { device: "mobile", visitors: Math.round(totalVisitors * 0.74) },
      { device: "desktop", visitors: Math.round(totalVisitors * 0.21) },
      { device: "tablet", visitors: Math.round(totalVisitors * 0.05) },
    ],
  };
}

export function buildGa4Demo(days: number): Ga4TrafficPayload {
  const daily = buildDaily(days, `ga4-${days}`);
  const totalViews = daily.reduce((sum, point) => sum + point.views, 0);
  const totalVisitors = daily.reduce((sum, point) => sum + point.visitors, 0);
  const todayPoint = daily[daily.length - 1];

  return {
    configured: true,
    demo: true,
    days,
    generatedAt: new Date().toISOString(),
    today: {
      visitors: todayPoint?.visitors ?? 0,
      views: todayPoint?.views ?? 0,
    },
    totals: {
      visitors: totalVisitors,
      views: totalViews,
      sessions: Math.round(totalVisitors * 1.22),
      avgSessionSeconds: 96,
      engagementRate: 0.58,
    },
    daily,
    topPages: DEMO_PAGES.map(page => ({
      path: page.path,
      views: Math.round(totalViews * page.share),
    })),
    channels: [
      { channel: "Google 搜尋", sessions: Math.round(totalVisitors * 0.44) },
      { channel: "直接輸入網址", sessions: Math.round(totalVisitors * 0.25) },
      { channel: "社交媒體", sessions: Math.round(totalVisitors * 0.13) },
      { channel: "付費廣告", sessions: Math.round(totalVisitors * 0.09) },
      { channel: "其他網站連結", sessions: Math.round(totalVisitors * 0.05) },
    ],
    devices: [
      { device: "mobile", users: Math.round(totalVisitors * 0.76) },
      { device: "desktop", users: Math.round(totalVisitors * 0.19) },
      { device: "tablet", users: Math.round(totalVisitors * 0.05) },
    ],
  };
}
