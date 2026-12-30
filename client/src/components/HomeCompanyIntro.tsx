import { ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { STARTING_PRICE_LINE } from "../../../shared/pricing";
import { getServiceVisual } from "@/lib/serviceVisuals";

const problems = [
  {
    label: "坐廁塞咗，沖水後水位升高",
    service: "坐廁通渠",
    slug: "toilet-unblocking",
  },
  {
    label: "鋅盤積水，洗碗後去水慢",
    service: "鋅盤通渠",
    slug: "kitchen-sink-unblocking",
  },
  {
    label: "洗手盆或浴缸去水慢，地台積水",
    service: "浴室通渠",
    slug: "bathroom-drain-unblocking",
  },
  {
    label: "食肆隔油池積油，排水變慢",
    service: "隔油池清理",
    slug: "grease-trap-cleaning",
  },
  { label: "幾個去水位一齊湧水", service: "污水倒灌", slug: "sewage-backflow" },
] as const;

const workPhoto = getServiceVisual("kitchen-sink-unblocking");

export default function HomeCompanyIntro() {
  return (
    <section
      className="home-company-intro"
      id="home-company"
      aria-labelledby="home-company-heading"
    >
      <div className="container">
        <div className="home-company-intro__layout">
          <div>
            <h2 id="home-company-heading">邊個位置塞咗？</h2>
            <p className="home-company-intro__lead" id="company-home-services">
              通渠熊係香港通渠公司，處理住宅、食肆同大廈渠務。有污水湧出就停用相關設備，唔好再放水測試。
            </p>
            <nav
              aria-label="按淤塞位置查看通渠服務"
              className="home-company-intro__index"
            >
              {problems.map(problem => (
                <Link key={problem.slug} href={`/services/${problem.slug}`}>
                  <span>{problem.label}</span>
                  <span className="home-company-intro__destination">
                    {problem.service} <ArrowRight aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </nav>
            <Link href="/services" className="home-company-intro__text-link">
              查看全部通渠服務
            </Link>
          </div>
          <figure
            className="home-company-intro__record"
            id="company-home-records"
          >
            <img
              src={workPhoto.src}
              alt={workPhoto.alt}
              width={540}
              height={960}
              loading="lazy"
              decoding="async"
            />
            <figcaption>
              <h3>櫃底去水喉點樣處理？</h3>
              <p>師傅喺去水喉下放容器接水，再用線材疏通。</p>
              <Link href="/cases/under-sink-drain-line-operation">
                睇 7 秒施工片段 <ArrowRight aria-hidden="true" />
              </Link>
            </figcaption>
          </figure>
        </div>
        <div className="home-company-intro__notes">
          <section id="company-home-process">
            <h3>揀通渠公司，上門前點樣格價？</h3>
            <p>
              {STARTING_PRICE_LINE}
              。格價時請兩間公司按同一段喉報價。例如鋅盤塞，先問拆洗隔氣同通入牆支喉分別幾錢，再比較包埋復位同試水嘅總額。
            </p>
            <Link href="/blog/choosing-professional-drain-company">
              點比較兩間公司嘅報價同施工紀錄
            </Link>
          </section>
          <section id="company-home-coverage">
            <h3>屋苑、食肆點安排上門？</h3>
            <p>
              港九、新界及離島均接受查詢。預約時請講低地區、入口位置同管理處准許施工嘅時段。
            </p>
            <Link href="/areas">查看服務地區</Link>
          </section>
        </div>
        <nav
          className="home-company-intro__sources"
          aria-label="公司資料及完工紀錄"
        >
          <Link href="/guide">通渠價錢同上門收費</Link>
          <Link href="/about#company-facts">公司背景與聯絡資料</Link>
          <Link href="/cases/home-basin-grease-buildup-cleaning">
            洗手盆拆喉清理與試水紀錄
          </Link>
          <Link href="/cases/school-rainwater-drain-high-pressure-cleaning">
            學校雨水渠高壓清洗紀錄
          </Link>
          <Link href="/cases">按工程紀錄比較處理方法</Link>
        </nav>
      </div>
    </section>
  );
}
