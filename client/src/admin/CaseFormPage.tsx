import { CASE_SERVICE_TYPES, HK_DISTRICTS } from "@shared/adminContent";
import { trpc } from "@/lib/trpc";
import {
  ExternalLink,
  ImagePlus,
  Info,
  Plus,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useLocation, useParams } from "wouter";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { compressImageToDataUrl } from "./imageTools";
import { todayInputValue } from "./format";
import { Card, FormField, InlineSpinner, PageHead, ErrorNote } from "./ui";

interface ImageState {
  assetId: string;
  url: string;
}

interface FormState {
  title: string;
  district: string;
  serviceType: string;
  projectDate: string;
  summary: string;
  problem: string;
  workPerformed: string;
  result: string;
  arrivalMinutes: string;
  durationMinutes: string;
  equipment: string[];
  equipmentDraft: string;
  coverImage: ImageState | null;
  beforeImages: ImageState[];
  afterImages: ImageState[];
  featured: boolean;
  homepageOrder: string;
  instagramUrl: string;
  slug: string;
}

function emptyForm(): FormState {
  return {
    title: "",
    district: "",
    serviceType: "",
    projectDate: todayInputValue(),
    summary: "",
    problem: "",
    workPerformed: "",
    result: "",
    arrivalMinutes: "",
    durationMinutes: "",
    equipment: [],
    equipmentDraft: "",
    coverImage: null,
    beforeImages: [],
    afterImages: [],
    featured: false,
    homepageOrder: "",
    instagramUrl: "",
    slug: "",
  };
}

