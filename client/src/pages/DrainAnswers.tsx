import { useState } from "react";
import { Search, X } from "lucide-react";
import { matchesQuestion } from "@/lib/answerSearch";
import { quoteScopeLink } from "@/lib/quotationGuide";
import SectionIllustration from "@/components/SectionIllustration";
import Breadcrumbs from "@/components/Breadcrumbs";
import ContactActions from "@/components/ContactActions";
import SEO from "@/components/SEO";
import { BUSINESS_ID, SITE_URL } from "@/config/site";
import { SERVICE_DIRECTORY } from "@/lib/navigationDirectory";
import { BRAND_SOCIAL_IMAGE, BRAND_SOCIAL_ALT } from "@/lib/brandVisuals";
import {
  ANSWERS_PUBLISHED_AT,
  ANSWERS_UPDATED_AT,
  DRAIN_ANSWERS,
  getDrainAnswer,
} from "../../../shared/drainAnswers";
import { STARTING_PRICE_LINE } from "../../../shared/pricing";
import NotFound from "./NotFound";
import { Link, useParams } from "wouter";

export default function DrainAnswers() {
  const [query, setQuery] = useState("");
  const { slug } = useParams<{ slug?: string }>();
  const answer = slug ? getDrainAnswer(slug) : undefined;
  if (slug && !answer) return <NotFound />;
  const service = SERVICE_DIRECTORY.find(
    item => item.slug === answer?.serviceSlug
  );
  const path = answer ? `/answers/${answer.slug}` : "/answers";
  const title = answer?.question ?? "通渠問題解答";
  const description = answer
    ? answer.answer
    : "按去水位置或症狀搜尋，先了解幾時要停水、可以觀察咩，再決定搵師傅定通知管理處。";
  const crumbs = [
    { name: "首頁", path: "/" },
    { name: "通渠問題解答", path: "/answers" },
    ...(answer ? [{ name: title, path }] : []),
  ];
  const matches =
    !answer && query.trim()
      ? DRAIN_ANSWERS.filter(item => matchesQuestion(item, query))
      : DRAIN_ANSWERS;
  const groups = SERVICE_DIRECTORY.filter(item =>
    matches.some(match => match.serviceSlug === item.slug)
  );
  const related = answer
    ? DRAIN_ANSWERS.filter(
        item =>
          item.serviceSlug === answer.serviceSlug && item.slug !== answer.slug
      )
    : [];
  const topicJsonLd = answer
    ? [
        {
          "@context": "https://schema.org",
          "@type": "Article",
          "@id": `${SITE_URL}${path}#article`,
          headline: title,
          description,
          datePublished: ANSWERS_PUBLISHED_AT,
          dateModified: ANSWERS_UPDATED_AT,
          author: { "@id": BUSINESS_ID },
          publisher: { "@id": BUSINESS_ID },
          inLanguage: "zh-Hant-HK",
          mainEntityOfPage: { "@id": `${SITE_URL}${path}#webpage` },
          about: {
            "@id": `${SITE_URL}/services/${answer.serviceSlug}#service`,
          },
        },
        {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "@id": `${SITE_URL}${path}#faq`,
          mainEntity: [
            {
              "@type": "Question",
              name: title,
              url: `${SITE_URL}${path}#direct-answer`,
              acceptedAnswer: { "@type": "Answer", text: answer.answer },
            },
          ],
        },
      ]
    : {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        "@id": `${SITE_URL}/answers#collection`,
        name: title,
        url: `${SITE_URL}/answers`,
        hasPart: DRAIN_ANSWERS.map(item => ({
          "@type": "WebPage",
          name: item.question,
          url: `${SITE_URL}/answers/${item.slug}`,
        })),
      };
  return (
    <div className="answer-library">
      <SEO
        title={`${title}｜通渠熊`}
        description={description}
        path={path}
        breadcrumbs={crumbs}
        jsonLd={topicJsonLd}
        image={BRAND_SOCIAL_IMAGE}
        imageAlt={BRAND_SOCIAL_ALT}
      />
      <div className="site-hero-shell">
        <Breadcrumbs items={crumbs} tone="dark" />
        <section className="container answer-library__hero">
          <h1>{title}</h1>
          {answer ? (
            <section id="direct-answer" aria-label="直接解答">
              <p>{answer.answer}</p>
            </section>
          ) : (
            <p>{description}</p>
          )}
          <p className="service-starting-price">{STARTING_PRICE_LINE}</p>
          <ContactActions
            compactOnMobile
            location={answer ? "answer_hero" : "answer_directory_hero"}
            topic={answer?.slug}
            message={
              answer
                ? `你好，我想查詢：${answer.question}\n地區：\n現場情況：\n相片／短片：`
                : undefined
            }
          />
        </section>
      </div>
      {answer ? (
        <>
          <article className="container answer-library__article">
            <p className="answer-library__byline">
              通渠熊 · 內容更新{" "}
              <time dateTime={ANSWERS_UPDATED_AT}>{ANSWERS_UPDATED_AT}</time>
            </p>
            <section aria-labelledby="observation-heading">
              <h2 id="observation-heading">現場觀察重點</h2>
              <p>{answer.observation}</p>
              <SectionIllustration scene="observe" />
            </section>
            <section aria-labelledby="next-step-heading">
              <h2 id="next-step-heading">下一步點做？</h2>
              <p>{answer.nextStep}</p>
              <SectionIllustration scene="handoff" />
            </section>
            <nav className="answer-library__service" aria-label="相關通渠服務">
              <h2>搵通渠熊處理</h2>
              <p>傳送所在地區、受影響位置及相片，直接查詢報價。</p>
              <Link href={`/services/${answer.serviceSlug}`}>
                了解{service?.name}
              </Link>
              <Link href="/">通渠熊香港通渠服務 · HK$300 起</Link>
              <Link href={quoteScopeLink(answer.serviceSlug)}>
                核對{service?.shortName}報價項目
              </Link>
            </nav>
          </article>
          <section
            className="container answer-library__related"
            aria-labelledby="related-answers-heading"
          >
            <h2 id="related-answers-heading">相關問題</h2>
            <ul>
              {related.slice(0, 6).map(item => (
                <li key={item.slug}>
                  <Link href={`/answers/${item.slug}`}>{item.question}</Link>
                </li>
              ))}
            </ul>
            <Link href={`/answers#${answer.serviceSlug}`}>
              查看全部{service?.shortName}解答
            </Link>
          </section>
        </>
      ) : (
        <div className="container answer-library__directory" id="find-answer">
          <div className="answer-search" role="search" data-aeo-exclude="">
            <label htmlFor="question-search">想搵咩問題？</label>
            <div>
              <Search aria-hidden="true" />
              <input
                type="search"
                id="question-search"
                placeholder="例如：坐廁、鋅盤倒灌、照渠"
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
              {query && (
                <button
                  type="button"
                  aria-label="清除搜尋"
                  onClick={() => {
                    setQuery("");
                    document.getElementById("question-search")?.focus();
                  }}
                >
                  <X aria-hidden="true" />
                </button>
              )}
            </div>
            <p role="status">
              {matches.length
                ? `共 ${matches.length} 條問題`
                : "搵唔到相關問題，試下輸入「地渠」或者「去水慢」。"}
            </p>
          </div>
          {groups.length > 0 && (
            <nav
              aria-label="按通渠問題分類"
              className="answer-library__categories"
            >
              {groups.map(item => (
                <a key={item.slug} href={`#${item.slug}`}>
                  {item.shortName}
                </a>
              ))}
            </nav>
          )}
          {groups.map(item => (
            <section
              id={item.slug}
              key={item.slug}
              aria-labelledby={`answer-category-${item.slug}`}
            >
              <h2 id={`answer-category-${item.slug}`}>{item.name}</h2>
              <ul>
                {matches
                  .filter(answer => answer.serviceSlug === item.slug)
                  .map(answer => (
                    <li key={answer.slug}>
                      <Link href={`/answers/${answer.slug}`}>
                        {answer.question}
                      </Link>
                    </li>
                  ))}
              </ul>
              <Link
                className="answer-library__service-link"
                href={`/services/${item.slug}`}
              >
                查詢{item.shortName}服務
              </Link>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
