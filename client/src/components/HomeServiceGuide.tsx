import SectionIllustration from "@/components/SectionIllustration";
import AnimatedDisclosure from "./AnimatedDisclosure";
import ServiceScenePhoto from "./ServiceScenePhoto";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { STARTING_PRICE_LINE } from "../../../shared/pricing";

const TOPICS = [
  ["home-blockage-signs", "塞渠症狀"],
  ["home-customer-needs", "不同場所"],
  ["home-pricing-detail", "收費點計"],
  ["home-visit-preparation", "上門前準備"],
  ["home-drain-care", "日常保養"],
  ["home-service-coverage", "服務地區"],
] as const;

const PROBLEMS = [
  {
    title: "沖廁後水位升高",
    text: "先停用坐廁，避免再沖水令污水溢出。唔好用金屬棒捅喉。用過通渠水就唔好再用泵，以免藥液濺出。",
    detail:
      "有冇濕紙巾或硬物跌入坐廁？地台或洗手盆有冇倒灌？講明情況，方便師傅判斷要檢查坐廁、支喉定共用渠。拆裝前先確認範圍。",
    href: "/services/toilet-unblocking",
    label: "了解坐廁及馬桶通渠",
  },
  {
    title: "廚房鋅盤去水慢",
    text: "食物殘渣同油脂可能積喺隔氣或支喉。熱水可能暫時軟化油脂，未必沖得走。影低櫃底喉管同接駁位，方便師傅揀工具。",
    detail:
      "雙鋅盤一邊放水、另一邊冒水，或者洗衣機排水時鋅盤倒灌，都可能涉及共用支渠。查詢時講清楚，疏通後再測試相關去水位。",
    href: "/services/kitchen-sink-unblocking",
    label: "了解廚房鋅盤通渠",
  },
  {
    title: "企缸、浴缸或地台積水",
    text: "先清走隔網表面嘅頭髮同皂垢，唔使拆喉。如果洗衣機排水時地台冒水，或者冇用水都有污水湧出，記低時間同當時使用緊嘅設備。",
    detail:
      "有異味未必係塞渠，亦可能同隔氣存水、喉管接駁或通氣有關。如果浴室長期冇用、近期裝修或改過喉，記得話畀師傅知。",
    href: "/services/bathroom-drain-unblocking",
    label: "了解浴室及地台通渠",
  },
  {
    title: "多個去水位同時倒灌",
    text: "先停用相關設備，遠離污水同附近電器。即刻通知管理處或負責人，確認其他單位有冇受影響、共用渠入口喺邊，同埋邊個可以批准進場同開蓋。",
    detail:
      "切勿自行落沙井或進入密閉空間。要疏通、清理定照渠，視乎現場情況。單憑倒灌未能判斷要換喉。",
    href: "/services/sewage-backflow",
    label: "了解污水倒灌處理",
  },
] as const;