export default function CaseFormPage() {
  const params = useParams<{ id?: string }>();
  const idParam = params.id;
  const isNew = !idParam || idParam === "new";
  const [, navigate] = useLocation();
  const utils = trpc.useUtils();

  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState<string | null>(null);

  const detail = trpc.admin.cases.get.useQuery(
    { id: idParam ?? "" },
    {
      enabled: !isNew && Boolean(idParam),
      retry: false,
      refetchOnWindowFocus: false,
    }
  );

  const loadedCase = detail.data;
  const hydratedIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (!loadedCase) return;
    if (hydratedIdRef.current === loadedCase.id) return;
    hydratedIdRef.current = loadedCase.id;
    setForm({
      title: loadedCase.title ?? "",
      district: loadedCase.district ?? "",
      serviceType: loadedCase.serviceType ?? "",
      projectDate: loadedCase.projectDate ?? todayInputValue(),
      summary: loadedCase.summary ?? "",
      problem: loadedCase.problem ?? "",
      workPerformed: loadedCase.workPerformed ?? "",
      result: loadedCase.result ?? "",
      arrivalMinutes: loadedCase.arrivalMinutes
        ? String(loadedCase.arrivalMinutes)
        : "",
      durationMinutes: loadedCase.durationMinutes
        ? String(loadedCase.durationMinutes)
        : "",
      equipment: loadedCase.equipmentUsed ?? [],
      equipmentDraft: "",
      coverImage: loadedCase.coverImage
        ? {
            assetId: loadedCase.coverImage.assetId,
            url: loadedCase.coverImage.url,
          }
        : null,
      beforeImages: (loadedCase.beforeImages ?? []).map(image => ({
        assetId: image.assetId,
        url: image.url,
      })),
      afterImages: (loadedCase.afterImages ?? []).map(image => ({
        assetId: image.assetId,
        url: image.url,
      })),
      featured: Boolean(loadedCase.featured),
      homepageOrder: loadedCase.homepageOrder
        ? String(loadedCase.homepageOrder)
        : "",
      instagramUrl: loadedCase.instagramUrl ?? "",
      slug: loadedCase.slug ?? "",
    });
  }, [loadedCase]);

  const uploadImage = trpc.admin.cases.uploadImage.useMutation();

  const save = trpc.admin.cases.save.useMutation({
    onSuccess: async result => {
      toast.success(
        result.created ? "已發布！案例即刻喺網站見到。" : "已儲存修改。"
      );
      await utils.admin.cases.list.invalidate();
      navigate("/admin/cases");
    },
    onError: error => {
      toast.error(error.message || "儲存失敗，請再試一次。");
    },
  });

  const remove = trpc.admin.cases.remove.useMutation({
    onSuccess: async () => {
      toast.success("案例已刪除。");
      await utils.admin.cases.list.invalidate();
      navigate("/admin/cases");
    },
    onError: error => toast.error(error.message || "刪除失敗。"),
  });

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm(previous => ({ ...previous, [key]: value }));
    setErrors(previous => {
      if (!previous[key as string]) return previous;
      const next = { ...previous };
      delete next[key as string];
      return next;
    });
  }

  async function uploadToServer(file: File): Promise<ImageState> {
    const dataUrl = await compressImageToDataUrl(file);
    const result = await uploadImage.mutateAsync({
      dataUrl,
      filename: file.name,
    });
    return { assetId: result.assetId, url: result.url };
  }

  async function handleCoverFile(file: File) {
    setUploading("cover");
    try {
      const image = await uploadToServer(file);
      setField("coverImage", image);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "相片上載失敗，請再試。"
      );
    } finally {
      setUploading(null);
    }
  }

  async function handleExtraFiles(
    files: FileList,
    target: "beforeImages" | "afterImages"
  ) {
    const remaining = 10 - form[target].length;
    const picked = Array.from(files).slice(0, remaining);
    if (picked.length === 0) return;
    setUploading(target);
    for (const file of picked) {
      try {
        const image = await uploadToServer(file);
        setForm(previous => ({
          ...previous,
          [target]: [...previous[target], image],
        }));
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "相片上載失敗，請再試。"
        );
        break;
      }
    }
    setUploading(null);
  }

  function addEquipment() {
    const value = form.equipmentDraft.trim();
    if (!value) return;
    if (form.equipment.includes(value)) {
      setField("equipmentDraft", "");
      return;
    }
    if (form.equipment.length >= 10) {
      toast.error("最多 10 項設備。");
      return;
    }
    setField("equipment", [...form.equipment, value]);
    setField("equipmentDraft", "");
  }

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (form.title.trim().length < 4)
      next.title = "請輸入案例標題（最少 4 個字）";
    if (!form.district.trim()) next.district = "請填寫地區";
    if (!form.serviceType) next.serviceType = "請揀工程類型";
    if (!form.projectDate) next.projectDate = "請揀工程日期";
    else if (form.projectDate > todayInputValue())
      next.projectDate = "工程日期唔可以係將來";
    const summaryLength = form.summary.trim().length;
    if (summaryLength < 30) next.summary = "案例摘要最少 30 個字";
    else if (summaryLength > 240) next.summary = "案例摘要最多 240 個字";
    if (form.problem.trim().length < 10) next.problem = "請簡單講下現場問題";
    if (form.workPerformed.trim().length < 10)
      next.workPerformed = "請簡單講下點樣施工";
    if (form.result.trim().length < 5) next.result = "請簡單講下完成結果";
    if (!form.coverImage) next.coverImage = "請上載一張封面相片";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (save.isPending) return;
    if (!validate()) {
      toast.error("有啲資料未填好，請檢查紅色提示。");
      return;
    }
    if (!form.coverImage) return;
    save.mutate({
      ...(!isNew && idParam ? { id: idParam } : {}),
      title: form.title.trim(),
      district: form.district.trim(),
      serviceType:
        form.serviceType as (typeof CASE_SERVICE_TYPES)[number]["value"],
      projectDate: form.projectDate,
      summary: form.summary.trim(),
      problem: form.problem.trim(),
      workPerformed: form.workPerformed.trim(),
      result: form.result.trim(),
      arrivalMinutes: form.arrivalMinutes ? Number(form.arrivalMinutes) : null,
      durationMinutes: form.durationMinutes
        ? Number(form.durationMinutes)
        : null,
      equipmentUsed: form.equipment,
      coverImage: { assetId: form.coverImage.assetId },
      beforeImages: form.beforeImages.map(image => ({
        assetId: image.assetId,
      })),
      afterImages: form.afterImages.map(image => ({ assetId: image.assetId })),
      featured: form.featured,
      homepageOrder:
        form.featured && form.homepageOrder ? Number(form.homepageOrder) : null,
      instagramUrl: form.instagramUrl.trim() || undefined,
      slug: form.slug.trim() || undefined,
    });
  }

  if (!isNew && detail.isLoading) {
    return (
      <>
        <PageHead title="編輯工程案例" />
        <Card>
          <InlineSpinner label="攞緊案例資料…" />
        </Card>
      </>
    );
  }

  if (!isNew && detail.error) {
    return (
      <>
        <PageHead title="編輯工程案例" />
        <ErrorNote>
          {detail.error.message || "讀取案例失敗。"}
          <div style={{ marginTop: 10 }}>
            <Link href="/admin/cases" className="adm-btn adm-btn-sm">
              返去案例列表
            </Link>
          </div>
        </ErrorNote>
      </>
    );
  }

  const summaryLength = form.summary.trim().length;

  return (
    <form id="case-form" onSubmit={handleSubmit} noValidate>
      <PageHead
        title={isNew ? "新增工程案例" : "編輯工程案例"}
        description="跟住 1 → 2 → 3 填，大約 5 分鐘搞掂；儲存即刻上網站。"
        actions={
          !isNew && loadedCase ? (
            <>
              <a
                className="adm-btn"
                href={`/cases/${loadedCase.slug}`}
                target="_blank"
                rel="noreferrer"
              >
                <ExternalLink size={18} aria-hidden />
                喺網站睇
              </a>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <button type="button" className="adm-btn adm-btn-danger">
                    <Trash2 size={18} aria-hidden />
                    刪除
                  </button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>確定刪除呢個案例？</AlertDialogTitle>
                    <AlertDialogDescription>
                      「{loadedCase.title}」會由網站移除，刪除後無法復原。
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>取消</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => remove.mutate({ id: loadedCase.id })}
                    >
                      確定刪除
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </>
          ) : undefined
        }
      />

      {isNew ? (
        <div className="adm-notice" style={{ marginBottom: 16 }}>
          <Info size={18} style={{ flex: "none", marginTop: 2 }} />
          <span>
            建議影低「施工前」同「施工後」對比相；無客戶個人資料、無門牌先好上載。
          </span>
        </div>
      ) : null}

      {/* 1 基本資料 */}
      <Card className="adm-card-pad" padded={false}>
        <div className="adm-card-pad">
          <h2 className="adm-card-title">
            <span>1 · 基本資料</span>
            <span className="adm-hint" style={{ fontWeight: 500 }}>
              客人一眼睇到嘅資料
            </span>
          </h2>
          <div className="adm-form-grid">
            <FormField
              label="案例標題"
              span2
              error={errors.title}
              hint="例如「觀塘工廈食堂去水位嚴重淤塞」"
            >
              <input
                className="adm-input"
                value={form.title}
                onChange={event => setField("title", event.target.value)}
                placeholder="寫清楚邊度、咩問題"
                maxLength={100}
              />
            </FormField>

            <FormField
              label="地區"
              error={errors.district}
              hint="只寫地區，唔好寫門牌地址"
            >
              <input
                className="adm-input"
                value={form.district}
                onChange={event => setField("district", event.target.value)}
                placeholder="例如 觀塘、沙田"
                list="adm-districts"
                maxLength={50}
              />
              <datalist id="adm-districts">
                {HK_DISTRICTS.map(district => (
                  <option key={district} value={district} />
                ))}
              </datalist>
            </FormField>

            <FormField label="工程類型" error={errors.serviceType}>
              <select
                className="adm-input"
                value={form.serviceType}
                onChange={event => setField("serviceType", event.target.value)}
              >
                <option value="">請選擇…</option>
                {CASE_SERVICE_TYPES.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="工程日期" error={errors.projectDate}>
              <input
                className="adm-input"
                type="date"
                value={form.projectDate}
                max={todayInputValue()}
                onChange={event => setField("projectDate", event.target.value)}
              />
            </FormField>

            <FormField
              label="到達時間"
              optional="（可以唔填）"
              hint="由接電話到到場，幾多分鐘？"
            >
              <input
                className="adm-input"
                type="number"
                inputMode="numeric"
                min={1}
                max={1440}
                value={form.arrivalMinutes}
                onChange={event =>
                  setField("arrivalMinutes", event.target.value)
                }
                placeholder="例如 30"
              />
            </FormField>

            <FormField
              label="施工時間"
              optional="（可以唔填）"
              hint="實際做咗幾耐？"
            >
              <input
                className="adm-input"
                type="number"
                inputMode="numeric"
                min={1}
                max={10080}
                value={form.durationMinutes}
                onChange={event =>
                  setField("durationMinutes", event.target.value)
                }
                placeholder="例如 120"
              />
            </FormField>
          </div>
        </div>
      </Card>

      {/* 2 案例內容 */}
      <Card className="adm-card-pad" padded={false}>
        <div className="adm-card-pad" style={{ paddingTop: 26 }}>
          <h2 className="adm-card-title">
            <span>2 · 案例內容</span>
            <span className="adm-hint" style={{ fontWeight: 500 }}>
              用口語寫就得，唔使好文縐縐
            </span>
          </h2>
          <div style={{ display: "grid", gap: 20 }}>
            <FormField
              label="案例摘要"
              error={errors.summary}
              hint={`會顯示喺案例列表。而家 ${summaryLength} 個字（最少 30，最多 240）`}
            >
              <textarea
                className="adm-input"
                rows={3}
                value={form.summary}
                onChange={event => setField("summary", event.target.value)}
                placeholder="一句講清楚：邊度、咩問題、點樣解決、搞掂咗。"
                maxLength={240}
              />
            </FormField>

            <FormField
              label="現場問題"
              error={errors.problem}
              hint="客人打嚟時遇到咩情況？"
            >
              <textarea
                className="adm-input"
                rows={4}
                value={form.problem}
                onChange={event => setField("problem", event.target.value)}
                placeholder="例如：廚房去水位倒灌，污水浸出廳，業主話試過通渠水都唔得。"
                maxLength={1000}
              />
            </FormField>

            <FormField
              label="施工內容"
              error={errors.workPerformed}
              hint="用咗咩方法、咩設備？"
            >
              <textarea
                className="adm-input"
                rows={5}
                value={form.workPerformed}
                onChange={event =>
                  setField("workPerformed", event.target.value)
                }
                placeholder="例如：先拆開隔氣檢查，再用高壓水槍由天台疏通，最後用 CCTV 照喉覆檢。"
                maxLength={2000}
              />
            </FormField>

            <FormField
              label="完成結果"
              error={errors.result}
              hint="例如放水測試、CCTV 覆檢結果"
            >
              <textarea
                className="adm-input"
                rows={4}
                value={form.result}
                onChange={event => setField("result", event.target.value)}
                placeholder="例如：放水測試暢順，喉管回復正常，客人滿意。"
                maxLength={1000}
              />
            </FormField>

            <FormField
              label="使用設備"
              optional="（可以唔填）"
              hint="打一項撳 Enter 加入，例如「高壓水槍」"
            >
              <div style={{ display: "flex", gap: 8 }}>
                <input
                  className="adm-input"
                  value={form.equipmentDraft}
                  onChange={event =>
                    setField("equipmentDraft", event.target.value)
                  }
                  onKeyDown={event => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      addEquipment();
                    }
                  }}
                  placeholder="例如 高壓水槍、CCTV 照喉機"
                  maxLength={80}
                />
                <button
                  type="button"
                  className="adm-btn"
                  onClick={addEquipment}
                  style={{ flex: "none" }}
                >
                  <Plus size={18} aria-hidden />
                  加入
                </button>
              </div>
              {form.equipment.length > 0 ? (
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 8,
                    marginTop: 4,
                  }}
                >
                  {form.equipment.map(item => (
                    <span key={item} className="adm-chip" data-tone="grey">
                      {item}
                      <button
                        type="button"
                        onClick={() =>
                          setField(
                            "equipment",
                            form.equipment.filter(entry => entry !== item)
                          )
                        }
                        aria-label={`移除 ${item}`}
                        style={{
                          border: 0,
                          background: "transparent",
                          cursor: "pointer",
                          color: "inherit",
                          padding: 0,
                          display: "inline-flex",
                        }}
                      >
                        <X size={13} />
                      </button>
                    </span>
                  ))}
                </div>
              ) : null}
            </FormField>
          </div>
        </div>
      </Card>

      {/* 3 相片 */}
      <Card className="adm-card-pad" padded={false}>
        <div className="adm-card-pad" style={{ paddingTop: 26 }}>
          <h2 className="adm-card-title">
            <span>3 · 工程相片</span>
            <span className="adm-hint" style={{ fontWeight: 500 }}>
              手機揀相就得，系統會自動壓縮
            </span>
          </h2>

          <FormField
            label="封面相片"
            error={errors.coverImage}
            hint="客人喺案例列表第一眼見到嘅相；揀最有代表性嗰張"
          >
            {form.coverImage ? (
              <div className="adm-upload-preview">
                <img src={form.coverImage.url} alt="封面預覽" />
                {uploading === "cover" ? (
                  <div className="adm-upload-busy">
                    <InlineSpinner label="上載緊…" />
                  </div>
                ) : null}
                <div className="adm-upload-actions">
                  <label
                    className="adm-btn adm-btn-sm"
                    style={{ cursor: "pointer" }}
                  >
                    更換
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={event => {
                        const file = event.target.files?.[0];
                        if (file) void handleCoverFile(file);
                        event.target.value = "";
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    className="adm-btn adm-btn-sm"
                    onClick={() => setField("coverImage", null)}
                  >
                    移除
                  </button>
                </div>
              </div>
            ) : (
              <label className="adm-drop" style={{ cursor: "pointer" }}>
                {uploading === "cover" ? (
                  <InlineSpinner label="上載緊…" />
                ) : (
                  <>
                    <UploadCloud size={30} strokeWidth={1.5} aria-hidden />
                    <strong>撳呢度揀封面相片</strong>
                    <span>JPG／PNG，手機影嘅原相都收</span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={event => {
                    const file = event.target.files?.[0];
                    if (file) void handleCoverFile(file);
                    event.target.value = "";
                  }}
                />
              </label>
            )}
          </FormField>

          <div style={{ display: "grid", gap: 20, marginTop: 22 }}>
            <ImageCollection
              label="施工前相片"
              hint="最多 10 張，可以唔加"
              images={form.beforeImages}
              busy={uploading === "beforeImages"}
              onAdd={files => void handleExtraFiles(files, "beforeImages")}
              onRemove={index =>
                setField(
                  "beforeImages",
                  form.beforeImages.filter((_, i) => i !== index)
                )
              }
            />
            <ImageCollection
              label="施工後相片"
              hint="最多 10 張，可以唔加"
              images={form.afterImages}
              busy={uploading === "afterImages"}
              onAdd={files => void handleExtraFiles(files, "afterImages")}
              onRemove={index =>
                setField(
                  "afterImages",
                  form.afterImages.filter((_, i) => i !== index)
                )
              }
            />
          </div>
        </div>
      </Card>

      {/* 4 發布設定 */}
      <Card className="adm-card-pad" padded={false}>
        <div className="adm-card-pad" style={{ paddingTop: 26 }}>
          <h2 className="adm-card-title">
            <span>4 · 發布設定</span>
            <span className="adm-hint" style={{ fontWeight: 500 }}>
              唔肯定就照預設
            </span>
          </h2>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 16,
              padding: "14px 16px",
              border: "1px solid var(--adm-line)",
              borderRadius: 12,
            }}
          >
            <div>
              <div style={{ fontWeight: 700 }}>放上首頁「精選案例」</div>
              <div className="adm-hint">想首頁都見到呢個案例，就撳開佢。</div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={form.featured}
              aria-label="放上首頁精選案例"
              onClick={() => setField("featured", !form.featured)}
              style={{
                flex: "none",
                width: 58,
                height: 32,
                borderRadius: 999,
                border: 0,
                cursor: "pointer",
                background: form.featured ? "var(--adm-blue)" : "#c9d6e4",
                position: "relative",
                transition: "background 160ms ease",
              }}
            >
              <span
                style={{
                  position: "absolute",
                  top: 3,
                  left: form.featured ? 29 : 3,
                  width: 26,
                  height: 26,
                  borderRadius: 999,
                  background: "#fff",
                  boxShadow: "0 2px 6px rgba(11,19,43,0.25)",
                  transition: "left 160ms ease",
                }}
              />
            </button>
          </div>

          {form.featured ? (
            <div className="adm-form-grid" style={{ marginTop: 18 }}>
              <FormField
                label="首頁顯示次序"
                optional="（可以唔填）"
                hint="數字越細越前；留空就會排最後"
              >
                <input
                  className="adm-input"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={20}
                  value={form.homepageOrder}
                  onChange={event =>
                    setField("homepageOrder", event.target.value)
                  }
                  placeholder="例如 1"
                />
              </FormField>
            </div>
          ) : null}

          <div className="adm-form-grid" style={{ marginTop: 18 }}>
            <FormField
              label="Instagram 貼文連結"
              optional="（可以唔填）"
              hint="如果呢個案例有出 IG post，貼條連結入嚟"
            >
              <input
                className="adm-input"
                type="url"
                value={form.instagramUrl}
                onChange={event => setField("instagramUrl", event.target.value)}
                placeholder="https://www.instagram.com/p/…"
              />
            </FormField>
          </div>

          <details style={{ marginTop: 20 }}>
            <summary
              style={{
                cursor: "pointer",
                fontWeight: 700,
                color: "var(--adm-ink-soft)",
                fontSize: "0.95rem",
              }}
            >
              進階：自訂網址簡稱
            </summary>
            <div style={{ marginTop: 12 }}>
              <FormField
                label="網址簡稱"
                hint="一般留空就得，系統會自動產生。只可以用英文小寫、數字同連字號。"
              >
                <input
                  className="adm-input"
                  value={form.slug}
                  onChange={event => setField("slug", event.target.value)}
                  placeholder="例如 kwun-tong-kitchen-drain"
                  maxLength={96}
                />
              </FormField>
            </div>
          </details>
        </div>
      </Card>

      {save.error ? (
        <div style={{ marginTop: 16 }}>
          <ErrorNote>{save.error.message}</ErrorNote>
        </div>
      ) : null}

      <div className="adm-savebar">
        <Link href="/admin/cases" className="adm-btn adm-btn-ghost">
          取消
        </Link>
        <button
          type="submit"
          className="adm-btn adm-btn-primary"
          disabled={save.isPending || Boolean(uploading)}
          style={{ minWidth: 180 }}
        >
          {save.isPending ? (
            <InlineSpinner label="儲存緊…" />
          ) : isNew ? (
            "儲存並發布上網站"
          ) : (
            "儲存修改"
          )}
        </button>
      </div>
    </form>
  );
}

