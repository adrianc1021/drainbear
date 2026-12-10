/**
 * GA4 Data API 讀取（伺服器端，Service Account 認證）
 *
 * 網站的 GA4 資料串流一直有收數據；後台用 Google Analytics Data API
 * 讀返最近 N 日嘅訪客、瀏覽、來源同裝置分佈。
 * 只需要一次過設定三個環境變數（見 docs/ADMIN-SETUP.md）：
 *   GA4_PROPERTY_ID、GOOGLE_SERVICE_ACCOUNT_EMAIL、
 *   GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY
 *
 * 認證流程唔使用 Google SDK：用 jose 以 RS256 簽 service account JWT，
 * 換取 OAuth2 access token（快取 55 分鐘），再呼叫 batchRunReports。
 */
import { importPKCS8, SignJWT } from "jose";
import { formatGa4Date, hkDateOf, lastNDates } from "./dates";
import { buildGa4Demo } from "./demo";
import type { DailyPoint } from "./builtin";

export interface Ga4TrafficPayload {
  configured: boolean;
  demo: boolean;
  days: number;
  generatedAt: string;
  error?: string;
  today: { visitors: number; views: number };
  totals: {
    visitors: number;
    views: number;
    sessions: number;
    avgSessionSeconds: number;
    engagementRate: number;
  };
  daily: DailyPoint[];
  topPages: { path: string; views: number }[];
  channels: { channel: string; sessions: number }[];
  devices: { device: string; users: number }[];
}

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const SCOPE = "https://www.googleapis.com/auth/analytics.readonly";
const CACHE_TTL_MS = 5 * 60 * 1000;

let cachedToken: { value: string; expiresAt: number } | null = null;
const reportCache = new Map<
  string,
  { payload: Ga4TrafficPayload; expiresAt: number }
>();

function propertyId(): string {
  return (process.env.GA4_PROPERTY_ID ?? "")
    .trim()
    .replace(/^properties\//, "");
}

export function isGa4Configured(): boolean {
  return Boolean(
    propertyId() &&
      process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim() &&
      process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.trim()
  );
}

async function getAccessToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now()) {
    return cachedToken.value;
  }
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim() ?? "";
  const rawKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY ?? "";
  const privateKey = rawKey.includes("\\n")
    ? rawKey.replace(/\\n/g, "\n")
    : rawKey;
  const key = await importPKCS8(privateKey, "RS256");

  const assertion = await new SignJWT({ scope: SCOPE })
    .setProtectedHeader({ alg: "RS256", typ: "JWT" })
    .setIssuer(email)
    .setAudience(TOKEN_URL)
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(key);

  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) {
    throw new Error(`Google 認證失敗（HTTP ${response.status}）`);
  }
  const data = (await response.json()) as {
    access_token?: string;
    expires_in?: number;
  };
  if (!data.access_token) {
    throw new Error("Google 認證回應缺少 access_token");
  }
  cachedToken = {
    value: data.access_token,
    expiresAt:
      Date.now() + Math.max(60, (data.expires_in ?? 3600) - 300) * 1000,
  };
  return data.access_token;
}

type MetricValue = { value?: string };
type ReportRow = {
  dimensionValues?: { value?: string }[];
  metricValues?: MetricValue[];
};
type BatchReport = {
  rows?: ReportRow[];
  metricHeaders?: { name?: string }[];
};

function metricValue(row: ReportRow | undefined, index: number): number {
  return Number(row?.metricValues?.[index]?.value ?? 0) || 0;
}

function dimensionValue(row: ReportRow): string {
  return row.dimensionValues?.[0]?.value ?? "";
}

