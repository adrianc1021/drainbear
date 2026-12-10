/** 後台共用格式化工具（香港繁體中文）。 */

export function formatNumber(value: number | undefined | null): string {
  if (value == null || Number.isNaN(value)) return "0";
  return new Intl.NumberFormat("zh-HK").format(value);
}

export function formatDateHK(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("zh-HK", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

export function formatShortDateHK(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("zh-HK", {
    month: "long",
    day: "numeric",
  }).format(date);
}

export function formatDateTimeHK(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("zh-HK", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

export function timeAgoHK(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  const diffMs = Date.now() - date.getTime();
  if (Number.isNaN(diffMs)) return "—";
  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 1) return "啱啱";
  if (minutes < 60) return `${minutes} 分鐘前`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} 小時前`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "昨日";
  if (days < 7) return `${days} 日前`;
  return formatShortDateHK(date);
}

export function formatSeconds(seconds: number): string {
  if (!seconds || seconds < 1) return "0 秒";
  const minutes = Math.floor(seconds / 60);
  const rest = Math.round(seconds % 60);
  if (minutes < 1) return `${rest} 秒`;
  return rest ? `${minutes} 分 ${rest} 秒` : `${minutes} 分鐘`;
}

const PATH_LABELS: Record<string, string> = {
  "/": "首頁",
  "/services": "專業服務",
  "/cases": "工程案例",
  "/areas": "服務地區",
  "/blog": "通渠文章",
  "/guide": "通渠指南",
  "/faq": "常見問題",
  "/about": "關於我們",
  "/service-process": "施工流程",
  "/drain-diagnosis": "智能診斷",
  "/answers": "通渠知識庫",
  "/thanks": "感謝頁",
  "/consumer-alerts": "消費者警示",
  "/customers": "客戶旅程",
};

const AREA_LABELS: Record<string, string> = {
  "kwun-tong": "觀塘",
  "sha-tin": "沙田",
};

/** "/areas/kwun-tong" → 「觀塘」；未認識的路徑照原樣顯示 */
export function friendlyPath(path: string): string {
  if (PATH_LABELS[path]) return PATH_LABELS[path];
  const areaMatch = path.match(/^\/areas\/([a-z0-9-]+)/);
  if (areaMatch) return `地區：${AREA_LABELS[areaMatch[1]] ?? areaMatch[1]}`;
  const serviceMatch = path.match(/^\/services\/([a-z0-9-]+)/);
  if (serviceMatch) return `服務：${serviceMatch[1]}`;
  if (path.startsWith("/blog/")) return `文章：${path.slice(6)}`;
  if (path.startsWith("/cases/")) return `案例：${path.slice(7)}`;
  return path;
}

export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

export function whatsappHref(phone: string, message?: string): string {
  let digits = phone.replace(/\D/g, "");
  if (digits.length === 8) digits = `852${digits}`;
  const query = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${digits}${query}`;
}

export function todayInputValue(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60_000).toISOString().slice(0, 10);
}

export function percent(part: number, total: number): string {
  if (!total) return "0%";
  return `${Math.round((part / total) * 100)}%`;
}
