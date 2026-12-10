/**
 * 後台環境檢查（部署／設定完之後一撳驗證）
 *
 * 用法（喺專案根目錄，.env 或者環境變數有值）：
 *   node scripts/check-admin-env.mjs
 *
 * 檢查項目：
 *   1. ADMIN_PASSWORD 有冇設定
 *   2. DATABASE_URL 連唔連到（pageViews 表由伺服器啟動時自動建立）
 *   3. SANITY_WRITE_TOKEN 有冇效、有冇寫入權限（用 dryRun，不會改任何資料）
 *   4. GA4 三個變數 + Service Account 認證 + 讀取報表
 *
 * 任何 ✗ 都會喺最尾列出補救步驟。
 */
import "dotenv/config";
import { createHash } from "node:crypto";
import mysql from "mysql2/promise";
import { importPKCS8, SignJWT } from "jose";

const results = [];
function record(ok, label, detail = "", fix = "") {
  results.push({ ok, label, detail, fix });
  const mark = ok ? "✓" : "✗";
  console.log(`${mark} ${label}${detail ? ` — ${detail}` : ""}`);
}

async function checkAdminPassword() {
  const value = process.env.ADMIN_PASSWORD?.trim();
  if (!value) {
    record(
      false,
      "ADMIN_PASSWORD",
      "未設定",
      "在伺服器環境變數加入 ADMIN_PASSWORD（建議 10 字元以上）。"
    );
    return;
  }
  record(
    true,
    "ADMIN_PASSWORD",
    `已設定（${value.length} 字元${value.length < 10 ? "，建議加長" : ""}）`
  );
}

async function checkDatabase() {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    record(
      false,
      "DATABASE_URL",
      "未設定",
      "加入 MySQL 連線字串；自建流量同客戶查詢需要。"
    );
    return;
  }
  let connection;
  try {
    connection = await mysql.createConnection(url);
    await connection.query("SELECT 1");
    const [rows] = await connection.query(
      `SELECT COUNT(*) AS c FROM information_schema.tables
       WHERE table_schema = DATABASE() AND table_name = 'pageViews'`
    );
    const exists = Number(rows?.[0]?.c ?? 0) > 0;
    record(
      true,
      "MySQL 連線",
      exists
        ? "正常，pageViews 表已存在"
        : "正常（pageViews 表未建立，伺服器啟動時會自動建立）"
    );
  } catch (error) {
    record(
      false,
      "MySQL 連線",
      error.message,
      "檢查 DATABASE_URL 帳號密碼及資料庫是否存在。"
    );
  } finally {
    await connection?.end().catch(() => {});
  }
}

async function checkSanity() {
  const token = process.env.SANITY_WRITE_TOKEN?.trim();
  if (!token) {
    record(
      false,
      "SANITY_WRITE_TOKEN",
      "未設定",
      "sanity.io/manage → 專案 oyph9zy1 → API → Tokens → Add API token（Editor）。"
    );
    return;
  }
  try {
    const response = await fetch(
      "https://oyph9zy1.api.sanity.io/v2025-02-19/data/mutation/production?dryRun=true",
      {
        method: "POST",
        headers: {
          authorization: `Bearer ${token}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          mutations: [
            {
              createOrReplace: {
                _id: "check-admin-env-probe",
                _type: "caseStudy",
                title: "probe",
              },
            },
          ],
        }),
        signal: AbortSignal.timeout(10_000),
      }
    );
    if (response.status === 401 || response.status === 403) {
      record(
        false,
        "SANITY_WRITE_TOKEN",
        "token 無效或權限不足（要 Editor）",
        "重新建立一個 Editor 權限嘅 API token。"
      );
      return;
    }
    if (!response.ok) {
      record(
        false,
        "SANITY_WRITE_TOKEN",
        `Sanity 回應 HTTP ${response.status}`,
        "檢查 token 所屬專案係咪 oyph9zy1。"
      );
      return;
    }
    record(
      true,
      "SANITY_WRITE_TOKEN",
      "有效，具寫入權限（dryRun 驗證，冇改任何資料）"
    );
  } catch (error) {
    record(
      false,
      "SANITY_WRITE_TOKEN",
      error.message,
      "檢查網絡或者 token 格式。"
    );
  }
}

async function checkGa4() {
  const propertyId = (process.env.GA4_PROPERTY_ID ?? "")
    .trim()
    .replace(/^properties\//, "");
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim();
  const rawKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.trim();
  if (!propertyId || !email || !rawKey) {
    record(
      false,
      "GA4（選填）",
      "未完整設定",
      "跟 docs/ADMIN-SETUP.md 第 4 節設定 3 個變數；未設定時「網站自己記錄」照用。"
    );
    return;
  }
  try {
    const key = await importPKCS8(
      rawKey.includes("\\n") ? rawKey.replace(/\\n/g, "\n") : rawKey,
      "RS256"
    );
    const assertion = await new SignJWT({
      scope: "https://www.googleapis.com/auth/analytics.readonly",
    })
      .setProtectedHeader({ alg: "RS256", typ: "JWT" })
      .setIssuer(email)
      .setAudience("https://oauth2.googleapis.com/token")
      .setIssuedAt()
      .setExpirationTime("1h")
      .sign(key);
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion,
      }),
      signal: AbortSignal.timeout(12_000),
    });
    if (!tokenResponse.ok) {
      record(
        false,
        "GA4 認證",
        `Google 回應 HTTP ${tokenResponse.status}`,
        "檢查 Service Account 電郵同私鑰係咪成對。"
      );
      return;
    }
    const { access_token } = await tokenResponse.json();
    const reportResponse = await fetch(
      `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`,
      {
        method: "POST",
        headers: {
          authorization: `Bearer ${access_token}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          dateRanges: [{ startDate: "7daysAgo", endDate: "today" }],
          metrics: [{ name: "activeUsers" }],
        }),
        signal: AbortSignal.timeout(15_000),
      }
    );
    if (!reportResponse.ok) {
      const body = await reportResponse.text();
      const hint =
        reportResponse.status === 403
          ? "Service Account 未加入 GA4 Property 權限（Admin → Property access management → Viewer）。"
          : "檢查 GA4_PROPERTY_ID 係咪正確（純數字）。";
      record(
        false,
        "GA4 讀取",
        `HTTP ${reportResponse.status} ${body.slice(0, 120)}`,
        hint
      );
      return;
    }
    const data = await reportResponse.json();
    const users = data?.rows?.[0]?.metricValues?.[0]?.value ?? "0";
    record(true, "GA4 讀取", `正常（最近 7 日訪客：${users}）`);
  } catch (error) {
    record(
      false,
      "GA4 認證",
      error.message,
      "檢查私鑰格式（保留 \\n 都得）同網絡。"
    );
  }
}

console.log("DrainBear 後台環境檢查\n");
await checkAdminPassword();
await checkDatabase();
await checkSanity();
await checkGa4();

const failed = results.filter(item => !item.ok);
console.log("");
if (failed.length === 0) {
  console.log("全部檢查通過 🎉 後台可以正式使用。");
} else {
  console.log(`有 ${failed.length} 項未搞掂：`);
  for (const item of failed) {
    console.log(`- ${item.label}：${item.fix || item.detail}`);
  }
  process.exitCode = 1;
}
