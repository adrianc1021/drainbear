# 管理後台（/admin）部署及設定指南

> 對象：幫 DrainBear 部署網站嘅開發人員。
> 老闆用嘅圖文操作指南見 `docs/admin-guide-boss.md`。
> 介面截圖：`audits/admin-panel/`。

## 1. 呢個後台係咩

- 網址：`/admin`（例如 https://drainbearhk.com/admin）。第一次進入會去 `/admin/login`，輸入密碼即可。
- 三個功能：
  1. **流量總覽**：Google Analytics（GA4 Data API）＋「網站自己記錄」兩套數據，睇訪客、瀏覽量、熱門頁、來源、裝置同查詢數。
  2. **工程案例**：直接寫入現有 Sanity CMS（同一個 `caseStudy` schema），儲存即發布，網站 `/cases` 即刻見到；圖片自動壓縮後上載 Sanity CDN。
  3. **客戶查詢**：讀取現有 `inquiries` 資料表（網站查詢表單一直有存），可以標記「已聯絡／已完成／已取消}，一撳打電話／WhatsApp。
- 後台用獨立版面（深藍側欄＋紙白內容區），唔會渲染公開網站嘅導航／CTA；`/admin` 全部回應 `X-Robots-Tag: noindex`，`robots.txt` 亦 Disallow `/admin`。

## 2. 環境變數（伺服器端）

| 變數                                 | 必需？       | 用途                                                                              |
| ------------------------------------ | ------------ | --------------------------------------------------------------------------------- |
| `ADMIN_PASSWORD`                     | 必需         | 老闆登入密碼。建議 10+ 字元、混合英數符號。改密碼＝改呢個值再重啟。               |
| `JWT_SECRET`                         | 沿用現有     | 後台 session cookie 簽名來源之一。                                                |
| `ADMIN_SESSION_SECRET`               | 選填         | 想同 Manus session 分開金鑰就設定；唔填會由 `JWT_SECRET`／`ADMIN_PASSWORD` 衍生。 |
| `SANITY_WRITE_TOKEN`                 | 案例管理必需 | Sanity **Editor** 權限 API token，只放伺服器。                                    |
| `GA4_PROPERTY_ID`                    | GA4 分頁選填 | GA4 資源 ID（純數字或 `properties/123…` 皆可）。                                  |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL`       | GA4 選填     | Service Account 電郵。                                                            |
| `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` | GA4 選填     | Service Account 私鑰；保留 `\n` 跳行都可以。                                      |
| `ANALYTICS_HASH_SALT`                | 選填         | 自建流量「匿名訪客」雜湊嘅額外 salt。                                             |
| `ADMIN_PREVIEW_DEMO`                 | 只限預覽     | 設 `1` 用示範數據展示版面（唔讀寫真 DB／CMS，唔會寫 pageViews）。                 |
| `ADMIN_COOKIE_INSECURE`              | 只限本機     | 本機 `http://localhost` 測試登入時設 `1`，正式環境**切勿**設定。                  |

`DATABASE_URL` 沿用現有（自建流量同查詢管理要用）。

## 3. Sanity 寫入 token（案例管理）

1. 登入 https://sanity.io/manage → 揀專案 `oyph9zy1`（dataset `production`）。
2. 左邊 **API** → **Tokens** → **Add API token**。
3. 名稱例如 `drainbear-admin`，權限揀 **Editor**，建立後即刻複製（只顯示一次）。
4. 放入伺服器環境變數 `SANITY_WRITE_TOKEN`。
5. 後台儲存案例時會 `createOrReplace` 已發布文件；如果同事喺 Sanity Studio 開咗 draft，發佈時以 Studio 為準，建議老闆統一用後台改案例。

## 4. GA4 Data API（可選，但有就最好）

