import { desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertInquiry,
  inquiries,
  InsertUser,
  users,
  type Inquiry,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db
    .select()
    .from(users)
    .where(eq(users.openId, openId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/** 建立一筆客戶查詢，回傳插入的 ID */
export async function createInquiry(inquiry: InsertInquiry) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  const result = await db.insert(inquiries).values(inquiry);
  return { id: result[0].insertId };
}

/** 示範查詢（ADMIN_PREVIEW_DEMO=1，只用於預覽版面，全部虛構） */
function demoInquiries(): Inquiry[] {
  const minutesAgo = (minutes: number) =>
    new Date(Date.now() - minutes * 60_000);
  return [
    {
      id: 9001,
      name: "陳太",
      phone: "6123 4567",
      serviceType: "residential",
      district: "觀塘",
      message: "廚房去水位塞咗兩日，倒灌出廳，想師傅今日下晝上嚟睇。",
      landingPage: "/services",
      gclid: null,
      clickIdType: null,
      sourceIp: null,
      userAgent: null,
      status: "new",
      createdAt: minutesAgo(26),
    },
    {
      id: 9002,
      name: "黃先生",
      phone: "9876 5432",
      serviceType: "commercial",
      district: "旺角",
      message: "餐廳隔油池滿咗，想安排通宵清理，麻煩報價。",
      landingPage: "/services/grease-trap",
      gclid: null,
      clickIdType: null,
      sourceIp: null,
      userAgent: null,
      status: "new",
      createdAt: minutesAgo(190),
    },
    {
      id: 9003,
      name: "李小姐",
      phone: "5234 8890",
      serviceType: "hydrojet",
      district: "沙田",
      message: "村屋沙井有倒灌，夜晚八點後先有人喺屋企。",
      landingPage: "/areas/sha-tin",
      gclid: null,
      clickIdType: null,
      sourceIp: null,
      userAgent: null,
      status: "contacted",
      createdAt: minutesAgo(26 * 60),
    },
    {
      id: 9004,
      name: "王先生",
      phone: "6789 1122",
      serviceType: "cctv",
      district: "鰂魚涌",
      message: "想預約 CCTV 照喉，檢查大廈主渠。",
      landingPage: "/services/cctv",
      gclid: null,
      clickIdType: null,
      sourceIp: null,
      userAgent: null,
      status: "completed",
      createdAt: minutesAgo(3 * 24 * 60),
    },
  ];
}

/** 列出所有客戶查詢（最新在前） */
export async function listInquiries() {
  if (process.env.ADMIN_PREVIEW_DEMO === "1") return demoInquiries();
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot list inquiries: database not available");
    return [];
  }
  return db.select().from(inquiries).orderBy(desc(inquiries.createdAt));
}

/** 更新查詢處理狀態 */
export async function updateInquiryStatus(
  id: number,
  status: "new" | "contacted" | "completed" | "cancelled"
) {
  if (process.env.ADMIN_PREVIEW_DEMO === "1") {
    // 預覽模式：示範查詢唔寫 DB，直接當成功。
    return { success: true } as const;
  }
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  await db.update(inquiries).set({ status }).where(eq(inquiries.id, id));
  return { success: true } as const;
}