export default function HomeServiceGuide() {
  return (
    <article
      className="brand-section home-service-guide"
      aria-labelledby="home-guide-heading"
    >
      <div className="container">
        <header className="home-service-guide__header">
          <p className="home-service-guide__eyebrow">通渠服務詳解</p>
          <h2 id="home-guide-heading">塞渠點處理？</h2>
          <p>
            有污水倒灌，先停用相關設備，遠離積水同附近電器。唔好再放水測試。
          </p>
        </header>
        <div className="home-service-guide__layout">
          <nav
            className="home-service-guide__toc"
            aria-label="通渠服務詳解目錄"
          >
            <span>按問題閱讀</span>
            {TOPICS.map(([id, title], index) => (
              <a key={id} href={`#${id}`}>
                <span aria-hidden="true">0{index + 1}</span>
                {title}
              </a>
            ))}
          </nav>
          <div className="home-service-guide__body">
            <ServiceScenePhoto scene="drain-inspection-guide" />
            <section
              id="home-blockage-signs"
              aria-labelledby="home-blockage-heading"
            >
              <h2 id="home-blockage-heading">點分局部淤塞同共用渠問題？</h2>
              <SectionIllustration scene="observe" />

              <p className="home-service-guide__lead">
                得一個去水位塞，可以先檢查附近支喉。幾個位置或單位同時倒灌，就要通知管理處檢查共用渠。實際原因要到場確認。
              </p>
              <nav
                className="home-service-guide__quick-links"
                aria-label="按症狀選服務"
              >
                {PROBLEMS.map(problem => (
                  <Link key={problem.href} href={problem.href}>
                    {problem.label.replace("了解", "")}{" "}
                    <ArrowRight aria-hidden="true" />
                  </Link>
                ))}
              </nav>
              <AnimatedDisclosure
                id="home-guide-chapter-1"
                title="查看四類症狀與處理建議"
                className="home-guide-chapter"
              >
                {PROBLEMS.map(problem => (
                  <div className="home-service-guide__topic" key={problem.href}>
                    <h3>{problem.title}</h3>
                    <p>{problem.text}</p>
                    <p>{problem.detail}</p>
                    <Link
                      href={problem.href}
                      className="home-service-guide__link"
                    >
                      {problem.label}
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  </div>
                ))}
              </AnimatedDisclosure>
            </section>
            <section
              id="home-customer-needs"
              aria-labelledby="home-customers-heading"
            >
              <h2 id="home-customers-heading">住宅、食肆同物業點安排通渠？</h2>
              <SectionIllustration scene="services" />

              <ServiceScenePhoto scene="restaurant-drains" />
              <p className="home-service-guide__lead">
                住宅先睇喉管入口，食肆要夾好停用廚房嘅時間，大廈共用渠就要由管理處安排進場。
              </p>

              <AnimatedDisclosure
                id="home-guide-chapter-2"
                title="查看住宅、食肆及物業安排"
                className="home-guide-chapter"
              >
                <h3>住宅</h3>
                <p>
                  記低邊個位置先塞，櫃底同喉管附近有幾多空間。租住單位如需拆裝，先同業主確認。涉及公用渠就聯絡管理處。
                </p>
                <p>
                  按位置揀
                  <Link href="/services/toilet-unblocking">坐廁服務</Link>及
                  <Link href="/services/kitchen-sink-unblocking">鋅盤服務</Link>
                  。唔肯定塞喺邊，可以先傳相查詢。
                </p>
                <h3>食肆及商舖</h3>
                <p>
                  廚房去水、地台渠同隔油池可能相連。講明邊度冒水、上次幾時清理、繁忙時段同邊啲設備可以停用。安排
                  <Link href="/services/grease-trap-cleaning">隔油池清理</Link>
                  或高壓洗渠前，先確認進場路線、施工位置同污水處理方法。
                </p>
                <h3>業主及物業管理</h3>
                <p>
                  安排開啟檢查口，通知受影響住戶或商戶。查詢
                  <Link href="/services/main-drain-manhole">
                    大廈主渠及沙井通渠
                  </Link>
                  時，可提供管線圖同維修紀錄。動工前約定完工後測試邊幾個去水位，同埋點記錄結果。
                </p>
              </AnimatedDisclosure>
            </section>
            <section
              id="home-pricing-detail"
              aria-labelledby="home-pricing-heading"
            >
              <h2 id="home-pricing-heading">通渠收費點計？</h2>
              <SectionIllustration scene="quote" />

              <p className="home-service-guide__lead">
                <strong>{STARTING_PRICE_LINE}。</strong>
                實際價錢視乎淤塞範圍、施工入口同所需工具。師傅到場檢查後會講明做法同報價，經你確認先動工。
              </p>

              <AnimatedDisclosure
                id="home-guide-chapter-3"
                title="查看報價因素與比較方法"
                className="home-guide-chapter"
              >
                <p>
                  以鋅盤為例，清理隔氣同疏通一段長支喉，工序同收費都可能唔同。可以先傳相初步估價，再核對以下項目。
                </p>
                <ul>
                  <li>
                    <strong>堵塞範圍：</strong>
                    只涉及一件設備、一段支喉，定係多戶共用嘅渠道？
                  </li>
                  <li>
                    <strong>施工入口：</strong>
                    工具伸唔伸到入檢查口？要唔要拆裝設備？
                  </li>
                  <li>
                    <strong>所需方法：</strong>
                    要用機械疏通、高壓清洗，定係先照渠？
                  </li>
                  <li>
                    <strong>進場條件：</strong>
                    有冇樓梯、空間或施工時段限制？要唔要管理處配合？
                  </li>
                  <li>
                    <strong>額外發現：</strong>
                    如果發現喉管損壞，額外維修要幾錢？確認後先加項。
                  </li>
                </ul>
                <p>
                  比較報價時，問清楚總額包邊段渠、包唔包拆裝同清理、完工後點試水，以及未能疏通會點收費。
                </p>
                <Link
                  href="/blog/hong-kong-drain-cleaning-price-guide"
                  className="home-service-guide__link"
                >
                  查看完整通渠收費指南
                  <ArrowRight aria-hidden="true" />
                </Link>
              </AnimatedDisclosure>
            </section>
            <section
              id="home-visit-preparation"
              aria-labelledby="home-preparation-heading"
            >
              <h2 id="home-preparation-heading">師傅上門前要準備咩？</h2>
              <SectionIllustration scene="prepare" />

              <ServiceScenePhoto scene="bathroom-preparation" />
              <p className="home-service-guide__lead">
                講明地區，影低去水位、喉管同通道。用過通渠水要先講明，切勿再加漂白水或其他清潔劑。
              </p>

              <AnimatedDisclosure
                id="home-guide-chapter-4"
                title="查看上門前準備清單"
                className="home-guide-chapter"
              >
                <p>
                  記低幾時開始塞、積水會唔會自己退，同埋用邊件設備時出現倒灌。安全情況下清走櫃底雜物，留出通道。
                </p>
                <p>
                  保留通渠水或清潔劑包裝，話畀師傅知幾時用過、倒喺邊度。企喺安全位置影相，唔使拆喉、搬重物、開沙井蓋或放水重現倒灌。
                </p>
                <p>
                  由到場檢查、確認報價到完工試水，詳見
                  <Link href="/service-process">通渠上門流程</Link>。
                </p>
              </AnimatedDisclosure>
            </section>
            <section id="home-drain-care" aria-labelledby="home-care-heading">
              <h2 id="home-care-heading">點樣減少塞渠？</h2>
              <SectionIllustration scene="sink" />

              <p className="home-service-guide__lead">
                油脂同食物殘渣唔好倒落鋅盤，頭髮同濕紙巾唔好沖入渠。同一位置反覆塞，應檢查原因，避免重複加藥。
              </p>

              <AnimatedDisclosure
                id="home-guide-chapter-5"
                title="查看廚房、浴室保養方法"
                className="home-guide-chapter"
              >
                <p>
                  廚餘放入垃圾桶，油脂另外收集。濾網隔唔晒油脂，清完濾網仍然去水慢，就要檢查下游喉管。
                </p>
                <p>
                  定期清走浴室隔網上嘅頭髮。棉花棒同衛生用品要放入垃圾桶。梳打粉、白醋或熱水未必清到深處淤塞或硬物，亦修補唔到損壞嘅喉管。
                </p>
                <p>
                  食肆同物業可記低每次淤塞位置、用量同處理結果，按渠況安排清理。如果短期內再塞，可帶同紀錄查詢需唔需要做
                  <Link href="/services/cctv-drain-inspection">
                    CCTV 照渠檢查
                  </Link>
                  。
                </p>
                <Link
                  href="/blog/why-not-drain-cleaner"
                  className="home-service-guide__link"
                >
                  了解通渠水的限制與注意事項
                  <ArrowRight aria-hidden="true" />
                </Link>
              </AnimatedDisclosure>
            </section>
            <section
              id="home-service-coverage"
              aria-labelledby="home-coverage-heading"
            >
              <h2 id="home-coverage-heading">香港邊區可以查詢通渠服務？</h2>
              <SectionIllustration scene="village" />

              <p className="home-service-guide__lead">
                港島、九龍、新界同離島都可以查詢。上門時間要按人手、設備同現場情況確認。
              </p>

              <nav className="related-inline" aria-label="按現場情況睇地區指引">
                <Link href="/areas/sha-tin#sha-tin-bathroom-sequence">
                  沙田屋苑洗衣機排水
                </Link>
                <Link href="/areas/tai-po#tai-po-home-kitchen">
                  大埔住宅鋅盤積水
                </Link>
                <Link href="/areas/southern#southern-aberdeen-home">
                  香港仔住宅倒灌
                </Link>
              </nav>
              <AnimatedDisclosure
                id="home-guide-chapter-6"
                title="查看服務地區與施工紀錄"
                className="home-guide-chapter"
              >
                <p>
                  提供屋苑或大廈名稱、樓層同淤塞位置，方便安排搬運工具。離島或交通不便嘅地方，請講明船程或接應地點。
                </p>
                <p>
                  查看
                  <Link href="/areas/kwun-tong">觀塘住宅與工廈通渠</Link>及
                  <Link href="/areas/causeway-bay">銅鑼灣與大坑通渠安排</Link>
                  ，或到<Link href="/areas">服務地區目錄</Link>搵其他地點。
                </p>
                <p>
                  預約前可查閱
                  <Link href="/cases">真實施工紀錄</Link>及
                  <Link href="/about#company-facts">公司與聯絡資料</Link>
                  。施工片段、完工測試紀錄同示意圖會分開標示。
                </p>
              </AnimatedDisclosure>
            </section>
          </div>
        </div>
      </div>
    </article>
  );
}
