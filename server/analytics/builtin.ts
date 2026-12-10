/**
 * 自建流量統計：直接由 MySQL pageViews 表聚合，
 * 唔依賴任何第三方服務，由開始記錄嗰日起計。
 */
import { gte, sql } from "drizzle-orm";
import { getDb } from "../db";
import { inquiries, pageViews } from "../../drizzle/schema";
import { hkDateOf, hkDayStartUtc, lastNDates } from "./dates";
import { buildBuiltinDemo } from "./demo";

export interface DailyPoint {
  date: string;
  visitors: number;
  views: number;
}

export interface BuiltinTrafficPayload {
  available: boolean;
  demo: boolean;
  days: number;
  generatedAt: string;
  startedAt: string | null;
  today: { visitors: number; views: number; inquiries: number };
  totals: { visitors: number; views: number; inquiries: number };
  daily: DailyPoint[];
  topPages: { path: string; views: number; visitors: number }[];
  referrers: { host: string | null; views: number }[];
  devices: { device: string; visitors: number }[];
}

function num(value: unknown): number {
  return typeof value === "number" ? value : Number(value ?? 0) || 0;
}

export async function getBuiltinTraffic(
  days: number
): Promise<BuiltinTrafficPayload> {
  if (process.env.ADMIN_PREVIEW_DEMO === "1") {
    return buildBuiltinDemo(days);
  }

  const dates = lastNDates(days);
  const since = hkDayStartUtc(dates[0]);
  const todayStart = hkDayStartUtc(hkDateOf());

  const db = await getDb();
  const empty: BuiltinTrafficPayload = {
    available: Boolean(db),
    demo: false,
    days,
    generatedAt: new Date().toISOString(),
    startedAt: null,
    today: { visitors: 0, views: 0, inquiries: 0 },
    totals: { visitors: 0, views: 0, inquiries: 0 },
    daily: dates.map(date => ({ date, visitors: 0, views: 0 })),
    topPages: [],
    referrers: [],
    devices: [],
  };
  if (!db) return empty;

  const dayExpr = sql<string>`DATE_FORMAT(CONVERT_TZ(${pageViews.viewedAt}, '+00:00', '+08:00'), '%Y-%m-%d')`;

  try {
    const [
      totalsRow,
      todayTraffic,
      todayInquiryRow,
      totalInquiryRow,
      firstDayRow,
      dailyRows,
      topPageRows,
      referrerRows,
      deviceRows,
    ] = await Promise.all([
      db
        .select({
          views: sql<unknown>`COUNT(*)`,
          visitors: sql<unknown>`COUNT(DISTINCT ${pageViews.visitorHash})`,
        })
        .from(pageViews)
        .where(gte(pageViews.viewedAt, since)),
      db
        .select({
          views: sql<unknown>`COUNT(*)`,
          visitors: sql<unknown>`COUNT(DISTINCT ${pageViews.visitorHash})`,
        })
        .from(pageViews)
        .where(gte(pageViews.viewedAt, todayStart)),
      db
        .select({ count: sql<unknown>`COUNT(*)` })
        .from(inquiries)
        .where(gte(inquiries.createdAt, todayStart)),
      db
        .select({ count: sql<unknown>`COUNT(*)` })
        .from(inquiries)
        .where(gte(inquiries.createdAt, since)),
      db
        .select({ first: sql<unknown>`MIN(${pageViews.viewedAt})` })
        .from(pageViews),
      db
        .select({
          day: dayExpr,
          views: sql<unknown>`COUNT(*)`,
          visitors: sql<unknown>`COUNT(DISTINCT ${pageViews.visitorHash})`,
        })
        .from(pageViews)
        .where(gte(pageViews.viewedAt, since))
        .groupBy(dayExpr)
        .orderBy(dayExpr),
      db
        .select({
          path: pageViews.path,
          views: sql<unknown>`COUNT(*)`,
          visitors: sql<unknown>`COUNT(DISTINCT ${pageViews.visitorHash})`,
        })
        .from(pageViews)
        .where(gte(pageViews.viewedAt, since))
        .groupBy(pageViews.path)
        .orderBy(sql`COUNT(*) DESC`)
        .limit(8),
      db
        .select({
          host: pageViews.referrerHost,
          views: sql<unknown>`COUNT(*)`,
        })
        .from(pageViews)
        .where(gte(pageViews.viewedAt, since))
        .groupBy(pageViews.referrerHost)
        .orderBy(sql`COUNT(*) DESC`)
        .limit(6),
      db
        .select({
          device: pageViews.device,
          visitors: sql<unknown>`COUNT(DISTINCT ${pageViews.visitorHash})`,
        })
        .from(pageViews)
        .where(gte(pageViews.viewedAt, since))
        .groupBy(pageViews.device)
        .orderBy(sql`COUNT(DISTINCT ${pageViews.visitorHash}) DESC`),
    ]);

    const totals = totalsRow[0] ?? {};
    const today = todayTraffic[0] ?? {};
    const byDay = new Map(
      dailyRows.map(row => [String(row.day), row] as const)
    );

    return {
      available: true,
      demo: false,
      days,
      generatedAt: new Date().toISOString(),
      startedAt: firstDayRow[0]?.first
        ? hkDateOf(new Date(firstDayRow[0].first as string))
        : null,
      today: {
        visitors: num(today.visitors),
        views: num(today.views),
        inquiries: num(todayInquiryRow[0]?.count),
      },
      totals: {
        visitors: num(totals.visitors),
        views: num(totals.views),
        inquiries: num(totalInquiryRow[0]?.count),
      },
      daily: dates.map(date => {
        const row = byDay.get(date);
        return {
          date,
          visitors: num(row?.visitors),
          views: num(row?.views),
        };
      }),
      topPages: topPageRows.map(row => ({
        path: row.path,
        views: num(row.views),
        visitors: num(row.visitors),
      })),
      referrers: referrerRows.map(row => ({
        host: row.host ?? null,
        views: num(row.views),
      })),
      devices: deviceRows.map(row => ({
        device: row.device,
        visitors: num(row.visitors),
      })),
    };
  } catch (error) {
    console.warn(
      "[Analytics] Builtin traffic query failed:",
      error instanceof Error ? error.message : "unknown error"
    );
    return empty;
  }
}