1. 到 https://console.cloud.google.com → 建立（或重用）一個 project。
2. **APIs & Services → Library** → 搜尋 **Google Analytics Data API** → Enable。
3. **IAM & Admin → Service Accounts → Create service account**（唔使俾任何 project role）。
4. 入去該 service account → **Keys → Add key → Create new key → JSON**，下載檔案。
5. 喺 GA4（https://analytics.google.com）→ **Admin → Property access management** → **+** → 加入 service account 電郵（`xxx@xxx.iam.gserviceaccount.com`），角色揀 **Viewer**。
6. 伺服器環境變數：
   - `GA4_PROPERTY_ID`：GA4 → Admin → Property settings 見到嘅 Property ID（純數字）。
   - `GOOGLE_SERVICE_ACCOUNT_EMAIL`：JSON 入面 `client_email`。
   - `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY`：JSON 入面 `private_key`（連 `-----BEGIN PRIVATE KEY-----` 成套貼入；如果平台要求單行，保留 `\n` 都可以，程式會自動還原）。
7. 後台「Google Analytics」分頁會顯示真實數據（快取 5 分鐘）。未設定時該分頁會顯示連接指引，「網站自己記錄」分頁照用。

> 網站前端一直有送 GA4 數據（Measurement ID `G-05DW80HCTS`）；呢步只係俾後台**讀返**數據，唔影響現有追蹤。

## 5. 資料庫：`pageViews` 表（全自動）

伺服器啟動時會自動執行 `CREATE TABLE IF NOT EXISTS` 建立 `pageViews` 表同索引，
**唔需要手動入 MySQL 建表**。如果資料庫帳戶冇 DDL 權限，伺服器只會印一個警告，
網站照常運作，但「網站自己記錄」會一直係 0。

想手動建表（或者俾 DBA 先行）就用 `drizzle/0003_admin_pageviews.sql`。

## 6. 部署

- 後台係 Express server 嘅一部分，跟現有 deploy 流程（Render／Docker）即可，`pnpm build` 已包含 admin 前端 chunk（lazy load，只有入 `/admin` 先下載）。
- 注意：`/admin` 需要 Node server 處理（登入、tRPC、上報）。如果只用 `vercel.json` 靜態輸出，`/admin` 唔會運作——請確保部署係行 `node dist/index.js`。
- 部署後檢查：
  1. `GET /admin` 回 200 同 `X-Robots-Tag: noindex, nofollow`。
  2. 登入成功後 cookie `drainbear_admin` 係 `HttpOnly; SameSite=Lax; Secure`（https 下）。
  3. `/admin/cases` 如果顯示「未設定 Sanity 寫入權限」，代表 `SANITY_WRITE_TOKEN` 未生效。
  4. 「網站自己記錄」分頁過幾分鐘有數字＝`pageViews` 表同 `/api/track/view` 正常。

部署後想一次性驗證所有設定（唔會改任何資料）：喺伺服器 shell 或者本機帶住同一組
環境變數，行 `pnpm check:admin`（即 `node scripts/check-admin-env.mjs`）。
佢會逐項檢查：`ADMIN_PASSWORD`、MySQL 連線、`SANITY_WRITE_TOKEN`（用 dryRun 驗證
寫入權限）、GA4 Service Account 認證同讀取，全部 ✓ 就代表後台正式可用。

## 7. 本機預覽

```bash
pnpm install
ADMIN_PASSWORD=test1234 ADMIN_PREVIEW_DEMO=1 ADMIN_COOKIE_INSECURE=1 pnpm dev
# 開 http://localhost:3000/admin
```

`ADMIN_PREVIEW_DEMO=1` 會用示範流量、示範案例、示範查詢，唔會寫任何真資料，適合俾老闆睇版面。
截圖驗收（需要 Playwright 瀏覽器）：

```bash
pnpm build:app
ADMIN_PASSWORD=preview-password node scripts/audit-admin-shots.mjs
# 輸出：audits/admin-panel/*.png（桌面＋手機）
```

## 8. 安全設計（實作要點）

