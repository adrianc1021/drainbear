import {
  index,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * 客戶查詢／預約請求表
 * 儲存網站訪客透過查詢表單提交的通渠服務請求，持久保存於資料庫
 */
export const inquiries = mysqlTable("inquiries", {
  id: int("id").autoincrement().primaryKey(),
  /** 客戶稱呼 */
  name: varchar("name", { length: 100 }).notNull(),
  /** 聯絡電話（香港格式） */
  phone: varchar("phone", { length: 30 }).notNull(),
  /** 服務類型 */
  serviceType: mysqlEnum("serviceType", [
    "residential",
    "commercial",
    "hydrojet",
    "cctv",
    "other",
  ]).notNull(),
  /** 所在地區 */
  district: varchar("district", { length: 50 }),
  /** 問題描述 */
  message: text("message"),
  /** 廣告歸因及防刷調查資料；不送往 GA4 */
  landingPage: varchar("landingPage", { length: 500 }),
  gclid: varchar("gclid", { length: 300 }),
  clickIdType: varchar("clickIdType", { length: 20 }),
  sourceIp: varchar("sourceIp", { length: 45 }),
  userAgent: varchar("userAgent", { length: 500 }),
  /** 處理狀態 */
  status: mysqlEnum("status", ["new", "contacted", "completed", "cancelled"])
    .default("new")
    .notNull(),
  /** 建立時間 */
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Inquiry = typeof inquiries.$inferSelect;
export type InsertInquiry = typeof inquiries.$inferInsert;

/**
 * 網站瀏覽記錄（後台「自建流量」用）
 * 每次頁面瀏覽一列；visitorHash 為每天輪換的匿名雜湊，不儲存 IP 原值。
 */
export const pageViews = mysqlTable(
  "pageViews",
  {
    id: int("id").autoincrement().primaryKey(),
    /** 瀏覽路徑（不含 query string），最多 300 字元 */
    path: varchar("path", { length: 300 }).notNull(),
    /** 來源網站的 hostname（例如 google.com）；直接輸入則為 null */
    referrerHost: varchar("referrerHost", { length: 200 }),
    /** 裝置類別 */
    device: mysqlEnum("device", ["mobile", "tablet", "desktop"])
      .default("desktop")
      .notNull(),
    /** 匿名訪客雜湊（salt + IP + UA + 日期），用嚟數每日獨立訪客 */
    visitorHash: varchar("visitorHash", { length: 64 }).notNull(),
    /** 瀏覽時間 */
    viewedAt: timestamp("viewedAt").defaultNow().notNull(),
  },
  table => [
    index("pageViews_viewedAt_idx").on(table.viewedAt),
    index("pageViews_path_idx").on(table.path),
  ]
);

export type PageView = typeof pageViews.$inferSelect;
export type InsertPageView = typeof pageViews.$inferInsert;
