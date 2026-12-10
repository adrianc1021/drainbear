/**
 * 自建流量統計的瀏覽上報（POST /api/track/view）。
 * 用 sendBeacon 避免影響不阻塞頁面載入；失敗時完全靜默。
 * 後台頁面、本機開發環境不會上報。
 */
export function recordSiteView(path: string): void {
  try {
    if (!path.startsWith("/") || path.startsWith("/admin")) return;
    const hostname = window.location.hostname;
    if (hostname === "localhost" || hostname === "127.0.0.1") return;

    const payload = JSON.stringify({
      path,
      referrer: document.referrer || undefined,
    });

    if (typeof navigator.sendBeacon === "function") {
      const blob = new Blob([payload], { type: "application/json" });
      if (navigator.sendBeacon("/api/track/view", blob)) return;
    }

    void fetch("/api/track/view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => {
      // 統計失敗不影響訪客。
    });
  } catch {
    // 靜默。
  }
}
