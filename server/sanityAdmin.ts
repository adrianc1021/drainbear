/**
 * 後台工程案例管理：直接寫入 Sanity（同一個 CMS，網站 /cases 頁即時見到）。
 *
 * 需要環境變數 SANITY_WRITE_TOKEN（Editor 權限的 API token）。
 * 圖片先上載到 Sanity assets，再將 asset 參照寫入案例文件；
 * 儲存即「發布」，老闆唔需要理解 draft/publish 概念。
 */
import { createClient } from "@sanity/client";
import { TRPCError } from "@trpc/server";
import { Readable } from "node:stream";
import { z } from "zod";
import { CASE_SERVICE_VALUES } from "../shared/adminContent";

const PROJECT_ID = "oyph9zy1";
const DATASET = "production";
const API_VERSION = "2025-02-19";

function getClient() {
  const token = process.env.SANITY_WRITE_TOKEN?.trim();
  if (!token) {
    throw new TRPCError({
      code: "PRECONDITION_FAILED",
      message:
        "未設定 Sanity 寫入權限。請在伺服器環境變數加入 SANITY_WRITE_TOKEN（見 docs/ADMIN-SETUP.md）。",
    });
  }
  return createClient({
    projectId: PROJECT_ID,
    dataset: DATASET,
    apiVersion: API_VERSION,
    token,
    useCdn: false,
    perspective: "raw",
  });
}

/** 將 Sanity SDK 錯誤轉成人話（同時保留原始訊息喺伺服器 log）。 */
function rethrowSanityError(error: unknown): never {
  const status =
    (error as { statusCode?: number; status?: number })?.statusCode ??
    (error as { status?: number })?.status;
  console.warn(
    "[Sanity] Admin operation failed:",
    error instanceof Error ? error.message : "unknown error"
  );
  if (status === 401 || status === 403) {
    throw new TRPCError({
      code: "UNAUTHORIZED",
      message:
        "Sanity token 無效或者權限不足（需要 Editor 權限）。請更新伺服器環境變數 SANITY_WRITE_TOKEN。",
    });
  }
  if (status === 404) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "搵唔到 Sanity 專案或者文件，請檢查 token 係咪屬於正確專案。",
    });
  }
  throw new TRPCError({
    code: "INTERNAL_SERVER_ERROR",
    message:
      "連接 Sanity 出錯，請稍後再試；如果持續出現請檢查 SANITY_WRITE_TOKEN。",
  });
}

export const caseImageInput = z.object({
  assetId: z.string().trim().min(1).max(200),
  alt: z.string().trim().max(150).optional(),
  caption: z.string().trim().max(200).optional(),
});

export type CaseImageInput = z.infer<typeof caseImageInput>;

export const caseSaveInput = z.object({
  id: z.string().trim().max(200).optional(),
  title: z.string().trim().min(4, "案例標題最少要 4 個字").max(100),
  district: z.string().trim().min(1, "請填寫地區").max(50),
  serviceType: z.enum(CASE_SERVICE_VALUES),
  projectDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "工程日期格式不正確")
    .refine(value => value <= new Date().toISOString().slice(0, 10), {
      message: "工程日期唔可以係將來",
    }),
  summary: z
    .string()
    .trim()
    .min(30, "案例摘要最少要 30 個字")
    .max(240, "案例摘要最多 240 個字"),
  problem: z.string().trim().min(10, "請簡單描述現場問題").max(1000),
  workPerformed: z.string().trim().min(10, "請簡單描述施工內容").max(2000),
  result: z.string().trim().min(5, "請簡單描述完成結果").max(1000),
  arrivalMinutes: z.number().int().min(1).max(1440).nullable().optional(),
  durationMinutes: z.number().int().min(1).max(10080).nullable().optional(),
  equipmentUsed: z.array(z.string().trim().min(1).max(80)).max(10).optional(),
  coverImage: caseImageInput,
  beforeImages: z.array(caseImageInput).max(10).optional(),
  afterImages: z.array(caseImageInput).max(10).optional(),
  featured: z.boolean().optional(),
  homepageOrder: z.number().int().min(1).max(20).nullable().optional(),
  instagramUrl: z
    .union([
      z.string().trim().url("Instagram 連結格式不正確").max(300),
      z.literal(""),
    ])
    .optional(),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]*$/, "網址簡稱只可以用英文小寫、數字及連字號")
    .max(96)
    .optional(),
});

export type CaseSaveInput = z.infer<typeof caseSaveInput>;

