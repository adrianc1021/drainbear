/** Business owner confirmed all service starting quotes on 2026-10-16. */
export const STARTING_PRICE_HKD = 300;
export const STARTING_PRICE_LABEL = "HK$300 起";
export const STARTING_PRICE_LINE = "全線通渠服務 HK$300 起";
export const STARTING_PRICE_ANSWER =
  "通渠熊全線通渠服務 HK$300 起報價。總額視乎堵塞位置、所需工具同拆裝工序。師傅到場檢查後會列明工序同收費，你確認先動工。";
/** Minimum quote, never a fixed total for every job. */
export const SERVICE_PRICE_SPECIFICATION = {
  "@type": "PriceSpecification",
  minPrice: STARTING_PRICE_HKD,
  priceCurrency: "HKD",
};
