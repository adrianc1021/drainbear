import { existsSync } from "node:fs";
import { spawn } from "node:child_process";
import { chromium } from "playwright";
import { enableCmsRelay } from "./browser-cms-relay.ts";

const PORT = Number(process.env.ROUTE_CONSISTENCY_PORT || 4281);
const BASE_URL = `http://127.0.0.1:${PORT}`;
const routes = [
  ["/answers", "通渠問題解答", "通渠問題解答", null],
  [
    "/answers/toilet-unblocking-water-rises",
    "沖廁後水位升高",
    "沖廁後水位升高，應該再沖一次嗎？",
    null,
  ],
  ["/", "香港通渠公司｜HK$300 起・24 小時查詢", "香港通渠，先搵通渠熊。", null],
  [
    "/services",
    "香港通渠服務｜按淤塞位置揀處理方法",
    "通渠服務，按問題選擇",
    "通渠服務",
  ],
  [
    "/services/bathroom-drain-unblocking",
    "浴室及洗手盆通渠｜浴缸去水慢",
    "浴室通渠",
    "通渠服務",
  ],
  [
    "/services/kitchen-sink-unblocking",
    "廚房通渠｜鋅盤塞",
    "廚房鋅盤通渠",
    "通渠服務",
  ],
  ["/services/toilet-unblocking", "坐廁通渠", "坐廁及馬桶通渠", "通渠服務"],
  [
    "/drain-diagnosis",
    "渠務問題快速判斷",
    "先看症狀，再決定下一步",
    "通渠服務",
  ],
  ["/guide", "通渠價錢 HK$300 起", "通渠收費 HK$300 起", "查詢指南"],
  ["/areas", "服務地區覆蓋", "港九新界及離島通渠服務", "服務地區"],
  ["/areas/kwun-tong", "觀塘通渠", "觀塘通渠", "服務地區"],
  ["/areas/tai-po", "大埔通渠", "大埔通渠服務", "服務地區"],
  ["/cases", "通渠工程案例", "通渠工程案例", "施工案例"],
  ["/faq", "常見問題", "通渠常見問題與直接答案", "查詢指南"],
  ["/about", "關於通渠熊", "通渠熊，做事有交代。", "關於通渠熊"],
  [
    "/customers/residential",
    "住宅住戶通渠",
    "家居塞渠，先睇受影響位置。",
    "通渠服務",
  ],
  ["/customers/restaurants", "食肆及商舖通渠", "食肆去水唔順", "通渠服務"],
  [
    "/customers/property-management",
    "業主及物業管理通渠",
    "主渠、沙井出問題",
    "通渠服務",
  ],
];
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
async function waitForServer() {
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    try {
      if ((await fetch(`${BASE_URL}/`)).ok) return;
    } catch {}
    await sleep(250);
  }
  throw new Error(`Server did not start at ${BASE_URL}`);
}
const server = spawn(process.execPath, ["dist/index.js"], {
  env: { ...process.env, NODE_ENV: "production", PORT: String(PORT) },
  stdio: ["ignore", "pipe", "pipe"],
});
server.stdout.on("data", data => process.stdout.write(`[server] ${data}`));
server.stderr.on("data", data => process.stderr.write(`[server] ${data}`));
let browser;
try {
  await waitForServer();
  browser = await chromium.launch({
    headless: true,
    ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
      : existsSync("/usr/bin/chromium")
        ? { executablePath: "/usr/bin/chromium" }
        : {}),
  });
  for (const [path, title, h1, nav] of routes) {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 900 },
    });
    const page = await context.newPage();
    await enableCmsRelay(context, BASE_URL);
    const response = await page.goto(`${BASE_URL}${path}`, {
      waitUntil: "domcontentloaded",
      timeout: 30_000,
    });
    if (!response?.ok())
      throw new Error(`${path} returned ${response?.status()}`);
    await page.getByRole("main").waitFor({ state: "visible" });
    await page.waitForFunction(
      () =>
        document.querySelector("main h1") &&
        document.documentElement.dataset.seoReady === "true" &&
        !document.querySelector('[data-cms-loading="true"]')
    );
    const metadata = await page.evaluate(() => ({
      url: location.pathname,
      title: document.title,
      h1: document.querySelector("h1")?.textContent?.trim() ?? "",
      canonical:
        document.querySelector('link[rel="canonical"]')?.getAttribute("href") ??
        "",
      active: [
        ...document.querySelectorAll('header nav a[aria-current="page"]'),
      ].map(a => a.textContent?.trim() ?? ""),
    }));
    if (metadata.url !== path)
      throw new Error(`${path} navigated to ${metadata.url}`);
    if (!metadata.title.includes(title))
      throw new Error(`${path} title mismatch: ${metadata.title}`);
    if (!metadata.h1.includes(h1))
      throw new Error(`${path} H1 mismatch: ${metadata.h1}`);
    if (metadata.canonical !== `https://drainbearhk.com${path}`)
      throw new Error(`${path} canonical mismatch: ${metadata.canonical}`);
    if (
      nav
        ? metadata.active.length !== 1 || metadata.active[0] !== nav
        : metadata.active.length !== 0
    )
      throw new Error(
        `${path} active nav mismatch: ${metadata.active.join(", ")}`
      );
    if (path.startsWith("/services/")) {
      const shortcuts = page.locator(".service-situation-chips a");
      if (!(await shortcuts.count()))
        throw new Error(`${path} missing FAQ shortcuts`);
      for (const link of await shortcuts.all()) {
        const hash = await link.getAttribute("href");
        const answer = page.locator(`${hash}[open] p`);
        await link.click();
        await page.waitForURL(BASE_URL + path + hash);
        await answer.waitFor({ state: "visible", timeout: 5000 });
        await page.locator(`${hash} summary`).click();
        await answer.waitFor({ state: "hidden", timeout: 5000 });
        await link.press("Enter");
        await answer.waitFor({ state: "visible", timeout: 5000 });
      }
    }
    if (path === "/areas") {
      const results = page.locator("#area-search-results");
      const guide = results.locator('a[href="/areas/kwun-tong#district-article-title"]');
      for (const query of ["九龍灣", "九龍灣 通渠"]) {
        await page.locator("#area-search").fill(query);
        await guide.waitFor({ state: "visible" });
        const contact = results.locator('a[href^="https://wa.me/"]');
        const href = await contact.getAttribute("href");
        if (!new URL(href).searchParams.get("text")?.includes("九龍灣"))
          throw new Error("Kowloon Bay enquiry lost the selected location");
      }
      await guide.click();
      await page.waitForURL(BASE_URL + "/areas/kwun-tong#district-article-title");
      await page.locator("#district-article-title", { hasText: "九龍灣" })
        .waitFor({ state: "visible" });
    }
    if (path === "/guide") {
      for (const id of ["quote-inclusions", "quote-extra-work"]) {
        const link = page.locator(`a[href="#${id}"]`);
        const answer = page.locator(`#${id}[open] > p`);
        await link.click();
        await page.waitForURL(`${BASE_URL}/guide#${id}`);
        await answer.waitFor({ state: "visible" });
        // Clicking the same link after closing the answer fires no hashchange.
        await page.locator(`#${id} summary`).click();
        await answer.waitFor({ state: "hidden" });
        await link.click();
        await answer.waitFor({ state: "visible" });
      }
      await page.reload({ waitUntil: "domcontentloaded" });
      await page
        .locator("#quote-extra-work[open] > p")
        .waitFor({ state: "visible" });
    }
    await context.close();
    console.log(`PASS: ${path} metadata and navigation consistency`);
  }
} finally {
  await browser?.close();
  server.kill("SIGTERM");
}
