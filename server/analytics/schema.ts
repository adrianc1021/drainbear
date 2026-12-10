/**
 * 自建流量統計：確保 `pageViews` 表存在。
 *
 * 伺服器啟動時自動建立（CREATE TABLE IF NOT EXISTS），
 * 老闆／維運唔需要手動入 MySQL 建表。
 * 如果資料庫帳戶冇 DDL 權限，只會記錄警告，網站照常運作。
 */
import { sql } from "drizzle-orm";
import { getDb } from "../db";

let ensurePromise: Promise<void> | null = null;

type AnyDb = Awaited<ReturnType<typeof getDb>>;

function firstRow(result: unknown): Record<string, unknown> {
  if (!result) return {};
  if (Array.isArray(result)) {
    const rows = Array.isArray(result[0]) ? result[0] : result;
    return (rows[0] as Record<string, unknown>) ?? {};
  }
  const rows = (result as { rows?: unknown[] }).rows;
  return (rows?.[0] as Record<string, unknown>) ?? {};
}

async function indexExists(
  db: NonNullable<AnyDb>,
  indexName: string
): Promise<boolean> {
  const result = await db.execute(sql`
    SELECT COUNT(*) AS c
    FROM information_schema.statistics
    WHERE table_schema = DATABASE()
      AND table_name = 'pageViews'
      AND index_name = ${indexName}
  `);
  const row = firstRow(result);
  const count = Number(row.c ?? row.C ?? 0);
  return count > 0;
}

async function createIndexIfMissing(
  db: NonNullable<AnyDb>,
  indexName: string,
  columnsSql: string
): Promise<void> {
  try {
    if (await indexExists(db, indexName)) return;
    await db.execute(
      sql.raw(`CREATE INDEX \`${indexName}\` ON \`pageViews\` (${columnsSql})`)
    );
  } catch (error) {
    console.warn(
      `[Analytics] Could not ensure index ${indexName}:`,
      error instanceof Error ? error.message : "unknown error"
    );
  }
}

async function run(): Promise<void> {
  if (process.env.ADMIN_PREVIEW_DEMO === "1") return;
  try {
    const db = await getDb();
    if (!db) {
      console.warn(
        "[Analytics] DATABASE_URL not configured; pageViews tracking disabled"
      );
      return;
    }
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS \`pageViews\` (
        \`id\` int AUTO_INCREMENT NOT NULL,
        \`path\` varchar(300) NOT NULL,
        \`referrerHost\` varchar(200),
        \`device\` enum('mobile','tablet','desktop') NOT NULL DEFAULT 'desktop',
        \`visitorHash\` varchar(64) NOT NULL,
        \`viewedAt\` timestamp NOT NULL DEFAULT (now()),
        CONSTRAINT \`pageViews_id\` PRIMARY KEY(\`id\`)
      )
    `);
    await createIndexIfMissing(db, "pageViews_viewedAt_idx", "`viewedAt`");
    await createIndexIfMissing(db, "pageViews_path_idx", "`path`");
    console.info("[Analytics] pageViews schema ready");
  } catch (error) {
    console.warn(
      "[Analytics] Could not ensure pageViews schema (site keeps working):",
      error instanceof Error ? error.message : "unknown error"
    );
  }
}

/** 可重複呼叫；只會真正執行一次。 */
export function ensureAnalyticsSchema(): Promise<void> {
  if (!ensurePromise) ensurePromise = run();
  return ensurePromise;
}