export const imageUploadInput = z.object({
  dataUrl: z.string().min(32).max(14_000_000),
  filename: z.string().trim().max(200).optional(),
});

/** 由標題產生網址 slug：有英文字就用英文，否則用日期 + 隨機碼 */
export function buildSlug(title: string, projectDate: string): string {
  const ascii = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80)
    .replace(/^-|-$/g, "");
  if (ascii.length >= 3 && /[a-z]/.test(ascii)) return ascii;
  const tidyDate = projectDate.replace(/-/g, "");
  const random = Math.random().toString(36).slice(2, 6);
  return `case-${tidyDate}-${random}`;
}

async function ensureUniqueSlug(
  client: ReturnType<typeof getClient>,
  desired: string,
  excludeId: string | null
): Promise<string> {
  let candidate = desired;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const existing = await client.fetch<{ _id: string } | null>(
      `*[_type == "caseStudy" && slug.current == $slug && _id != $exclude][0]{_id}`,
      { slug: candidate, exclude: excludeId ?? "" }
    );
    if (!existing) return candidate;
    candidate = `${desired.slice(0, 88)}-${Math.random().toString(36).slice(2, 5)}`;
  }
  return `${desired.slice(0, 80)}-${Date.now().toString(36)}`;
}

function imageObject(
  image: CaseImageInput,
  fallbackAlt: string,
  key?: string
): Record<string, unknown> {
  return {
    _type: "image",
    ...(key ? { _key: key } : {}),
    asset: { _type: "reference", _ref: image.assetId },
    alt: image.alt?.trim() || fallbackAlt,
    ...(image.caption?.trim() ? { caption: image.caption.trim() } : {}),
  };
}

export interface AdminCaseListItem {
  id: string;
  title: string;
  slug: string;
  district: string;
  serviceType: string;
  projectDate: string;
  summary: string;
  featured: boolean;
  coverUrl: string | null;
  updatedAt: string | null;
}

const listQuery = `*[_type == "caseStudy" && !(_id in path("drafts.**"))]
  | order(coalesce(projectDate, "0000-00-00") desc, _updatedAt desc) {
    "id": _id,
    title,
    "slug": slug.current,
    district,
    serviceType,
    projectDate,
    summary,
    featured,
    "coverUrl": coverImage.asset->url,
    "updatedAt": _updatedAt
  }`;

// ---------------------------------------------------------------------------
// 示範數據（ADMIN_PREVIEW_DEMO=1）：未連接 Sanity 之前俾老闆預覽後台版面。
// 唔會寫入任何真實 CMS；正式模式永遠讀寫真身。
// ---------------------------------------------------------------------------

