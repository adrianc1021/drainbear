import ServiceScenePhoto from "@/components/ServiceScenePhoto";
import {
  STARTING_PRICE_LINE,
  SERVICE_PRICE_SPECIFICATION,
} from "../../../shared/pricing";
import { BRAND_SOCIAL_IMAGE, BRAND_SOCIAL_ALT } from "@/lib/brandVisuals";
import Breadcrumbs from "@/components/Breadcrumbs";
import CustomerPaths from "@/components/CustomerPaths";
import SEO from "@/components/SEO";
import ServiceDirectory from "@/components/ServiceDirectory";
import { EditorialPageHero } from "@/components/editorial/SiteEditorial";
import { BUSINESS_ID, SITE_URL } from "@/config/site";
import { SERVICE_PAGES } from "@/lib/serviceData";
import { ArrowRight } from "lucide-react";
import { Link } from "wouter";

const CRUMBS = [
  { name: "首頁", path: "/" },
  { name: "通渠服務", path: "/services" },
];
const SERVICES_JSONLD = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "通渠熊通渠服務",
  itemListElement: SERVICE_PAGES.map((service, index) => ({
    "@type": "ListItem",
    position: index + 1,
    item: {
      "@type": "Service",
      "@id": `${SITE_URL}/services/${service.slug}#service`,
      name: service.name,
      url: `${SITE_URL}/services/${service.slug}`,
      provider: { "@id": BUSINESS_ID },
      offers: {
        "@type": "Offer",
        priceSpecification: SERVICE_PRICE_SPECIFICATION,
      },
    },
  })),
};
export default function Services() {
  return (
    <div className="services-page">
      <SEO
        image={BRAND_SOCIAL_IMAGE}
        imageAlt={BRAND_SOCIAL_ALT}
        title="香港通渠服務｜按淤塞位置揀處理方法｜通渠熊"
        description="坐廁塞、鋅盤積水、浴缸去水慢，定係幾個去水位一齊倒灌？比較八項通渠服務、檢查範圍同報價項目，了解幾時需要高壓洗渠或 CCTV 照渠。"
        path="/services"
        breadcrumbs={CRUMBS}
        jsonLd={SERVICES_JSONLD}
      />
      <div className="site-hero-shell">
        <Breadcrumbs items={CRUMBS} tone="dark" />
        <EditorialPageHero
          priceLabel={STARTING_PRICE_LINE}
          kicker="住宅 · 食肆 · 物業渠務"
          title="通渠服務，按問題選擇"
          description="只得一個位置去水慢，就按設備揀服務。幾處一齊冒污水，先停用相關設備，睇倒灌處理指引。"
          contactLocation="services_hero"
        />
      </div>
      <section className="brand-section" aria-labelledby="services-heading">
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="brand-eyebrow">八項服務</p>
              <h2 id="services-heading">邊個位置需要處理？</h2>
            </div>
            <Link href="/drain-diagnosis">
              未確定問題在哪裏？
              <ArrowRight aria-hidden="true" />
            </Link>
          </div>
          <ServiceDirectory location="services_directory" />
        </div>
      </section>
      <section
        className="brand-section service-search-paths"
        aria-labelledby="service-search-paths-heading"
      >
        <div className="container service-reading">
          <h2 id="service-search-paths-heading">
            唔肯定塞喺邊，應該查邊段喉？
          </h2>
          <p>
            記低邊度先積水、當時用緊咩設備，同埋停用後仲有冇水湧出。唔使再放水重演。
          </p>
          <div className="service-search-paths__rows">
            <div>
              <h3>坐廁、鋅盤或浴室塞咗</h3>
              <p>
                例如洗手盆去水慢，其他位置正常，可以先檢查塞頭同隔氣。如果洗手盆一放水，地渠就冒水，要一併檢查相連支喉。
              </p>
              <nav aria-label="家居通渠選擇">
                <Link href="/services/toilet-unblocking">通廁所／坐廁通渠</Link>
                <Link href="/services/kitchen-sink-unblocking">鋅盤通渠</Link>
                <Link href="/services/bathroom-drain-unblocking">
                  洗手盆通渠／浴室通渠
                </Link>
              </nav>
            </div>
            <div>
              <h3>通完又塞，或者多處倒灌</h3>
              <p>
                停用後仍然倒灌或多戶受影響，先通知管理處。反覆積油可評估高壓清洗，懷疑喉管破損就問師傅可唔可以用鏡頭檢查。
              </p>
              <nav aria-label="反覆淤塞檢查">
                <Link href="/blog/high-pressure-drain-cleaning-vs-spring-machine">
                  比較高壓洗渠與彈簧機
                </Link>
                <Link href="/blog/cctv-drain-inspection-hong-kong-guide">
                  了解 CCTV 照渠
                </Link>
                <Link href="/services/sewage-backflow">倒灌處理</Link>
                <Link href="/services/high-pressure-jetting">高壓通渠服務</Link>
              </nav>
            </div>
            <div>
              <h3>想先了解通渠收費與上門安排</h3>
              <p>
                {STARTING_PRICE_LINE}
                。傳送地區、受影響位置及相片，了解初步安排；到場確認方法與收費後才動工。
              </p>
              <nav aria-label="通渠報價準備">
                <Link href="/guide">核對檢查、拆裝同試水收費</Link>
                <Link href="/blog/hong-kong-drain-cleaning-price-guide">
                  比較不同工程嘅報價例子
                </Link>
                <Link href="/service-process">上門處理流程</Link>
                <Link href="/areas">查看服務地區</Link>
                <Link href="/cases">查看施工紀錄</Link>
                <Link href="/blog/choosing-professional-drain-company">
                  通渠公司推薦與比較指南
                </Link>
              </nav>
            </div>
          </div>
        </div>
      </section>
      <section
        className="brand-section brand-section--soft"
        aria-labelledby="services-customers"
      >
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="brand-eyebrow">按場所查詢</p>
              <h2 id="services-customers">你的場所，需要甚麼安排？</h2>
            </div>
          </div>
          <CustomerPaths illustrated compact />
        </div>
      </section>
      <section
        className="brand-section service-scene-gallery"
        aria-labelledby="service-scenes-heading"
      >
        <div className="container">
          <div className="section-heading">
            <h2 id="service-scenes-heading">由現場入口，了解處理安排</h2>
          </div>
          <div className="service-scene-gallery__grid">
            <div>
              <ServiceScenePhoto scene="drain-inspection-guide" />
              <h3>鋅盤與支喉檢查</h3>
              <Link href="/services/kitchen-sink-unblocking">
                了解鋅盤通渠 <ArrowRight aria-hidden="true" />
              </Link>
            </div>
            <div>
              <ServiceScenePhoto scene="restaurant-drains" />
              <h3>食肆廚房去水</h3>
              <Link href="/services/grease-trap-cleaning">
                了解隔油池清理 <ArrowRight aria-hidden="true" />
              </Link>
            </div>
            <div>
              <ServiceScenePhoto scene="bathroom-preparation" />
              <h3>浴室與地台去水</h3>
              <Link href="/services/bathroom-drain-unblocking">
                了解浴室通渠 <ArrowRight aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
      <section className="brand-section" aria-labelledby="services-tools">
        <div className="container answer-panel">
          <div>
            <p className="brand-eyebrow">工具與檢查</p>
            <h2 id="services-tools">反覆塞渠，要再查原因</h2>
          </div>
          <div>
            <p>
              短暫疏通後很快再塞，可能涉及較長管段積垢或管道問題。CCTV
              照喉可協助查看管內狀況；高壓水槍是否合適，要按管道物料、入口及現場條件判斷。
            </p>
            <nav className="related-inline" aria-label="進一步檢查及報價">
              <Link href="/services/cctv-drain-inspection">CCTV 照喉</Link>
              <Link href="/services/high-pressure-jetting">高壓水槍</Link>
              <Link href="/guide">查詢指南</Link>
              <Link href="/service-process">上門流程</Link>
            </nav>
          </div>
        </div>
      </section>
    </div>
  );
}
