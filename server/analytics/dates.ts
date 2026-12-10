/** 香港時區（UTC+8，無夏令時間）日期工具，後台流量統計共用。 */

export const HK_OFFSET_MS = 8 * 60 * 60 * 1000;

export function hkDateOf(date: Date = new Date()): string {
  return new Date(date.getTime() + HK_OFFSET_MS).toISOString().slice(0, 10);
}

export function hkDayStartUtc(dateString: string): Date {
  return new Date(`${dateString}T00:00:00.000+08:00`);
}

/** 回傳最近 n 日（包括今日）的 YYYY-MM-DD，由舊到新。 */
export function lastNDates(n: number, now: Date = new Date()): string[] {
  const todayStart = hkDayStartUtc(hkDateOf(now));
  const dates: string[] = [];
  for (let i = n - 1; i >= 0; i -= 1) {
    dates.push(hkDateOf(new Date(todayStart.getTime() - i * 86_400_000)));
  }
  return dates;
}

/** GA4 日期 "20261128" → "2026-11-28" */
export function formatGa4Date(value: string): string {
  if (/^\d{8}$/.test(value)) {
    return `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}`;
  }
  return value;
}
