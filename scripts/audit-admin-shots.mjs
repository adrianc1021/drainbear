/**
 * 後台介面截圖（設計驗收用）
 *
 * 預設會自行 spawn `node dist/index.js`（production build，示範數據模式），
 * 登入後逐頁截圖。需要 ADMIN_PASSWORD；示範數據靠 ADMIN_PREVIEW_DEMO=1。
 *
 * 用法：
 *   node scripts/audit-admin-shots.mjs
 *   ADMIN_SHOT_LD_LIBRARY_PATH=/path/to/libs node scripts/audit-admin-shots.mjs
 *   AUDIT_BASE_URL=http://127.0.0.1:3100 ADMIN_PASSWORD=... node scripts/audit-admin-shots.mjs
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { chromium } from "playwright";

const outDir = path.resolve("audits/admin-panel");
const password = process.env.ADMIN_PASSWORD || "preview-password";
const externalBaseUrl = process.env.AUDIT_BASE_URL?.trim() || "";
const port = 4711;
const baseUrl = externalBaseUrl || `http://127.0.0.1:${port}`;

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function waitForPort(targetPort, timeoutMs = 30_000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    const ok = await new Promise(resolve => {
      const socket = net.connect({ port: targetPort, host: "127.0.0.1" });
      socket.once("connect", () => {
        socket.destroy();
        resolve(true);
      });
      socket.once("error", () => resolve(false));
    });
    if (ok) return;
    await sleep(250);
  }
  throw new Error(`Server did not start on port ${targetPort}`);
}

let server;
async function main() {
  fs.mkdirSync(outDir, { recursive: true });

  if (!externalBaseUrl) {
    server = spawn("node", ["dist/index.js"], {
      env: {
        ...process.env,
        NODE_ENV: "production",
        PORT: String(port),
        ADMIN_PASSWORD: password,
        ADMIN_PREVIEW_DEMO: "1",
        ADMIN_COOKIE_INSECURE: "1",
      },
      stdio: ["ignore", "pipe", "pipe"],
    });
    server.stdout.on("data", chunk =>
      process.stdout.write(`[server] ${chunk}`)
    );
    server.stderr.on("data", chunk =>
      process.stderr.write(`[server] ${chunk}`)
    );
    await waitForPort(port);
  }

  const launchEnv = { ...process.env };
  if (process.env.ADMIN_SHOT_LD_LIBRARY_PATH) {
    launchEnv.LD_LIBRARY_PATH = process.env.ADMIN_SHOT_LD_LIBRARY_PATH;
  }
  const browser = await chromium.launch({
    headless: true,
    env: launchEnv,
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });

  async function shoot(page, name, { fullPage = true } = {}) {
    await sleep(450);
    await page.screenshot({
      path: path.join(outDir, `${name}.png`),
      fullPage,
    });
    console.log(`shot: ${name}.png`);
  }

  async function login(page) {
    await page.goto(`${baseUrl}/admin/login`, { waitUntil: "networkidle" });
    await page.fill("#admin-password", password);
    await page.click('button[type="submit"]');
    await page.waitForURL("**/admin/traffic", { timeout: 20_000 });
    await page
      .waitForSelector(".recharts-surface", { timeout: 15_000 })
      .catch(() => {});
  }

  const desktop = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });
  const page = await desktop.newPage();
  page.on("pageerror", error => console.error("[pageerror]", error.message));

  await page.goto(`${baseUrl}/admin/login`, { waitUntil: "networkidle" });
  await shoot(page, "desktop-01-login", { fullPage: false });

  await login(page);
  await shoot(page, "desktop-02-traffic-ga4");

  await page.click('button:has-text("網站自己記錄")').catch(() => {});
  await shoot(page, "desktop-03-traffic-builtin");

  await page.goto(`${baseUrl}/admin/cases`, { waitUntil: "networkidle" });
  await shoot(page, "desktop-04-cases");

  await page.goto(`${baseUrl}/admin/cases/new`, { waitUntil: "networkidle" });
  await shoot(page, "desktop-05-case-new");

  await page.goto(`${baseUrl}/admin/cases/demo-1`, {
    waitUntil: "networkidle",
  });
  await shoot(page, "desktop-06-case-edit");

  await page.goto(`${baseUrl}/admin/inquiries`, { waitUntil: "networkidle" });
  await shoot(page, "desktop-07-inquiries");

  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
  });
  const mobilePage = await mobile.newPage();

  await mobilePage.goto(`${baseUrl}/admin/login`, { waitUntil: "networkidle" });
  await shoot(mobilePage, "mobile-01-login", { fullPage: false });

  await login(mobilePage);
  await shoot(mobilePage, "mobile-02-traffic");

  await mobilePage.goto(`${baseUrl}/admin/cases`, { waitUntil: "networkidle" });
  await shoot(mobilePage, "mobile-03-cases");

  await mobilePage.goto(`${baseUrl}/admin/cases/new`, {
    waitUntil: "networkidle",
  });
  await shoot(mobilePage, "mobile-04-case-new");

  await mobilePage.goto(`${baseUrl}/admin/inquiries`, {
    waitUntil: "networkidle",
  });
  await shoot(mobilePage, "mobile-05-inquiries");

  await browser.close();
  console.log(`done → ${outDir}`);
}

main()
  .catch(error => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => {
    server?.kill("SIGTERM");
  });
