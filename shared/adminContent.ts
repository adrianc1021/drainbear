/**
 * 後台與網站共用的內容選項（案例類型、查詢狀態、地區）。
 * 單一來源：後台表單、Sanity schema 對應值及顯示標籤都以此為準。
 */

export const CASE_SERVICE_TYPES = [
  { value: "residential", label: "住宅通渠" },
  { value: "commercial", label: "商業通渠" },
  { value: "hydrojet", label: "高壓水槍洗渠" },
  { value: "cctv", label: "CCTV 照喉" },
  { value: "grease-trap", label: "隔油池清理" },
  { value: "manhole", label: "沙井／村屋渠務" },
  { value: "building-main", label: "大廈主渠工程" },
  { value: "other", label: "其他渠務工程" },
] as const;

export type CaseServiceType = (typeof CASE_SERVICE_TYPES)[number]["value"];

export const CASE_SERVICE_VALUES = CASE_SERVICE_TYPES.map(
  option => option.value
) as [CaseServiceType, ...CaseServiceType[]];

export const CASE_SERVICE_LABELS: Record<string, string> = Object.fromEntries(
  CASE_SERVICE_TYPES.map(option => [option.value, option.label])
);

export const INQUIRY_STATUSES = [
  { value: "new", label: "新查詢" },
  { value: "contacted", label: "已聯絡" },
  { value: "completed", label: "已完成" },
  { value: "cancelled", label: "已取消" },
] as const;

export type InquiryStatus = (typeof INQUIRY_STATUSES)[number]["value"];

export const INQUIRY_STATUS_LABELS: Record<string, string> = Object.fromEntries(
  INQUIRY_STATUSES.map(option => [option.value, option.label])
);

export const INQUIRY_SERVICE_LABELS: Record<string, string> = {
  residential: "住宅通渠",
  commercial: "商業通渠",
  hydrojet: "高壓水槍",
  cctv: "CCTV 照喉",
  other: "其他",
};

export const HK_DISTRICTS = [
  "中西區",
  "灣仔",
  "東區",
  "南區",
  "油尖旺",
  "深水埗",
  "九龍城",
  "黃大仙",
  "觀塘",
  "葵青",
  "荃灣",
  "屯門",
  "元朗",
  "北區",
  "大埔",
  "沙田",
  "西貢",
  "離島",
] as const;

/** GA4 渠道名稱 → 老闆睇得明嘅中文 */
export const CHANNEL_LABELS: Record<string, string> = {
  "Organic Search": "Google 搜尋",
  "Paid Search": "付費廣告",
  Direct: "直接輸入網址",
  "Organic Social": "社交媒體",
  "Organic Video": "短片平台",
  Referral: "其他網站連結",
  "Paid Social": "社交媒體廣告",
  Email: "電郵",
  Display: "多媒體廣告",
  Unassigned: "其他",
};

export const DEVICE_LABELS: Record<string, string> = {
  mobile: "手機",
  tablet: "平板",
  desktop: "電腦",
};
