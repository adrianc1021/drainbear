import {
  QUOTATION_GUIDE_UPDATED,
  QUOTATION_GUIDE_TITLE,
  QUOTATION_GUIDE_DESCRIPTION,
  QUOTATION_ANSWERS as ANSWERS,
  QUOTATION_SCOPES,
} from "@/lib/quotationGuide";
import { BRAND_SOCIAL_IMAGE, BRAND_SOCIAL_ALT } from "@/lib/brandVisuals";
import Breadcrumbs from "@/components/Breadcrumbs";
import { EditorialPageHero } from "@/components/editorial/SiteEditorial";
import InquiryContactPanel from "@/components/InquiryContactPanel";
import CustomerPaths from "@/components/CustomerPaths";
import SEO from "@/components/SEO";
import { BUSINESS_ID, SITE_URL } from "@/config/site";
import { ArrowRight, ArrowDown } from "lucide-react";
import { useEffect } from "react";
import { Link } from "wouter";

const CRUMBS = [
  { name: "首頁", path: "/" },
  { name: "通渠查詢與報價指南", path: "/guide" },
];

function openQuoteAnswer(hash: string) {
  const id = hash.slice(1);
  if (QUOTATION_SCOPES.some(scope => "scope-" + scope.slug === id)) {
    document.getElementById(id)?.focus({ preventScroll: true });
    return;
  }
  if (!ANSWERS.some(item => item.id === id)) return;
  const answer = document.getElementById(id);
  if (answer instanceof HTMLDetailsElement) answer.open = true;
}

