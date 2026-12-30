import { ArrowRight, ChevronDown } from "lucide-react";
import { Link } from "wouter";
import { useEffect, useRef } from "react";

import { STARTING_PRICE_ANSWER } from "../../../shared/pricing";

const FAQ_ITEMS = [
  {
    question: "香港通渠公司點報價？通渠熊幾錢起？",
    answer: STARTING_PRICE_ANSWER,
  },
  {
    question: "搵通渠公司報價，要提供甚麼資料？",
    answer:
      "講低地區、邊度塞、幾時開始，同埋其他去水位有冇受影響。例如：「你好，觀塘住宅，廚房鋅盤去水慢咗三日，地渠正常。上門檢查幾錢？報價包唔包拆洗隔氣、重新接駁同試水？」如有倒灌，先停用受影響嘅設備，傳已有相片或短片，唔好再放水拍片。",
  },
  {
    scopeLink: true,
    question: "睇通渠公司推介時，應該比較甚麼？",
    answer:
      "先用同一個堵塞位置比較報價，問清上門檢查、拆裝同完工試水有冇包。例如鋅盤去水慢，可以問報價只包清理隔氣，定連牆內支渠都包。睇相似案例時，留意有冇交代處理位置同試水結果。如果經平台或朋友介紹，預約前問清楚邊間公司實際上門、由邊個收款同開收據，以及完工後有問題要搵邊個。",
  },
  {
    question: "通渠後很快再塞，應該怎樣處理？",
    answer:
      "如果短時間內再次淤塞，應保留現場資料並說明上次處理位置。團隊會按情況評估是否需要檢查較長管段、隔油設施或安排 CCTV 照喉。",
  },
  {
    question: "24小時通渠，可以夜間或假日查詢嗎？",
    answer:
      "可以。通渠熊的電話及 WhatsApp 24 小時接受通渠查詢，包括夜間及假日。實際上門時間會按地區、交通、人手及設備供應確認，夜間查詢請先提供地區、積水或倒灌位置及可進場時間；水位上升時先停用，毋須反覆試水拍片。",
  },
  {
    question: "塞渠一定要用高壓洗渠，或者先做 CCTV 照渠嗎？",
    answer:
      "唔一定。只係廚房鋅盤去水慢，可以先檢查隔氣同支喉。主渠反覆積油，師傅確認喉管狀況同排污出口合適，先考慮高壓清洗。懷疑喉管破裂或接駁移位，可以用 CCTV 睇清楚管內情況。照渠只係檢查，唔會清走堵塞物。",
  },
  {
    question: "已經用過通渠水，仲可唔可以搵師傅？",
    answer:
      "可以查詢，但請先停止加入其他藥劑，並告知產品名稱、使用時間與倒入位置；可保留包裝相片供了解。不要混入漂白水、酸性清潔劑，亦不要再用泵加壓令液體濺出。師傅需要了解殘留藥劑，才可評估安全處理安排。",
  },
  {
    question: "洗衣機排水時地台冒水，係咪洗衣機壞咗？",
    answer:
      "未必。排水時其他去水口冒水，可能與接駁或共用支渠不暢有關，亦要排查設備本身的問題。先停用受影響設備，記下冒水位置，以及鋅盤或浴室是否同時去水慢；不用為了拍片再次放水，已有相片及情況描述亦可先查詢。",
  },
  {
    question: "通渠通常要做幾耐？會唔會影響營業？",
    answer:
      "通渠需時要視乎堵塞範圍、施工入口同有冇需要拆裝。食肆或商舖可先提供營業時段，動工前請師傅確認邊啲設備要暫停用水。例如廚房鋅盤塞咗，可以問洗碗機有冇接駁同一段渠、施工期間能否照用。完工後先試水，再確認受影響嘅設備幾時可以恢復使用。",
  },
  {
    question: "點樣確認通渠完成？",
    answer:
      "應按已確認的工作範圍測試相關去水位，觀察排水、水位及是否仍有倒灌；若涉及拆裝，也要檢查接駁位置。當次測試反映該次觀察到的情況，不等於保證所有隱藏管段或日後使用都不會再有問題。",
  },
] as const;

export default function DrainHomeFaq() {
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    const openAnswer = () => {
      const target = document.getElementById(window.location.hash.slice(1));
      if (
        !(target instanceof HTMLDetailsElement) ||
        !section.current?.contains(target)
      )
        return;
      target.open = true;
      requestAnimationFrame(() =>
        target.scrollIntoView({ behavior: "instant", block: "start" })
      );
    };
    openAnswer();
    window.addEventListener("hashchange", openAnswer);
    return () => window.removeEventListener("hashchange", openAnswer);
  }, []);
  return (
    <section
      ref={section}
      className="db-home-faq"
      aria-labelledby="home-faq-heading"
      data-pr20-section="faq"
    >
      <div className="db-container">
        <div className="db-home-faq__layout">
          <div className="db-home-faq__intro">
            <h2 id="home-faq-heading">通渠常見問題</h2>
            <Link href="/faq" className="db-home-faq__all-link">
              查看全部常見問題
              <ArrowRight aria-hidden="true" />
            </Link>
          </div>

          <div className="db-home-faq__list">
            {FAQ_ITEMS.map((item, index) => (
              <details key={item.question} id={`home-answer-${index + 1}`}>
                <summary>
                  <span>{item.question}</span>
                  <ChevronDown aria-hidden="true" />
                </summary>
                <p>{item.answer}</p>
                {"scopeLink" in item ? (
                  <nav className="home-faq-links" aria-label="按工序格價">
                    <Link href="/guide#quote-scope-heading">
                      按八類通渠服務核對報價
                    </Link>
                  </nav>
                ) : null}
                {item === FAQ_ITEMS[5] ? (
                  <nav className="home-faq-links" aria-label="高壓通渠報價">
                    <a href="/services/high-pressure-jetting#service-answer-4">
                      高壓通渠點收費？照渠會唔會另計？
                    </a>
                  </nav>
                ) : null}
                {item === FAQ_ITEMS[8] ? (
                  <nav className="home-faq-links" aria-label="食肆通渠安排">
                    <Link href="/customers/restaurants">
                      食肆通渠：查看進場及查詢準備
                    </Link>
                  </nav>
                ) : null}
                {item === FAQ_ITEMS[1] ? (
                  <nav className="home-faq-links" aria-label="通渠報價準備">
                    <a href="/guide#quote-confirm-heading">
                      睇上門前嘅通渠收費核對清單
                    </a>
                  </nav>
                ) : null}
                {item === FAQ_ITEMS[2] ? (
                  <nav
                    className="home-faq-links"
                    aria-label="通渠公司推介比較資料"
                  >
                    <Link href="/blog/choosing-professional-drain-company#blog-answer-7">
                      經平台搵通渠公司：核對上門、收款同跟進
                    </Link>
                  </nav>
                ) : null}
                {item === FAQ_ITEMS[0] ? (
                  <nav
                    className="home-faq-links"
                    aria-label="通渠收費及安排資料"
                  >
                    <Link href="/blog/hong-kong-drain-cleaning-price-guide">
                      了解通渠收費因素
                    </Link>
                    <Link href="/service-process">查看上門處理流程</Link>
                  </nav>
                ) : null}
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export { FAQ_ITEMS };