export async function getGa4Traffic(days: number): Promise<Ga4TrafficPayload> {
  if (process.env.ADMIN_PREVIEW_DEMO === "1") {
    return buildGa4Demo(days);
  }

  const dates = lastNDates(days);
  const empty: Ga4TrafficPayload = {
    configured: isGa4Configured(),
    demo: false,
    days,
    generatedAt: new Date().toISOString(),
    today: { visitors: 0, views: 0 },
    totals: {
      visitors: 0,
      views: 0,
      sessions: 0,
      avgSessionSeconds: 0,
      engagementRate: 0,
    },
    daily: dates.map(date => ({ date, visitors: 0, views: 0 })),
    topPages: [],
    channels: [],
    devices: [],
  };

  if (!isGa4Configured()) {
    return empty;
  }

  const cacheKey = `${propertyId()}:${days}:${hkDateOf()}`;
  const cached = reportCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.payload;
  }

  try {
    const token = await getAccessToken();
    const startDate = dates[0]?.replace(/-/g, "") ?? "7daysAgo";
    const endDate = "today";
    const dateRanges = [{ startDate, endDate }];

    const response = await fetch(
      `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId()}:batchRunReports`,
      {
        method: "POST",
        headers: {
          authorization: `Bearer ${token}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          requests: [
            {
              dateRanges,
              metrics: [
                { name: "activeUsers" },
                { name: "screenPageViews" },
                { name: "sessions" },
                { name: "averageSessionDuration" },
                { name: "engagementRate" },
              ],
            },
            {
              dateRanges,
              dimensions: [{ name: "date" }],
              metrics: [{ name: "activeUsers" }, { name: "screenPageViews" }],
              orderBys: [{ dimension: { dimensionName: "date" } }],
            },
            {
              dateRanges,
              dimensions: [{ name: "pagePath" }],
              metrics: [{ name: "screenPageViews" }],
              orderBys: [
                { metric: { metricName: "screenPageViews" }, desc: true },
              ],
              limit: 8,
            },
            {
              dateRanges,
              dimensions: [{ name: "sessionDefaultChannelGroup" }],
              metrics: [{ name: "sessions" }],
              orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
              limit: 6,
            },
            {
              dateRanges,
              dimensions: [{ name: "deviceCategory" }],
              metrics: [{ name: "activeUsers" }],
              orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }],
            },
          ],
        }),
        signal: AbortSignal.timeout(15_000),
      }
    );

    if (!response.ok) {
      throw new Error(`GA4 Data API 回應 HTTP ${response.status}`);
    }

    const data = (await response.json()) as { reports?: BatchReport[] };
    const [
      totalsReport,
      dailyReport,
      pagesReport,
      channelsReport,
      devicesReport,
    ] = data.reports ?? [];

    const totalsRow = totalsReport?.rows?.[0];
    const dailyMap = new Map(
      (dailyReport?.rows ?? []).map(
        row => [formatGa4Date(dimensionValue(row)), row] as const
      )
    );

    const payload: Ga4TrafficPayload = {
      configured: true,
      demo: false,
      days,
      generatedAt: new Date().toISOString(),
      today: {
        visitors: metricValue(dailyMap.get(hkDateOf()), 0),
        views: metricValue(dailyMap.get(hkDateOf()), 1),
      },
      totals: {
        visitors: metricValue(totalsRow, 0),
        views: metricValue(totalsRow, 1),
        sessions: metricValue(totalsRow, 2),
        avgSessionSeconds: Math.round(metricValue(totalsRow, 3)),
        engagementRate: metricValue(totalsRow, 4),
      },
      daily: dates.map(date => {
        const row = dailyMap.get(date);
        return {
          date,
          visitors: metricValue(row, 0),
          views: metricValue(row, 1),
        };
      }),
      topPages: (pagesReport?.rows ?? []).map(row => ({
        path: dimensionValue(row) || "/",
        views: metricValue(row, 0),
      })),
      channels: (channelsReport?.rows ?? []).map(row => ({
        channel: dimensionValue(row) || "其他",
        sessions: metricValue(row, 0),
      })),
      devices: (devicesReport?.rows ?? []).map(row => ({
        device: dimensionValue(row) || "desktop",
        users: metricValue(row, 0),
      })),
    };

    reportCache.set(cacheKey, {
      payload,
      expiresAt: Date.now() + CACHE_TTL_MS,
    });
    return payload;
  } catch (error) {
    console.warn(
      "[Analytics] GA4 query failed:",
      error instanceof Error ? error.message : "unknown error"
    );
    return {
      ...empty,
      configured: true,
      error:
        error instanceof Error
          ? error.message
          : "讀取 Google Analytics 時發生未知錯誤",
    };
  }
}
