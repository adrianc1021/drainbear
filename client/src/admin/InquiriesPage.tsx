import {
  INQUIRY_SERVICE_LABELS,
  INQUIRY_STATUSES,
  INQUIRY_STATUS_LABELS,
  type InquiryStatus,
} from "@shared/adminContent";
import { trpc } from "@/lib/trpc";
import { Inbox, Phone } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { telHref, timeAgoHK, whatsappHref } from "./format";
import { EmptyState, ErrorNote, PageHead, Segmented } from "./ui";

type Filter = "all" | InquiryStatus;

const STATUS_TONES: Record<InquiryStatus, string> = {
  new: "green",
  contacted: "amber",
  completed: "grey",
  cancelled: "red",
};

export default function InquiriesPage() {
  const [filter, setFilter] = useState<Filter>("all");
  const utils = trpc.useUtils();

  const list = trpc.inquiry.list.useQuery(undefined, {
    retry: false,
    refetchInterval: 60_000,
    refetchOnWindowFocus: false,
  });

  const updateStatus = trpc.inquiry.updateStatus.useMutation({
    onSuccess: async () => {
      toast.success("已更新狀態。");
      await utils.inquiry.list.invalidate();
    },
    onError: error => toast.error(error.message || "更新失敗，請再試。"),
  });

  const counts = useMemo(() => {
    const result: Record<string, number> = {
      all: 0,
      new: 0,
      contacted: 0,
      completed: 0,
      cancelled: 0,
    };
    for (const inquiry of list.data ?? []) {
      result.all += 1;
      result[inquiry.status] = (result[inquiry.status] ?? 0) + 1;
    }
    return result;
  }, [list.data]);

  const filtered = useMemo(
    () =>
      (list.data ?? []).filter(
        inquiry => filter === "all" || inquiry.status === filter
      ),
    [list.data, filter]
  );

  return (
    <>
      <PageHead
        title="客戶查詢"
        description="網站查詢表單收到嘅客人資料，全部喺呢度；直接撳「致電」或「WhatsApp」覆客。"
      />

      <div style={{ marginBottom: 18, overflowX: "auto", paddingBottom: 4 }}>
        <Segmented<Filter>
          ariaLabel="按狀態篩選"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: `全部 ${counts.all}` },
            { value: "new", label: `新查詢 ${counts.new}` },
            { value: "contacted", label: `已聯絡 ${counts.contacted}` },
            { value: "completed", label: `已完成 ${counts.completed}` },
            { value: "cancelled", label: `已取消 ${counts.cancelled}` },
          ]}
        />
      </div>

      {list.isLoading ? (
        <p className="adm-hint">攞緊查詢紀錄…</p>
      ) : list.error ? (
        <ErrorNote>
          {list.error.message || "讀取查詢失敗，請撳刷新再試。"}
        </ErrorNote>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Inbox size={34} strokeWidth={1.5} />}
          title={filter === "all" ? "暫時未有查詢" : "呢個狀態未有查詢"}
          description="客人喺網站填表之後，資料會自動出現喺呢度。"
        />
      ) : (
        <div className="adm-list-stack">
          {filtered.map(inquiry => (
            <article
              key={inquiry.id}
              className="adm-card adm-inquiry"
              data-unread={inquiry.status === "new" ? "true" : "false"}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 12,
                  flexWrap: "wrap",
                  marginBottom: 8,
                }}
              >
                <div className="adm-bigline">
                  <strong style={{ fontSize: "1.1rem" }}>{inquiry.name}</strong>
                  <span
                    className="adm-chip"
                    data-tone={
                      STATUS_TONES[inquiry.status as InquiryStatus] ?? "grey"
                    }
                  >
                    {INQUIRY_STATUS_LABELS[inquiry.status] ?? inquiry.status}
                  </span>
                  <span className="adm-hint">
                    {timeAgoHK(inquiry.createdAt)}
                  </span>
                </div>
                <span className="adm-hint">
                  {INQUIRY_SERVICE_LABELS[inquiry.serviceType] ??
                    inquiry.serviceType}
                  {inquiry.district ? ` · ${inquiry.district}` : ""}
                </span>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  flexWrap: "wrap",
                  marginBottom: 10,
                }}
              >
                <span className="adm-display adm-inquiry-phone">
                  {inquiry.phone}
                </span>
                <a
                  className="adm-btn adm-btn-sm adm-btn-primary"
                  href={telHref(inquiry.phone)}
                >
                  <Phone size={16} aria-hidden />
                  致電
                </a>
                <a
                  className="adm-btn adm-btn-sm"
                  style={{
                    background: "var(--adm-green-soft)",
                    borderColor: "#bfe9d2",
                    color: "var(--adm-green-ink)",
                  }}
                  href={whatsappHref(
                    inquiry.phone,
                    `你好${inquiry.name}，我係通渠熊，收到你嘅查詢…`
                  )}
                  target="_blank"
                  rel="noreferrer"
                >
                  <WhatsAppIcon width={16} height={16} />
                  WhatsApp
                </a>
              </div>

              {inquiry.message ? (
                <p
                  style={{
                    margin: "0 0 12px",
                    color: "var(--adm-ink-soft)",
                    fontSize: "0.95rem",
                  }}
                >
                  「{inquiry.message}」
                </p>
              ) : null}

              <div
                style={{
                  display: "flex",
                  gap: 8,
                  flexWrap: "wrap",
                  alignItems: "center",
                }}
              >
                <span className="adm-hint">標記：</span>
                {INQUIRY_STATUSES.filter(
                  status => status.value !== inquiry.status
                ).map(status => (
                  <button
                    key={status.value}
                    type="button"
                    className="adm-btn adm-btn-sm"
                    disabled={updateStatus.isPending}
                    onClick={() =>
                      updateStatus.mutate({
                        id: inquiry.id,
                        status: status.value,
                      })
                    }
                  >
                    {status.label}
                  </button>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
