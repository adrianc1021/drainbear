import { CASE_SERVICE_LABELS } from "@shared/adminContent";
import { trpc } from "@/lib/trpc";
import { ExternalLink, Pencil, Plus, Star } from "lucide-react";
import { Link } from "wouter";
import { formatShortDateHK } from "./format";
import { EmptyState, ErrorNote, PageHead } from "./ui";

export default function CasesPage() {
  const list = trpc.admin.cases.list.useQuery(undefined, {
    retry: false,
    refetchOnWindowFocus: false,
  });

  return (
    <>
      <PageHead
        title="工程案例"
        description="喺度新增同修改案例；儲存之後，網站「工程案例」頁即刻見到。"
        actions={
          <>
            <a
              className="adm-btn"
              href="/cases"
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLink size={18} aria-hidden />
              睇網站案例頁
            </a>
            <Link href="/admin/cases/new" className="adm-btn adm-btn-primary">
              <Plus size={20} aria-hidden />
              新增案例
            </Link>
          </>
        }
      />

      {list.isLoading ? (
        <CaseListSkeleton />
      ) : list.error ? (
        <ErrorNote>
          {list.error.message || "讀取案例失敗，請撳一下重新載入再試。"}
        </ErrorNote>
      ) : (list.data?.length ?? 0) === 0 ? (
        <EmptyState
          icon={<Star size={34} strokeWidth={1.5} />}
          title="仲未有工程案例"
          description="影低施工前後嘅相，加幾句描述，就可以建立第一個案例，放上網站俾客人睇。"
          action={
            <Link href="/admin/cases/new" className="adm-btn adm-btn-primary">
              <Plus size={20} aria-hidden />
              新增第一個案例
            </Link>
          }
        />
      ) : (
        <div>
          {list.data!.map(item => (
            <Link
              key={item.id}
              href={`/admin/cases/${item.id}`}
              className="adm-row"
            >
              {item.coverUrl ? (
                <img
                  className="adm-row-thumb"
                  src={
                    item.coverUrl.startsWith("data:")
                      ? item.coverUrl
                      : `${item.coverUrl}?w=216&h=156&fit=crop&auto=format`
                  }
                  alt=""
                  loading="lazy"
                />
              ) : (
                <span
                  className="adm-row-thumb"
                  style={{
                    display: "grid",
                    placeItems: "center",
                    color: "var(--adm-muted)",
                    fontSize: 12,
                  }}
                >
                  無相片
                </span>
              )}
              <span className="adm-row-body">
                <span className="adm-row-title" style={{ display: "block" }}>
                  {item.title}
                </span>
                <span className="adm-row-meta">
                  <span>
                    {item.projectDate
                      ? formatShortDateHK(`${item.projectDate}T00:00:00+08:00`)
                      : "未填日期"}
                  </span>
                  <span aria-hidden>·</span>
                  <span>{item.district || "未填地區"}</span>
                  <span className="adm-chip">
                    {CASE_SERVICE_LABELS[item.serviceType] ?? "未分類"}
                  </span>
                  {item.featured ? (
                    <span className="adm-chip" data-tone="amber">
                      <Star size={12} aria-hidden /> 首頁精選
                    </span>
                  ) : null}
                </span>
              </span>
              <span className="adm-btn adm-btn-sm" style={{ flex: "none" }}>
                <Pencil size={16} aria-hidden />
                修改
              </span>
            </Link>
          ))}
          <p className="adm-hint" style={{ marginTop: 16 }}>
            撳任何一個案例就可以修改內容或者相片。
          </p>
        </div>
      )}
    </>
  );
}

function CaseListSkeleton() {
  return (
    <div aria-busy="true" aria-label="載入中">
      {[0, 1, 2].map(key => (
        <div
          key={key}
          className="adm-row"
          style={{ opacity: 0.6, marginBottom: 10 }}
        >
          <span className="adm-row-thumb" />
          <span className="adm-row-body">
            <span
              style={{
                display: "block",
                height: 16,
                width: "40%",
                borderRadius: 6,
                background: "#e3ebf4",
                marginBottom: 10,
              }}
            />
            <span
              style={{
                display: "block",
                height: 12,
                width: "65%",
                borderRadius: 6,
                background: "#eef3f8",
              }}
            />
          </span>
        </div>
      ))}
    </div>
  );
}
