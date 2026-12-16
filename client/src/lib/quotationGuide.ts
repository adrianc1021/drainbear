import { STARTING_PRICE_LABEL } from "../../../shared/pricing";

export const QUOTATION_GUIDE_UPDATED = "2026-12-10";
export const QUOTATION_GUIDE_TITLE =
  "通渠收費及報價 HK$300 起｜工序、拆裝與費用確認｜通渠熊";
export const QUOTATION_GUIDE_DESCRIPTION =
  `通渠服務 ${STARTING_PRICE_LABEL}。預約前核對上門檢查費，問清檢查後唔做或未能疏通點計。動工前再確認總額包唔包拆裝同完工試水。`;

/** Confirmed starting quote only; no unverified package inclusions or price ranges. */
export const QUOTATION_ANSWERS = [
  {
    id: "quote-context",
    question: "通渠幾錢起？起步價是否就是最終收費？",
    answer: `通渠熊全線通渠服務 ${STARTING_PRICE_LABEL}。起步價不是每宗工程的固定總價，也不代表包括所有檢查、拆裝或設備。先提供地區、受影響位置及相片；師傅現場檢查後說明工序與總收費，雙方確認才動工。`,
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
    title: "坐廁、鋅盤及浴室疏通",
    detail:
      "說明受影響設備及其他去水位是否正常，確認處理哪個位置、可用入口、是否拆裝及完工試水範圍。",
    href: "/services",
    label: "按淤塞位置查看服務",
  },
  {
    title: "主渠及高壓通渠報價",
    detail:
      "格價時，先請兩間公司按同一段渠列明起點、終點同清洗範圍，再問總額有冇包括設備搬運、供水、清走泥沙同完工試水。如果要用公用水源或經共用通道搬工具，先同管理處確認由邊個安排，並問清有冇額外費用。",
    href: "/services/high-pressure-jetting#service-answer-4",
    label: "查看高壓通渠收費及報價項目",
  },
  {
    title: "CCTV 照渠檢查",
    detail:
      "確認可進入的檢查口、檢查管段、是否需先疏通，以及影片、截圖或書面報告的交付安排。檢查與疏通分開確認。",
    href: "/services/cctv-drain-inspection",
    label: "了解照渠與影像交付",
  },
];
