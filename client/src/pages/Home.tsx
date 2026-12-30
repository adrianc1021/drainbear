import HomeCompanyIntro from "@/components/HomeCompanyIntro";
import CmsPageSEO from "@/components/CmsPageSEO";
import ContactActions from "@/components/ContactActions";
import DrainHomeFaq, { FAQ_ITEMS } from "@/components/DrainHomeFaq";
import HomeServiceFinder from "@/components/HomeServiceFinder";
import HomeCompanyGuides from "@/components/HomeCompanyGuides";
import HomeDrainMethods from "@/components/HomeDrainMethods";
import RecordedCaseGallery from "@/components/RecordedCaseGallery";
import HomeHeroScene from "@/components/HomeHeroScene";
import HomeServiceRows from "@/components/HomeServiceRows";
import HomeServiceGuide from "@/components/HomeServiceGuide";
import { SITE_URL } from "@/config/site";
import { BRAND_SOCIAL_ALT } from "@/lib/brandVisuals";
import {
  ArrowRight,
  ReceiptText,
  MapPin,
  ScanSearch,
  Clapperboard,
  CalendarClock,
  ClipboardCheck,
  Droplets,
  MessageSquareText,
} from "lucide-react";
import { Link } from "wouter";

import {
  STARTING_PRICE_LINE,
  STARTING_PRICE_LABEL,
} from "../../../shared/pricing";

const HOME_TITLE = `香港通渠公司｜${STARTING_PRICE_LABEL}・24 小時查詢｜通渠熊`;
const HOME_DESCRIPTION = `通渠熊提供住宅、食肆同大廈通渠服務，${STARTING_PRICE_LABEL}。坐廁塞、鋅盤積水或地渠倒灌，可傳相查詢。師傅到場講清工序同總額，確認後先動工。`;

const HOME_FAQ_JSONLD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": `${SITE_URL}/#home-faq`,
  mainEntity: FAQ_ITEMS.map((item, index) => ({
    "@type": "Question",
    url: `${SITE_URL}/#home-answer-${index + 1}`,
    name: item.question,
    acceptedAnswer: { "@type": "Answer", text: item.answer },
  })),
};
const SHORTCUTS = [
  {
    href: "/guide#quote-scope-heading",
    title: "通渠價錢",
    note: "比較八類工序",
    icon: ReceiptText,
  },
  {
    href: "/answers#find-answer",
    title: "按問題搵答案",
    note: "去水慢、倒灌點算？",
    icon: ScanSearch,
  },
  {
    href: "/cases",
    title: "施工紀錄",
    note: "睇現場處理片段",
    icon: Clapperboard,
  },
  { href: "/areas", title: "服務地區", note: "查詢上門安排", icon: MapPin },
];

const PROCESS = [
  {
    icon: MessageSquareText,
    title: "提供現場資料",
    description: "講低地區、淤塞位置，有相片或短片可一併傳送。",
  },
  {
    icon: CalendarClock,
    title: "確認上門安排",
    description: "按地區、人手、設備及進場條件確認時間。",
  },
  {
    icon: ClipboardCheck,
    title: "現場檢查及確認",
    description: "了解問題，說明處理方法和收費，確認後才動工。",
  },
  {
    icon: Droplets,
    title: "疏通及測試去水",
    description: "疏通後試水，檢查去水速度同有冇倒灌。",
  },
] as const;

export default function Home() {
  return (
    <div className="home-page">
      <CmsPageSEO
        cmsEnabled={false}
        title={HOME_TITLE}
        description={HOME_DESCRIPTION}
        path="/"
        image="/images/drainbear-home-social.jpg"
        imageAlt={BRAND_SOCIAL_ALT}
        jsonLd={HOME_FAQ_JSONLD}
      />
      <section
        className="home-hero"
        aria-labelledby="home-heading"
        data-pr20-section="hero"
      >
        <div className="home-hero__stage">
          <div className="container home-hero__grid">
            <div className="home-hero__copy">
              <p className="home-hero__hours">
                <CalendarClock aria-hidden="true" />
                24 小時接受查詢
              </p>
              <h1 id="home-heading">
                <span className="home-hero__headline-line">香港通渠，</span>
                <span className="home-hero__headline-line">先搵通渠熊。</span>
              </h1>
              <p className="home-hero__coverage">住宅 · 食肆 · 物業渠務</p>
              <Link href="/guide#quote-context" className="home-hero__price">
                <span className="home-hero__price-context">
                  {STARTING_PRICE_LINE.replace(STARTING_PRICE_LABEL, "")}
                </span>
                <strong>{STARTING_PRICE_LABEL}</strong>
                <ArrowRight aria-hidden="true" />
              </Link>
              <ContactActions
                location="home_hero"
                prominent
                whatsappFirst
                compactOnMobile
              />
            </div>
          </div>
          <HomeHeroScene />
        </div>
      </section>
      <nav className="container home-shortcuts" aria-label="通渠服務快速入口">
        {SHORTCUTS.map(({ href, title, note, icon: Icon }) => (
          <Link key={href} href={href}>
            <Icon aria-hidden="true" />
            <span>
              <strong>{title}</strong>
              <small>{note}</small>
            </span>
            <ArrowRight aria-hidden="true" />
          </Link>
        ))}
      </nav>
      <HomeCompanyIntro />
      <HomeServiceFinder />
      <HomeServiceRows />
      <RecordedCaseGallery />
      <HomeDrainMethods />
      <section
        className="brand-section brand-section--soft home-arrangement"
        aria-labelledby="home-process-heading"
      >
        <div className="container home-arrangement__grid">
          <div className="home-arrangement__intro">
            <div>
              <h2 id="home-process-heading">
                由報價到試水，
                <br />
                通渠有咩步驟？
              </h2>
            </div>
            <Link href="/service-process">
              了解通渠流程
              <ArrowRight aria-hidden="true" />
            </Link>
          </div>
          <ol className="home-arrangement__steps">
            {PROCESS.map((step, index) => (
              <li key={step.title}>
                <div className="home-arrangement__step-copy">
                  <span
                    className="home-arrangement__step-marker"
                    aria-hidden="true"
                  >
                    <step.icon />
                    <span>0{index + 1}</span>
                  </span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <HomeServiceGuide />
      <HomeCompanyGuides />
      <DrainHomeFaq />
      <nav className="container home-resource-links" aria-label="延伸渠務資料">
        <Link href="/areas">
          查看服務地區 <ArrowRight aria-hidden="true" />
        </Link>
        <Link href="/about">
          關於通渠熊 <ArrowRight aria-hidden="true" />
        </Link>
        <Link href="/guide">
          通渠收費及報價
          <ArrowRight aria-hidden="true" />
        </Link>
        <Link href="/answers">
          通渠問題解答
          <ArrowRight aria-hidden="true" />
        </Link>
        <Link href="/blog">
          通渠小知識
          <ArrowRight aria-hidden="true" />
        </Link>
      </nav>
    </div>
  );
}