function demoCover(label: string): string {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='560' height='420'>
    <defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
      <stop offset='0' stop-color='#123a63'/><stop offset='1' stop-color='#0b132b'/>
    </linearGradient></defs>
    <rect width='560' height='420' fill='url(#g)'/>
    <g fill='none' stroke='rgba(255,255,255,0.12)' stroke-width='2'>
      <path d='M40 120c120-40 220 40 340 0s120-60 160-30'/>
      <path d='M20 200c140-50 240 50 360 10s130-70 180-40'/>
      <path d='M40 290c120-40 220 40 340 0s120-60 160-30'/>
    </g>
    <text x='280' y='356' font-family='PingFang HK, Noto Sans HK, sans-serif' font-size='22' fill='#dce8f5' text-anchor='middle'>${label}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const DEMO_CASES: AdminCaseListItem[] = [
  {
    id: "demo-1",
    title: "觀塘工廈食堂去水位嚴重淤塞",
    slug: "kwun-tong-canteen-basin-blockage",
    district: "觀塘",
    serviceType: "hydrojet",
    projectDate: "2026-11-28",
    summary:
      "食堂晚市前去水位倒灌，廚房積水。用高壓水槍由天台疏通主管，兩小時內恢復營業，並用 CCTV 覆檢確認暢順。",
    featured: true,
    coverUrl: demoCover("觀塘食堂 · 施工後"),
    updatedAt: "2026-11-29T09:12:00Z",
  },
  {
    id: "demo-2",
    title: "沙田村屋沙井滿溢緊急疏通",
    slug: "sha-tin-manhole-overflow",
    district: "沙田",
    serviceType: "manhole",
    projectDate: "2026-11-16",
    summary:
      "村屋沙井滿溢倒灌入屋。師傅深夜到場，用大型吸車抽走污泥，再疏通接駁渠，凌晨前完成清理。",
    featured: false,
    coverUrl: demoCover("沙田村屋 · 沙井清理"),
    updatedAt: "2026-11-17T02:40:00Z",
  },
  {
    id: "demo-3",
    title: "旺角火鍋店隔油池大清潔",
    slug: "mong-kok-grease-trap-cleaning",
    district: "旺角",
    serviceType: "grease-trap",
    projectDate: "2026-11-02",
    summary:
      "火鍋店隔油池油脂積厚，去水變慢。安排通宵清理隔油池及周邊渠管，趕及翌日午市前完工。",
    featured: false,
    coverUrl: demoCover("旺角火鍋店 · 隔油池"),
    updatedAt: "2026-11-03T07:20:00Z",
  },
  {
    id: "demo-4",
    title: "港島住宅廚房渠反水 CCTV 覆檢",
    slug: "east-hk-kitchen-drain-cctv",
    district: "東區",
    serviceType: "cctv",
    projectDate: "2026-10-21",
    summary:
      "廚房渠反水，業主投訴多次。用 CCTV 照喉搵出破損位置，再安排定點維修，事後放水測試正常。",
    featured: false,
    coverUrl: demoCover("東區住宅 · CCTV 覆檢"),
    updatedAt: "2026-10-22T11:05:00Z",
  },
];

function isDemoMode(): boolean {
  return process.env.ADMIN_PREVIEW_DEMO === "1";
}

export async function listCases(): Promise<AdminCaseListItem[]> {
  if (isDemoMode()) return DEMO_CASES;
  const client = getClient();
  try {
    return await client.fetch<AdminCaseListItem[]>(listQuery);
  } catch (error) {
    rethrowSanityError(error);
  }
}

const detailQuery = `*[_id == $id][0]{
  "id": _id,
  title,
  "slug": slug.current,
  district,
  serviceType,
  projectDate,
  summary,
  problem,
  workPerformed,
  result,
  arrivalMinutes,
  durationMinutes,
  equipmentUsed,
  "coverImage": coverImage {
    alt,
    caption,
    "assetId": asset->_id,
    "url": asset->url
  },
  "beforeImages": beforeImages[] {
    _key,
    alt,
    caption,
    "assetId": asset->_id,
    "url": asset->url
  },
  "afterImages": afterImages[] {
    _key,
    alt,
    caption,
    "assetId": asset->_id,
    "url": asset->url
  },
  featured,
  homepageOrder,
  instagramUrl,
  "seo": seo { metaTitle, metaDescription }
}`;

export interface AdminCaseDetail extends Omit<AdminCaseListItem, "updatedAt"> {
  problem: string;
  workPerformed: string;
  result: string;
  arrivalMinutes: number | null;
  durationMinutes: number | null;
  equipmentUsed: string[] | null;
  coverImage: {
    assetId: string;
    url: string;
    alt?: string;
    caption?: string;
  } | null;
  beforeImages:
    | {
        _key: string;
        assetId: string;
        url: string;
        alt?: string;
        caption?: string;
      }[]
    | null;
  afterImages:
    | {
        _key: string;
        assetId: string;
        url: string;
        alt?: string;
        caption?: string;
      }[]
    | null;
  homepageOrder: number | null;
  instagramUrl: string | null;
  seo: { metaTitle?: string; metaDescription?: string } | null;
}

export async function getCase(id: string): Promise<AdminCaseDetail | null> {
  if (isDemoMode()) {
    const item = DEMO_CASES.find(entry => entry.id === id);
    if (!item) return null;
    return {
      ...item,
      problem:
        "廚房去水位倒灌，污水浸出廳，業主話試過通渠水都唔得，而且隔籬單位都有同樣情況。",
      workPerformed:
        "先拆開隔氣檢查，再用高壓水槍由天台疏通主管，最後用 CCTV 照喉確認管內無積垢、無破損。",
      result: "放水測試暢順，喉管回復正常，客人滿意。",
      arrivalMinutes: 35,
      durationMinutes: 120,
      equipmentUsed: ["高壓水槍", "CCTV 照喉機"],
      coverImage: item.coverUrl
        ? { assetId: "demo-asset", url: item.coverUrl }
        : null,
      beforeImages: [],
      afterImages: [],
      homepageOrder: item.featured ? 1 : null,
      instagramUrl: null,
      seo: null,
    };
  }
  const client = getClient();
  try {
    return await client.fetch<AdminCaseDetail | null>(detailQuery, { id });
  } catch (error) {
    rethrowSanityError(error);
  }
}

function shortAlt(title: string, label: string): string {
  return `${title} — ${label}`.slice(0, 150);
}

export interface SaveCaseResult {
  id: string;
  slug: string;
  created: boolean;
  path: string;
}

export async function saveCase(input: CaseSaveInput): Promise<SaveCaseResult> {
  if (isDemoMode()) {
    return {
      id: input.id ?? "demo-new",
      slug: "demo-preview",
      created: !input.id,
      path: "/cases/demo-preview",
    };
  }
  const client = getClient();
  const created = !input.id;
  const id = input.id || `caseStudy-${crypto.randomUUID()}`;

  const baseSlug =
    input.slug?.trim() || buildSlug(input.title, input.projectDate);
  const slug = await ensureUniqueSlug(client, baseSlug, created ? null : id);

  const metaTitle = `${input.title}｜通渠熊`.slice(0, 60);
  const metaDescription = (input.summary || input.result).slice(0, 160);

  const document = {
    _id: id,
    _type: "caseStudy",
    title: input.title,
    slug: { _type: "slug", current: slug },
    district: input.district,
    serviceType: input.serviceType,
    projectDate: input.projectDate,
    summary: input.summary,
    problem: input.problem,
    workPerformed: input.workPerformed,
    result: input.result,
    ...(input.arrivalMinutes != null
      ? { arrivalMinutes: input.arrivalMinutes }
      : {}),
    ...(input.durationMinutes != null
      ? { durationMinutes: input.durationMinutes }
      : {}),
    ...(input.equipmentUsed?.length
      ? { equipmentUsed: input.equipmentUsed }
      : {}),
    coverImage: imageObject(
      input.coverImage,
      shortAlt(input.title, "工程照片")
    ),
    ...(input.beforeImages?.length
      ? {
          beforeImages: input.beforeImages.map((image, index) =>
            imageObject(
              image,
              shortAlt(input.title, `施工前 ${index + 1}`),
              `before-${index}`
            )
          ),
        }
      : { beforeImages: [] }),
    ...(input.afterImages?.length
      ? {
          afterImages: input.afterImages.map((image, index) =>
            imageObject(
              image,
              shortAlt(input.title, `施工後 ${index + 1}`),
              `after-${index}`
            )
          ),
        }
      : { afterImages: [] }),
    featured: input.featured ?? false,
    ...(input.featured && input.homepageOrder != null
      ? { homepageOrder: input.homepageOrder }
      : {}),
    ...(input.instagramUrl?.trim()
      ? { instagramUrl: input.instagramUrl.trim() }
      : {}),
    seo: {
      _type: "seoFields",
      metaTitle,
      metaDescription,
    },
  };

  try {
    await client.transaction().createOrReplace(document).commit();
  } catch (error) {
    rethrowSanityError(error);
  }

  return {
    id,
    slug,
    created,
    path: `/cases/${slug}`,
  };
}

export async function deleteCase(id: string): Promise<void> {
  const client = getClient();
  try {
    const existing = await client.fetch<{ _id: string } | null>(
      `*[_id == $id][0]{_id}`,
      { id }
    );
    if (!existing) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "搵唔到呢個案例，可能已經刪除。",
      });
    }
    await client.delete(id);
    try {
      await client.delete(`drafts.${id}`);
    } catch {
      // 冇 draft 文件係正常情況。
    }
  } catch (error) {
    if (error instanceof TRPCError) throw error;
    rethrowSanityError(error);
  }
}

export interface UploadedImage {
  assetId: string;
  url: string;
}

const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function uploadImage(
  dataUrl: string,
  filename?: string
): Promise<UploadedImage> {
  const match =
    /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=\s]+)$/.exec(
      dataUrl
    );
  if (!match) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "圖片格式唔支援，請用 JPG、PNG 或 WebP。",
    });
  }
  const contentType = match[1];
  const buffer = Buffer.from(match[2], "base64");
  if (buffer.length === 0) {
    throw new TRPCError({ code: "BAD_REQUEST", message: "圖片檔案係空的。" });
  }
  if (buffer.length > 8 * 1024 * 1024) {
    throw new TRPCError({
      code: "PAYLOAD_TOO_LARGE",
      message: "圖片太大（上限 8MB），請揀另一張相。",
    });
  }

  const client = getClient();
  const extension = ALLOWED_IMAGE_TYPES[contentType] ?? "jpg";
  try {
    const asset = await client.assets.upload("image", Readable.from(buffer), {
      filename:
        filename?.replace(/[^\w.-]/g, "-").slice(0, 120) ||
        `photo.${extension}`,
      contentType,
    });
    return { assetId: asset._id, url: asset.url };
  } catch (error) {
    rethrowSanityError(error);
  }
}
