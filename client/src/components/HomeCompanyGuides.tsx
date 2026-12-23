import { trackNavClick } from "@/lib/analytics";
import { ArrowRight } from "lucide-react";
import { Link } from "wouter";

const GUIDES = [
  {
    slug: "choosing-professional-drain-company",
    title: "點比較通渠方案？",
    description: "按洗手盆、坐廁或高壓通渠需要，核對工序同案例。",
  },
  {
    slug: "drain-company-reviews-red-flags",
    title: "網上評價可信嗎？",
    description: "對照廣告、顧客評論同實際報價。",
  },
  {
    slug: "hong-kong-drain-cleaning-price-guide",
    title: "通渠收費點計？",
    description: "睇吓施工入口、拆裝同工具點影響價錢。",
  },
] as const;

export default function HomeCompanyGuides() {
  return (
    <section
      className="brand-section home-company-guides"
      aria-labelledby="home-company-guides-heading"
    >
      <div className="container">
        <h2
          id="home-company-guides-heading"
          className="font-display text-2xl font-black text-navy md:text-3xl"
        >
          香港通渠公司點揀？
        </h2>
        <nav
          aria-label="通渠公司與收費指南"
          className="home-company-guides__links"
        >
          {GUIDES.map((guide, index) => (
            <Link
              key={guide.slug}
              href={`/blog/${guide.slug}`}
              onClick={() =>
                trackNavClick("blog_post", {
                  article_slug: guide.slug,
                  cta_location: "home_company_guides",
                  destination_url: `/blog/${guide.slug}`,
                })
              }
              className="home-company-guides__link"
            >
              <img
                src={`/images/home/knowledge-${index}.webp`}
                width="788"
                height="292"
                alt="通渠服務示意插圖"
                loading="lazy"
                decoding="async"
              />
              <h3 className="text-lg font-bold text-navy">
                {guide.title} <ArrowRight aria-hidden="true" />
              </h3>
              <p className="mt-2 text-base leading-relaxed text-navy/75">
                {guide.description}
              </p>
            </Link>
          ))}
        </nav>
        <nav
          aria-label="通渠公司委託準備"
          className="mt-6 flex flex-wrap gap-x-8 gap-y-3"
        >
          <Link
            href="/blog/drain-company-quotation-receipt-warranty"
            className="inline-flex min-h-11 items-center gap-2 font-bold underline underline-offset-4"
          >
            核對報價加項、收據同保養{" "}
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
          <Link
            href="/blog/hong-kong-drain-company-property-commissioning"
            className="inline-flex min-h-11 items-center gap-2 font-bold underline underline-offset-4"
          >
            物業通渠工程範圍同交接清單{" "}
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
        </nav>
      </div>
    </section>
  );
}