- 登入：密碼只存喺環境變數；constant-time 比較（SHA-256 + `timingSafeEqual`），每個 IP 15 分鐘最多 8 次嘗試，超過回 429。
- Session：JWT（HS256，jose）放 `HttpOnly` cookie，30 日有效，`SameSite=Lax`，https 下 `Secure`；伺服器唔存 token 明文。
- 所有後台 API 經 `adminAccessProcedure`：接受（a）後台密碼 session 或（b）原有 Manus admin 帳戶；其他一律 401。
- 案例圖片：只收 `image/jpeg|png|webp` data URL，解碼後上限 8MB，前端會先縮到最長邊 1600px；檔名會 sanitize。
- 流量上報：跳過 bot／預渲染 UA，每 IP 每分鐘限 40 次，任何錯誤靜默（永遠回 204），唔影響網站。
- 訪客私隱：`visitorHash = sha256(salt + IP + UA + 香港日期)`，每日輪換、唔存 IP 原值，用嚟數「每日獨立訪客」。
- `/admin` 全部 noindex（HTTP header + robots.txt）。

## 9. 新增／修改嘅檔案

新增：

- `client/src/admin/`（後台 UI：AdminApp、LoginPage、TrafficPage、CasesPage、CaseFormPage、InquiriesPage、admin.css、format、imageTools、ui）
- `client/src/lib/siteTraffic.ts`（前台瀏覽上報）
- `server/_core/adminAuth.ts`（密碼登入＋session）
- `server/_core/pageview.ts`（POST /api/track/view）
- `server/_core/requestMeta.ts`（IP／UA／裝置偵測）
- `server/analytics/`（builtin、ga4、demo、dates）
- `server/sanityAdmin.ts`（案例 CRUD＋圖片上載）
- `shared/adminContent.ts`（案例類型／地區／狀態標籤，前後端共用）
- `drizzle/0003_admin_pageviews.sql`
- `scripts/audit-admin-shots.mjs`、`audits/admin-panel/`（截圖）
- `docs/admin-guide-boss.md`（老闆用操作指南）

修改：

- `server/routers.ts`（新增 `admin.*` router；inquiry 管理改用 `adminAccessProcedure`）
- `server/_core/trpc.ts`（新增 `adminAccessProcedure`）
- `server/_core/index.ts`（註冊上報 route、/admin noindex）
- `server/_core/vite.ts`（/admin SPA fallback）
- `server/db.ts`（示範查詢、示範模式唔寫 DB）
- `client/src/App.tsx`（/admin 用獨立版面；前台加自建流量上報）
- `drizzle/schema.ts`（`pageViews` 表）
- `client/public/robots.txt`（Disallow /admin）
- `.env.example`

## 10. 疑難排解

| 症狀                                 | 原因／做法                                                                                                                                |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| 登入頁顯示「後台未設定登入密碼」     | 伺服器冇 `ADMIN_PASSWORD`；加咗要重啟。                                                                                                   |
| 登入後即刻跳返登入頁                 | 檢查 cookie：https 下必須 `Secure`；本機 http 預覽要 `ADMIN_COOKIE_INSECURE=1`。                                                          |
| 「密碼唔正確」但肯定冇打錯           | 留意有冇尾隨空格；改密碼後記得重啟服務。                                                                                                  |
| 案例頁顯示「未設定 Sanity 寫入權限」 | `SANITY_WRITE_TOKEN` 未設定或唔係 Editor 權限。                                                                                           |
| 上載相片失敗                         | 相片超過 8MB（壓縮後仍超）或者格式唔支援；用 JPG 再試。                                                                                   |
| GA4 分頁顯示錯誤                     | 檢查三個 GA4 變數；Service Account 要喺 GA4 Property 加入做 Viewer；Property ID 係數字。                                                  |
| 「網站自己記錄」永遠 0               | 1) 睇伺服器 log 有冇 `[Analytics]` 警告（多數係 DATABASE_URL 或 DDL 權限）；2) 啱啱先部署，等下一個訪客；3) 本機 localhost 設計上唔上報。 |
| 想清走示範數據                       | 移除 `ADMIN_PREVIEW_DEMO` 並重啟。                                                                                                        |