function ImageCollection({
  label,
  hint,
  images,
  busy,
  onAdd,
  onRemove,
}: {
  label: string;
  hint: string;
  images: ImageState[];
  busy: boolean;
  onAdd: (files: FileList) => void;
  onRemove: (index: number) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div className="adm-field">
      <span className="adm-label">
        {label}
        <small>{hint}</small>
      </span>
      <div className="adm-thumbgrid">
        {images.map((image, index) => (
          <div key={`${image.assetId}-${index}`} className="adm-thumb">
            <img src={image.url} alt={`${label} ${index + 1}`} />
            <button
              type="button"
              className="adm-thumb-remove"
              onClick={() => onRemove(index)}
              aria-label={`移除第 ${index + 1} 張${label}`}
            >
              <X size={15} />
            </button>
          </div>
        ))}
        {images.length < 10 ? (
          <button
            type="button"
            className="adm-addthumb"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
          >
            {busy ? (
              <InlineSpinner />
            ) : (
              <>
                <ImagePlus size={22} strokeWidth={1.6} aria-hidden />
                {images.length === 0 ? "加相片" : "再加"}
              </>
            )}
          </button>
        ) : null}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={event => {
          if (event.target.files?.length) onAdd(event.target.files);
          event.target.value = "";
        }}
      />
    </div>
  );
}
