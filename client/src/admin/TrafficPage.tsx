import { CHANNEL_LABELS, DEVICE_LABELS } from "@shared/adminContent";
import { trpc } from "@/lib/trpc";
import {
  Globe,
  Info,
  MonitorSmartphone,
  MousePointerClick,
  Search,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  formatDateHK,
  formatDateTimeHK,
  formatNumber,
  formatSeconds,
  friendlyPath,
  percent,
} from "./format";
import { Card, EmptyState, ErrorNote, PageHead, Segmented } from "./ui";

type Source = "ga4" | "builtin";
type Days = 7 | 28;

function Stat({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="adm-card adm-stat">
      <span className="adm-stat-label">{label}</span>
      <span className="adm-display adm-stat-value">{value}</span>
      {sub ? <span className="adm-stat-sub">{sub}</span> : null}
    </div>
  );
}

export default function TrafficPage() {
  const config = trpc.admin.traffic.config.useQuery(undefined, {
    retry: false,
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  });

  const [days, setDays] = useState<Days>(7);
  const [source, setSource] = useState<Source | null>(null);
  const activeSource: Source = source ?? "builtin";

  useEffect(() => {
    if (source === null && config.data) {
      setSource(config.data.ga4Configured ? "ga4" : "builtin");
    }
  }, [config.data, source]);

  const builtin = trpc.admin.traffic.builtin.useQuery(
    { days },
    { staleTime: 60_000, refetchOnWindowFocus: false }
  );
  const ga4 = trpc.admin.traffic.ga4.useQuery(
    { days },
    {
      staleTime: 300_000,
      refetchOnWindowFocus: false,
      enabled: activeSource === "ga4",
    }
  );

  const dashboard = activeSource === "ga4" ? ga4.data : builtin.data;
  const demo = Boolean(config.data?.demoMode || dashboard?.demo);

  const chartData = useMemo(
    () =>
      (dashboard?.daily ?? []).map(point => ({
        label: point.date.slice(5).replace("-", "/"),
        visitors: point.visitors,
        views: point.views,
      })),
    [dashboard]
  );

  const totals = dashboard?.totals;
  // GA4 未連接時，記分板唔好變成 0；改為用「網站自己記錄」嘅今日數字。
  const today = (
    activeSource === "ga4" && !ga4.data?.configured ? builtin.data : dashboard
  )?.today;
  const inquiriesToday = builtin.data?.today.inquiries ?? 0;
  const inquiriesRange = builtin.data?.totals.inquiries ?? 0;

  const mobileShare = useMemo(() => {
    if (activeSource !== "builtin" || !builtin.data) return null;
    const all = builtin.data.devices.reduce(
      (sum, item) => sum + item.visitors,
      0
    );
    const mobile = builtin.data.devices.find(item => item.device === "mobile");
    return all ? percent(mobile?.visitors ?? 0, all) : null;
  }, [activeSource, builtin.data]);

  const ga4Unconfigured =
    activeSource === "ga4" && ga4.data && !ga4.data.configured;

  return (
    <>
      <PageHead
        title="流量總覽"
        description="睇下網站每日有幾多人嚟、睇咗啲乜、留低幾多查詢。"
        actions={
          <>
            <Segmented<Source>
              ariaLabel="數據來源"
              value={activeSource}
              onChange={setSource}
              options={[
                { value: "ga4", label: "Google Analytics" },
                { value: "builtin", label: "網站自己記錄" },
              ]}
            />
            <Segmented<Days>
              ariaLabel="統計期間"
              value={days}
              onChange={setDays}
              options={[
                { value: 7, label: "7 日" },
                { value: 28, label: "28 日" },
              ]}
            />
          </>
        }
      />

      {demo ? (
        <div className="adm-notice" style={{ marginBottom: 16 }}>
          <Info size={18} style={{ flex: "none", marginTop: 2 }} />
          <span>
            而家顯示嘅係<strong>示範數據</strong>，用嚟預覽後台版面。連接 Google
            Analytics 或部署新版本之後，呢度會換成真實數字。
          </span>
        </div>
      ) : null}

      {builtin.data && !builtin.data.available ? (
        <div style={{ marginBottom: 16 }}>
          <ErrorNote>
            網站而家連唔到資料庫，「網站自己記錄」同客戶查詢暫時用唔到。請檢查伺服器嘅
            DATABASE_URL 設定。
          </ErrorNote>
        </div>
      ) : null}

      {/* 今日記分板 */}
      <div className="adm-scoreboard" style={{ marginBottom: 16 }}>
        <div className="adm-score-item">
          <span className="adm-score-label">今日訪客</span>
          <span className="adm-display adm-score-value">
            {formatNumber(today?.visitors)}
          </span>
          <span className="adm-score-note">
            今日瀏覽 {formatNumber(today?.views)} 次
          </span>
        </div>
        <div className="adm-score-item">
          <span className="adm-score-label">今日收到查詢</span>
          <span className="adm-display adm-score-value">
            {formatNumber(inquiriesToday)}
          </span>
          <span className="adm-score-note">來自網站查詢表單</span>
        </div>
      </div>

      {ga4Unconfigured ? (
        <Card>
          <EmptyState
            icon={<Globe size={34} strokeWidth={1.5} />}
            title="仲未連接 Google Analytics"
            description="網站本身已經裝好 GA4。只要管理員喺伺服器設定一次 Service Account，呢度就會顯示完整數據（包括廣告來源同 WhatsApp 點擊）。設定方法見 docs/ADMIN-SETUP.md。"
            action={
              <button
                type="button"
                className="adm-btn"
                onClick={() => setSource("builtin")}
              >
                住睇「網站自己記錄」先
              </button>
            }
          />
        </Card>
      ) : null}

      {activeSource === "ga4" && ga4.data?.error ? (
        <div style={{ marginBottom: 16 }}>
          <ErrorNote>
            讀取 Google Analytics 失敗：{ga4.data.error}。請檢查 GA4_PROPERTY_ID
            同 Service Account 設定。
          </ErrorNote>
        </div>
      ) : null}

      {!ga4Unconfigured ? (
        <>
          {/* 期間統計卡 */}
          <div className="adm-statgrid" style={{ marginBottom: 16 }}>
            <Stat
              label={`最近 ${days} 日訪客`}
              value={formatNumber(
                totals && "visitors" in totals ? totals.visitors : 0
              )}
              sub="唔計機械人"
            />
            <Stat
              label="期內瀏覽量"
              value={formatNumber(
                totals && "views" in totals ? totals.views : 0
              )}
              sub="每頁計一次"
            />
            <Stat
              label="期內網站查詢"
              value={formatNumber(inquiriesRange)}
              sub="查詢表單留低嘅客人"
            />
            {activeSource === "ga4" ? (
              <Stat
                label="平均停留時間"
                value={
                  totals && "avgSessionSeconds" in totals
                    ? formatSeconds(totals.avgSessionSeconds)
                    : "—"
                }
                sub={
                  totals && "engagementRate" in totals
                    ? `互動率 ${Math.round((totals.engagementRate ?? 0) * 100)}%`
                    : undefined
                }
              />
            ) : (
              <Stat
                label="手機訪客比例"
                value={mobileShare ?? "—"}
                sub="香港客人多數用手機"
              />
            )}
          </div>

          {/* 每日趨勢 */}
          <Card className="adm-card-pad" padded={false}>
            <div style={{ padding: "22px clamp(18px, 3vw, 26px) 8px" }}>
              <h2 className="adm-card-title" style={{ marginBottom: 4 }}>
                每日訪客
                <span className="adm-hint" style={{ fontWeight: 500 }}>
                  最近 {days} 日
                </span>
              </h2>
            </div>
            <div style={{ height: 280, padding: "6px 10px 18px" }} dir="ltr">
              {chartData.length === 0 ? (
                <div
                  style={{
                    height: "100%",
                    display: "grid",
                    placeItems: "center",
                    color: "var(--adm-muted)",
                  }}
                >
                  暫時未有數據
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    data={chartData}
                    margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="admVisitors"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#0867c7"
                          stopOpacity={0.24}
                        />
                        <stop
                          offset="100%"
                          stopColor="#0867c7"
                          stopOpacity={0.02}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#e7eef6" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 12, fill: "#66788f" }}
                      interval="preserveStartEnd"
                      minTickGap={24}
                    />
                    <YAxis
                      width={44}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 12, fill: "#66788f" }}
                      allowDecimals={false}
                    />
                    <Tooltip
                      formatter={(value, name) =>
                        [
                          formatNumber(Number(value)),
                          name === "visitors" ? "訪客" : "瀏覽",
                        ] as [string, string]
                      }
                      contentStyle={{
                        borderRadius: 12,
                        border: "1px solid #dbe6f1",
                        boxShadow: "0 12px 30px rgba(11,19,43,0.14)",
                        fontSize: 13,
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="visitors"
                      name="visitors"
                      stroke="#0867c7"
                      strokeWidth={2.5}
                      fill="url(#admVisitors)"
                      dot={false}
                      activeDot={{ r: 4 }}
                      isAnimationActive={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="views"
                      name="views"
                      stroke="#b9cadd"
                      strokeWidth={1.5}
                      dot={false}
                      strokeDasharray="4 4"
                      isAnimationActive={false}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              )}
            </div>
          </Card>

          <div className="adm-panel-grid" style={{ marginTop: 16 }}>
            {/* 熱門頁面 */}
            <Card>
              <h2 className="adm-card-title">
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <MousePointerClick
                    size={18}
                    aria-hidden
                    style={{ color: "var(--adm-blue)" }}
                  />
                  最多人睇嘅頁面
                </span>
              </h2>
              {dashboard && dashboard.topPages.length > 0 ? (
                <TopPageList
                  pages={dashboard.topPages.map(page => ({
                    path: page.path,
                    views: page.views,
                  }))}
                />
              ) : (
                <p className="adm-hint" style={{ margin: 0 }}>
                  暫時未有數據。
                </p>
              )}
            </Card>

            <div className="adm-list-stack">
              {/* 流量來源 */}
              <Card>
                <h2 className="adm-card-title">
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <Search
                      size={18}
                      aria-hidden
                      style={{ color: "var(--adm-blue)" }}
                    />
                    啲客邊度嚟
                  </span>
                </h2>
                {activeSource === "ga4" ? (
                  <SourceList
                    rows={(ga4.data?.channels ?? []).map(channel => ({
                      label: CHANNEL_LABELS[channel.channel] ?? channel.channel,
                      value: channel.sessions,
                    }))}
                    suffix="次工作階段"
                  />
                ) : (
                  <SourceList
                    rows={[...(builtin.data?.referrers ?? [])]
                      .sort((a, b) => b.views - a.views)
                      .map(referrer => ({
                        label: referrer.host ?? "直接輸入網址",
                        value: referrer.views,
                      }))}
                    suffix="次瀏覽"
                  />
                )}
              </Card>

              {/* 裝置 */}
              <Card>
                <h2 className="adm-card-title">
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <MonitorSmartphone
                      size={18}
                      aria-hidden
                      style={{ color: "var(--adm-blue)" }}
                    />
                    用咩裝置上嚟
                  </span>
                </h2>
                <DeviceBreakdown
                  rows={(dashboard?.devices ?? []).map(device => ({
                    label: DEVICE_LABELS[device.device] ?? device.device,
                    value: "users" in device ? device.users : device.visitors,
                  }))}
                />
              </Card>
            </div>
          </div>

          <p className="adm-hint" style={{ marginTop: 18 }}>
            {dashboard
              ? `數據更新時間：${formatDateTimeHK(dashboard.generatedAt)}。`
              : null}
            {activeSource === "builtin" && builtin.data?.startedAt
              ? `網站自己記錄由 ${formatDateHK(`${builtin.data.startedAt}T00:00:00+08:00`)} 開始。`
              : null}
            {activeSource === "builtin"
              ? "「網站自己記錄」唔計機械人同後台瀏覽，訪客以匿名方式計算。"
              : null}
          </p>
        </>
      ) : null}
    </>
  );
}

function TopPageList({ pages }: { pages: { path: string; views: number }[] }) {
  const max = Math.max(1, ...pages.map(page => page.views));
  return (
    <ol
      style={{
        listStyle: "none",
        margin: 0,
        padding: 0,
        display: "grid",
        gap: 14,
      }}
    >
      {pages.slice(0, 6).map(page => (
        <li key={page.path}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 12,
              marginBottom: 6,
              fontSize: "0.95rem",
            }}
          >
            <span
              style={{
                fontWeight: 600,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {friendlyPath(page.path)}
            </span>
            <span
              style={{
                color: "var(--adm-muted)",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {formatNumber(page.views)} 次
            </span>
          </div>
          <div className="adm-bar-track">
            <div
              className="adm-bar-fill"
              style={{ width: `${Math.max(4, (page.views / max) * 100)}%` }}
            />
          </div>
        </li>
      ))}
    </ol>
  );
}

function SourceList({
  rows,
  suffix,
}: {
  rows: { label: string; value: number }[];
  suffix: string;
}) {
  if (rows.length === 0) {
    return (
      <p className="adm-hint" style={{ margin: 0 }}>
        暫時未有數據。
      </p>
    );
  }
  const total = rows.reduce((sum, row) => sum + row.value, 0);
  return (
    <ul
      style={{
        listStyle: "none",
        margin: 0,
        padding: 0,
        display: "grid",
        gap: 12,
      }}
    >
      {rows.slice(0, 5).map(row => (
        <li
          key={row.label}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
            fontSize: "0.95rem",
          }}
        >
          <span
            style={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {row.label}
          </span>
          <span style={{ color: "var(--adm-muted)", whiteSpace: "nowrap" }}>
            {formatNumber(row.value)} {suffix}（{percent(row.value, total)}）
          </span>
        </li>
      ))}
    </ul>
  );
}

function DeviceBreakdown({
  rows,
}: {
  rows: { label: string; value: number }[];
}) {
  const total = rows.reduce((sum, row) => sum + row.value, 0);
  if (!total) {
    return (
      <p className="adm-hint" style={{ margin: 0 }}>
        暫時未有數據。
      </p>
    );
  }
  const colors = ["var(--adm-blue)", "#2f9edb", "#b9cadd"];
  return (
    <div>
      <div
        style={{
          display: "flex",
          height: 12,
          borderRadius: 999,
          overflow: "hidden",
          marginBottom: 14,
          background: "#e9f0f7",
        }}
      >
        {rows.map((row, index) => (
          <span
            key={row.label}
            style={{
              width: `${(row.value / total) * 100}%`,
              background: colors[index % colors.length],
            }}
          />
        ))}
      </div>
      <ul
        style={{
          listStyle: "none",
          margin: 0,
          padding: 0,
          display: "grid",
          gap: 8,
        }}
      >
        {rows.map((row, index) => (
          <li
            key={row.label}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontSize: "0.95rem",
            }}
          >
            <span
              aria-hidden
              style={{
                width: 10,
                height: 10,
                borderRadius: 3,
                background: colors[index % colors.length],
              }}
            />
            <span style={{ flex: 1 }}>{row.label}</span>
            <span style={{ color: "var(--adm-muted)" }}>
              {percent(row.value, total)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
