import { STARTING_PRICE_LABEL } from "../../../shared/pricing";

export const QUOTATION_GUIDE_UPDATED = "2026-12-30";
export const QUOTATION_GUIDE_TITLE =
  "通渠價錢 HK$300 起｜上門檢查、拆裝及試水收費｜通渠熊";
export const QUOTATION_GUIDE_DESCRIPTION = `香港通渠收費 ${STARTING_PRICE_LABEL}。按坐廁、鋅盤、主渠及高壓清洗比較報價，了解檢查後唔做、未能疏通或中途要加做工序點計。`;

/** Confirmed starting quote only; no unverified package inclusions or price ranges. */
export const QUOTATION_ANSWERS = [
  {
    id: "quote-context",
    question: "通渠幾錢起？起步價是否就是最終收費？",
    answer: `通渠熊全線通渠服務 ${STARTING_PRICE_LABEL}，實際總額要視乎現場工序。請先核對上門檢查、拆裝、設備同試水費用，確認總額先動工。`,
  },
  {
    id: "kitchen-sink-quote",
    question: "廚房鋅盤通渠幾錢？拆隔氣是否另外收費？",
    answer: `通渠熊全線通渠服務報價 ${STARTING_PRICE_LABEL}，廚房鋅盤亦適用。實際總額按堵塞位置、可用入口及拆裝需要釐定。請師傅在動工前逐項說明拆隔氣、疏通及完工試水的收費，再確認總額。`,
  },
  {
    id: "quote-photos",
    question: "傳相片得到的初步估價，與現場報價有甚麼分別？",
    answer:
      "相片可協助了解受影響位置、可見接駁及進場條件，但未必看得到隱藏管段或堵塞物。初步估價供了解安排，最終處理範圍、拆裝需要與總收費仍在現場檢查後、動工前確認。",
  },
  {
    id: "quote-tools",
    question: "機械通渠、高壓洗渠及 CCTV 照渠是否同一項收費？",
    answer:
      "三者工作目的不同，不能假設一次報價全部包括。機械疏通處理合適的局部堵塞；高壓清洗按管段、入口及排污條件評估；CCTV 是影像檢查，並不等於疏通。報價時應逐項確認所需方法與交付內容。",
  },
  {
    id: "quote-inclusions",
    question: "通渠費用點計？上門檢查後唔做，或者通唔到，會唔會收費？",
    answer:
      "視乎預約前確認嘅收費條款。先問清上門檢查有冇收費、檢查後唔接受報價要付幾多，以及同意動工後檢查費會唔會計入總額。如果已動工但未能疏通，再按事前確認嘅報價，核對已完成嘅檢查或獨立工序點計。可以請對方喺 WhatsApp 分開寫明兩種情況嘅收費，方便核對。",
  },
  {
    id: "quote-extra-work",
    question: "通渠做到一半要加價，應該點確認？",
    answer:
      "先請師傅寫明原報價、要加做嘅工序同費用，以及更新後嘅總額，確認後先做追加工序。例如原本報價只包拆洗鋅盤隔氣，拆開先發現牆內支喉都要通，就問清楚原有項目會唔會照計、支喉疏通另加幾多，同埋會喺邊度試水。如果暫時唔加做，先核對已完成工序點收費，同埋鋅盤可唔可以恢復使用。",
  },
  {
    id: "quote-multiple-drains",
    question: "兩個去水位一齊塞，通渠收費係咪計兩次？",
    answer:
      "要先查清兩個去水位係各自堵塞，定係接駁到同一段淤塞嘅喉管，先可以確認係一項定分開報價。例如鋅盤同地渠一齊去水慢，請師傅列明要處理邊段喉、報價包邊個位置，同埋完工會喺邊個去水位試水。如果涉及大廈共用渠，先通知管理處協調入口同進場安排。",
  },
];

export const QUOTATION_SCOPES = [
  {
    slug: "toilet-unblocking",
    name: "坐廁",
    title: "坐廁塞咗，要拆先通到點計？",
    detail:
      "先問可唔可以由現有入口疏通。如果要拆坐廁，確認報價包唔包重新安裝、密封同沖水試漏。",
    href: "/services/toilet-unblocking#service-answer-7",
    label: "核對拆坐廁嘅報價項目",
  },
  {
    slug: "kitchen-sink-unblocking",
    name: "廚房鋅盤",
    title: "洗完隔氣仍然積水，通入牆喉要加幾多？",
    detail:
      "請師傅分開列出清洗隔氣同疏通牆內支喉嘅費用。如果要做齊兩項，問清楚總額同埋包唔包裝返喉件、注水試漏。",
    href: "/services/kitchen-sink-unblocking#service-answer-4",
    label: "鋅盤問價要影邊度？",
  },
  {
    slug: "bathroom-drain-unblocking",
    name: "浴室去水",
    title: "洗手盆同地台都積水，要計兩個去水位？",
    detail:
      "先查清兩個去水位有冇共用支喉。問清楚報價按喉段定按位置計，拆裝洗手盆隔氣同兩邊試水又點計。",
    href: "/services/bathroom-drain-unblocking#service-answer-8",
    label: "睇洗手盆疏通同拆隔氣點報價",
  },
  {
    slug: "sewage-backflow",
    name: "污水倒灌",
    title: "半夜有污水湧出，上門前要確認咩費用？",
    detail:
      "先停用受影響設備。向通渠公司問清夜間上門同檢查費，若要由管理處開放公用渠口，再確認等候或另約時間會唔會收費。",
    href: "/services/sewage-backflow#service-answer-2",
    label: "分辨單位支喉同大廈主渠倒灌",
  },
  {
    slug: "high-pressure-jetting",
    name: "高壓通渠",
    title: "兩份高壓通渠報價，點樣比較？",
    detail:
      "用同一段渠嘅起點同終點格價，再問清設備搬運、供水、清泥沙同試水點計。要用公用水源或通道，先同管理處確認安排。",
    href: "/services/high-pressure-jetting#service-answer-4",
    label: "查看高壓通渠收費及報價項目",
  },
  {
    slug: "cctv-drain-inspection",
    name: "CCTV 照渠",
    title: "照渠報價包唔包影片同報告？",
    detail:
      "先講明要檢查邊段喉、需要影片、截圖定書面報告。若喉管塞實令鏡頭過唔到，再問清先疏通、再拍攝同交付報告嘅分項費用。",
    href: "/services/cctv-drain-inspection#service-answer-4",
    label: "了解照渠與影像交付",
  },
  {
    slug: "main-drain-manhole",
    name: "主渠沙井",
    title: "主渠涉及幾個沙井，報價要寫低咩？",
    detail:
      "請管理處指出可用入口，列明要疏通邊兩個沙井之間嘅喉段。核對清走沉積物、搬運同完工試水費用，唔好自行開井或入井。",
    href: "/services/main-drain-manhole#service-answer-4",
    label: "準備主渠同沙井嘅現場資料",
  },
  {
    slug: "grease-trap-cleaning",
    name: "隔油池",
    title: "清理隔油池同廚房去水喉，要分開報價嗎？",
    detail:
      "問清楚池內油垢、池底沉積物同廢物運走有冇包括在內。如果要疏通出口以外嘅喉管，請列明額外喉段、費用同廚房需要停水幾耐。",
    href: "/services/grease-trap-cleaning#service-answer-3",
    label: "核對隔油池清理所需資料",
  },
];

export function quoteScopeLink(slug: string) {
  return `/guide#scope-${slug}`;
}