export default function Guide() {
  useEffect(() => {
    const revealAnswer = () => openQuoteAnswer(window.location.hash);
    revealAnswer();
    window.addEventListener("hashchange", revealAnswer);
    return () => window.removeEventListener("hashchange", revealAnswer);
  }, []);

  return (
    <div className="guide-page">
      <SEO
        image={BRAND_SOCIAL_IMAGE}
        imageAlt={BRAND_SOCIAL_ALT}
        title={QUOTATION_GUIDE_TITLE}
        description={QUOTATION_GUIDE_DESCRIPTION}
        path="/guide"
        breadcrumbs={CRUMBS}
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            "@id": `${SITE_URL}/guide#webpage`,
            url: `${SITE_URL}/guide`,
            name: QUOTATION_GUIDE_TITLE,
            description: QUOTATION_GUIDE_DESCRIPTION,
            dateModified: QUOTATION_GUIDE_UPDATED,
            inLanguage: "zh-Hant-HK",
            about: { "@id": BUSINESS_ID },
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: [
              ...QUOTATION_SCOPES.map(scope => ({
                id: "scope-" + scope.slug,
                question: scope.title,
                answer: scope.detail,
              })),
              ...ANSWERS,
            ].map(item => ({
              "@type": "Question",
              url: `${SITE_URL}/guide#${item.id}`,
              name: item.question,
              acceptedAnswer: { "@type": "Answer", text: item.answer },
            })),
          },
        ]}
      />
      <div className="site-hero-shell">
        <Breadcrumbs items={CRUMBS} tone="dark" />
        <EditorialPageHero
          kicker="查詢與報價"
          title={
            <>
              <span className="whitespace-nowrap">通渠收費</span>{" "}
              <span className="whitespace-nowrap">HK$300 起</span>
            </>
          }
          description="實際通渠價錢視乎塞喺邊段喉、需唔需要拆裝同用咩設備。師傅到場檢查後會報總額，你確認先動工。"
          contactLocation="guide_hero"
        />
      </div>
      <section className="brand-section" aria-labelledby="quote-scope-heading">
        <div className="container quote-comparison">
          <h2 id="quote-scope-heading">點解同樣去水慢，通渠價錢會唔同？</h2>
          <p className="brand-section-description">
            例如鋅盤去水慢，可能只需拆洗盆底隔氣。如果連地渠都冒水，就要檢查共用支喉。兩種情況嘅施工範圍同收費可以唔同。
          </p>
          <nav className="scope-nav" aria-label="按服務核對報價">
            {QUOTATION_SCOPES.map(scope => (
              <a key={scope.slug} href={`#scope-${scope.slug}`}>
                {scope.name}
                <ArrowDown aria-hidden="true" />
              </a>
            ))}
          </nav>
          <nav className="related-inline" aria-label="報價指南快速連結">
            <a href="#quote-confirm-heading">上門前要問清嘅收費</a>
            <a href="#quote-faq-heading">起步價、拆裝同追加費用問答</a>
          </nav>
          <p className="mt-4 leading-relaxed text-navy/75">
            <Link
              href="/blog/hong-kong-drain-cleaning-price-guide"
              className="font-bold text-wagreen-dark underline underline-offset-4"
            >
              比較坐廁、鋅盤同主渠嘅報價例子
            </Link>
          </p>
          <div className="scope-list">
            {QUOTATION_SCOPES.map(scope => (
              <article
                key={scope.slug}
                id={`scope-${scope.slug}`}
                tabIndex={-1}
              >
                <span className="brand-eyebrow">{scope.name}</span>
                <h3>{scope.title}</h3>
                <p>{scope.detail}</p>
                <Link href={scope.href}>
                  {scope.label} <ArrowRight aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section
        className="brand-section brand-section--soft"
        aria-labelledby="quote-confirm-heading"
      >
        <div className="container brand-narrow">
          <h2 id="quote-confirm-heading">上門、動工同完工時要問咩？</h2>
          <ul className="mt-6 list-disc space-y-3 pl-5 leading-relaxed text-navy/75">
            <li>
              預約上門：問清上門檢查費，再分開確認以下兩種情況。
              <a
                href="#quote-inclusions"
                onClick={event => openQuoteAnswer(event.currentTarget.hash)}
                className="flex min-h-11 w-fit items-center font-bold text-wagreen-dark underline underline-offset-4"
              >
                檢查後唔做，或者通唔到，點收費？
              </a>
            </li>
            <li>
              動工之前：處理位置、方法、拆裝、設備與試水是否包含在總額內。
            </li>
            <li>
              需要追加：請師傅寫明要加做邊段喉、加幾多錢同新總額，確認後先繼續。
              <a
                href="#quote-extra-work"
                onClick={event => openQuoteAnswer(event.currentTarget.hash)}
                className="flex min-h-11 w-fit items-center font-bold text-wagreen-dark underline underline-offset-4"
              >
                中途要加價，唔加做又點計？
              </a>
            </li>
            <li>
              完成之後：今次完成哪些位置、試水結果，以及仍需檢查或跟進的範圍。
            </li>
          </ul>
          <nav className="related-inline" aria-label="報價及施工流程">
            <Link href="/service-process">查看上門、報價與試水流程</Link>
          </nav>
        </div>
      </section>
      <section className="brand-section" aria-labelledby="quote-cases-heading">
        <div className="container brand-narrow">
          <h2 id="quote-cases-heading">拆喉同高壓清洗有咩分別？</h2>
          <p className="brand-section-description">
            以下紀錄展示實際處理方法，並非價目表；個別案例不能當成其他工程的報價或結果保證。
          </p>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <article>
              <h3 className="text-lg font-bold text-navy">
                家居洗手盆油垢清理
              </h3>
              <p className="mt-3 leading-relaxed text-navy/75">
                紀錄包括拆喉、清理隔氣及接駁後放水測試，了解疏通與拆裝需要如何一併確認。
              </p>
              <Link
                className="mt-2 inline-flex min-h-11 items-center font-bold text-wagreen-dark underline underline-offset-4"
                href="/cases/home-basin-grease-buildup-cleaning"
              >
                查看洗手盆工程紀錄
              </Link>
            </article>
            <article>
              <h3 className="text-lg font-bold text-navy">
                學校雨水渠高壓清洗
              </h3>
              <p className="mt-3 leading-relaxed text-navy/75">
                紀錄展示戶外雨水渠清理及排水測試，工作入口與處理管段跟室內洗手盆不同。
              </p>
              <Link
                className="mt-2 inline-flex min-h-11 items-center font-bold text-wagreen-dark underline underline-offset-4"
                href="/cases/school-rainwater-drain-high-pressure-cleaning"
              >
                查看高壓清洗工程紀錄
              </Link>
            </article>
          </div>
        </div>
      </section>
      <section className="brand-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="brand-eyebrow">按你的場所準備</p>
              <h2>查詢要提供甚麼？</h2>
            </div>
          </div>
          <CustomerPaths illustrated compact />
        </div>
      </section>
      <section
        className="brand-section brand-section--soft"
        aria-labelledby="quote-faq-heading"
      >
        <div className="container brand-narrow">
          <h2 id="quote-faq-heading">通渠收費常見問題</h2>
          <div className="brand-faq">
            {ANSWERS.map(item => (
              <details key={item.id} id={item.id}>
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
          <nav className="related-inline" aria-label="相關處理與服務">
            <Link href="/services">按問題找服務</Link>
            <Link href="/blog/hong-kong-drain-cleaning-price-guide">
              了解報價影響因素
            </Link>
            <Link href="/service-process">上門與施工流程</Link>
            <Link href="/cases">查看真實施工紀錄</Link>
          </nav>
        </div>
      </section>
      <section className="brand-section">
        <div className="container">
          <InquiryContactPanel
            location="guide_intake"
            title="傳相片，先了解處理方向"
            chooseCustomer
          />
        </div>
      </section>
    </div>
  );
}
