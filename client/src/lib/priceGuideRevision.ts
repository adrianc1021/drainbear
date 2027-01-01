import { STARTING_PRICE_LINE } from "../../../shared/pricing";
import type { BlogPost } from "./blogData";

/** Website editorial revision: replaces the old market-price/fee-policy draft. */
export const PRICE_GUIDE_REVISION: BlogPost = {
  slug: "hong-kong-drain-cleaning-price-guide",
  title: "通渠價錢點比較？上門檢查費、拆裝同試水點計",
  category: "通渠迷思",
  date: "2026-08-10",
  updatedAt: "2027-01-01",
  readMins: 4,
  authorName: "通渠熊編輯團隊",
  reviewerName: "",
  excerpt: `兩份通渠報價，一份寫「動工後減返檢查費」，另一份寫「上門另計」，埋單差幾多？用鋅盤、坐廁同高壓洗渠做例子，逐項核對工序同總額。通渠熊${STARTING_PRICE_LINE}。`,
  keywords: ["通渠價錢", "上門檢查費", "通渠報價"],
  coverImage: {
    url: "/images/blog/choosing-professional-drain-company.webp",
    srcSet:
      "/images/blog/choosing-professional-drain-company-640.webp 640w, /images/blog/choosing-professional-drain-company.webp 1200w",
    alt: "AI 紙藝插圖：通渠熊師傅與住戶對照施工資料清單",
    width: 1200,
    height: 676,
  },
  sections: [
    {
      type: "p",
      text: `比較通渠價錢，先請兩間公司按同一段喉、同一套工序寫低連上門費嘅總額。通渠熊${STARTING_PRICE_LINE}，師傅到場檢查後會報實際總額，你確認先動工。`,
      link: {
        label: "按去水位核對報價包咩工序",
        href: "/guide#quote-scope-heading",
      },
    },
    { type: "h2", text: "一份報價話動工後減返檢查費，另一份話另計，點格價？" },
    {
      type: "p",
      text: "假設兩份鋅盤報價都包拆洗隔氣、裝返同放水試漏，疏通費亦一樣。分別在於點計上門檢查費。",
    },
    {
      type: "list",
      items: [
        "第一間公司寫明動工後全數減返檢查費。假如你已經畀咗檢查費，完工只需補返疏通費嘅差額。",
        "第二間公司寫明檢查費另計。連埋之前畀嘅檢查費，今次總支出就係檢查費加疏通費。",
      ],
    },
    {
      type: "p",
      text: "呢個例子入面，第二間公司嘅總收費會多咗一筆檢查費。如果師傅檢查後發現塞喺牆內支喉，就要先問清楚通埋嗰段喉嘅新總額，先至可以再比較。",
      link: {
        label: "檢查後唔做，或者動工後通唔到，點計費？",
        href: "/guide#quote-inclusions",
      },
    },
    { type: "h2", text: "LIHKG 上嘅通渠收費可以點參考？" },
    {
      type: "p",
      text: "先睇發文日期同實際做過咩。例如兩個帖都寫「通廁所」，一個由坐廁入口夾走異物，另一個要拆坐廁、裝返、密封同試漏。單睇埋單金額，分唔出邊間平。見到只寫價錢嘅分享，可以問樓主有冇拆裝、上門費包唔包喺入面。",
    },
    { type: "h2", text: "哪些現場資料會影響報價？" },
    {
      type: "list",
      items: [
        "堵塞範圍：只有一個去水位，還是多個位置或單位同時異常。",
        "可用入口：喉口能否接近，有沒有固定設備、狹窄櫃底或需要協調的共用位置。",
        "處理目的：局部疏通、清理管段積垢，還是檢查反覆出現的問題。",
        "施工條件：工具搬運、門禁、可配合時段及現場保護。",
      ],
    },
    { type: "h2", text: "坐廁、鋅盤及主渠，評估重點不同" },
    {
      type: "list",
      items: [
        "坐廁：是否有硬物掉入、水位有沒有升高，以及現有入口能否處理。是否拆卸，要經檢查確認。",
        "鋅盤：櫃底接駁、隔氣和其他相連設備；先拍全景，不用自行拆喉。",
        "浴室：企缸、浴缸與地台去水是否同時變慢，清走表面頭髮後有沒有改善。",
        "主渠及沙井：受影響單位、可用入口與配合試水的位置，由管理處或現場負責人協調。",
      ],
    },
    { type: "h2", text: "高壓洗渠報價要對清楚邊段喉？" },
    {
      type: "p",
      text: "局部疏通主要打通堵塞位置，高壓洗渠可以清理一段喉內嘅油垢或泥沙。收到高壓洗渠報價，可以直接問：「由邊個檢查口入？洗到邊個位置？清出嚟嘅泥沙邊個處理？完工喺邊度放水驗收？」如果兩份報價所包嘅管段唔同，就要先對清範圍。",
      link: { label: "高壓洗渠報價及現場要求", href: "/services/high-pressure-jetting" },
    },
    { type: "h2", text: "相片可以先了解甚麼？" },
    {
      type: "p",
      text: "相片有助了解位置、積水和進場條件；隱藏管段與堵塞物仍可能需要檢查。查詢時先提供地區、受影響位置及安全拍攝的畫面，並說明有沒有用過通渠水。已經倒灌或水位很高，不用再開水測試來拍片。",
    },
    { type: "h2", text: "確認處理後，保留哪些交代？" },
    {
      type: "p",
      text: "記下這次處理的去水位、採用方法和試水觀察。若仍有未檢查管段或需後續跟進，亦請團隊交代。一次水位回落不代表所有管道已檢查；施工片段與完工測試要分開看。",
    },
    {
      type: "tip",
      text: "可以直接咁問師傅：「如果我決定做，之前畀咗嘅檢查費減得返幾多？連埋拆裝同試水，今次總共幾多錢？減去已付款項，完工仲要畀幾多？」",
    },
  ],
  resourceLinks: [
    { label: "準備相片與查詢資料", href: "/guide" },
    { label: "按堵塞位置找服務", href: "/services" },
    { label: "上門與處理流程", href: "/service-process" },
    { label: "返回通渠熊首頁，了解香港通渠服務", href: "/" },
  ],
  relatedSlugs: [
    "choosing-professional-drain-company",
    "drain-company-reviews-red-flags",
    "drain-service-completion-checklist",
  ],
  faqs: [
    {
      question: "通渠價錢可以按一張相片確定嗎？",
      answer:
        "單靠相片未必可以確定總額。相片睇到積水同喉管入口，但牆內邊段喉塞咗、需唔需要拆裝，要等師傅檢查後先確認。",
    },
    {
      question: "可以直接用 LIHKG 分享嘅通渠價錢格價嗎？",
      answer:
        "只可作參考。先對清楚報價日期、堵塞位置同施工方法，再睇有冇包括上門、拆裝同試水。資料唔齊，就請師傅按現場要做嘅工序另報總額。",
    },
    {
      question: "問通渠報價，最先要提供咩資料？",
      answer:
        "先講地區、邊個去水位塞、幾時開始，同埋有冇倒灌或用過通渠水。安全情況下可以影埋去水口同喉管入口，唔使為咗拍片再放水。",
    },
    {
      question: "已經畀咗上門檢查費，完工仲要畀幾多？",
      answer:
        "先問清楚報價有冇包檢查費。如果動工後可以全數減返，尾數就係疏通費減去已付嘅檢查費。如果檢查費另計而你已經畀咗，完工就畀疏通費，唔使再畀一次檢查費。請師傅寫低總額、已付金額同尾數。",
    },
  ],
};
