import { describe, expect, it } from "vitest";
import { DRAIN_ANSWERS } from "../../../shared/drainAnswers";
import { matchesQuestion } from "./answerSearch";
import { pageEntities } from "./pageEntities";
import { QUOTATION_SCOPES, quoteScopeLink } from "./quotationGuide";
import { SERVICE_PAGES } from "./serviceData";

describe("site search and answer paths", () => {
  it.each([
    ["馬桶", "坐廁"],
    ["隔油井", "隔油池"],
    ["星盆 倒流", "鋅盤倒灌"],
    ["ＣＣＴＶ", "照喉"],
  ])("matches local wording %s", (alias, canonical) => {
    const search = (q: string) =>
      DRAIN_ANSWERS.filter(item => matchesQuestion(item, q));
    expect(search(alias).length).toBeGreaterThan(0);
    expect(search(alias)).toEqual(search(canonical));
    expect(search("沒有呢條問題xyz")).toHaveLength(0);
    expect(search("  ")).toEqual(DRAIN_ANSWERS);
  });

  it("links every topic to exactly one cost scope and back to its service FAQ", () => {
    const slugs = SERVICE_PAGES.map(page => page.slug);
    expect(QUOTATION_SCOPES.map(item => item.slug).sort()).toEqual(
      slugs.sort()
    );
    expect(
      new Set(DRAIN_ANSWERS.map(item => quoteScopeLink(item.serviceSlug)))
    ).toEqual(new Set(slugs.map(slug => "/guide#scope-" + slug)));
    for (const scope of QUOTATION_SCOPES) {
      const service = SERVICE_PAGES.find(page => page.slug === scope.slug)!;
      const [path, index] = scope.href.split("#service-answer-");
      expect(path).toBe("/services/" + service.slug);
      expect(service.faqs[Number(index) - 1]?.question).toBeTruthy();
    }
  });

  it("uses real answer links, retaining individual citations and authored identifiers", () => {
    const url = "https://drainbearhk.com/guide";
    const question = {
      url: url + "#quote-tools",
      acceptedAnswer: { text: "測試", citation: [url] },
    };
    const faq = { "@type": "FAQPage", mainEntity: [question] };
    const saved = structuredClone(faq);
    expect(pageEntities(url, faq)[0]).toMatchObject({
      "@id": url + "#faq",
      mainEntity: [
        {
          "@id": question.url,
          acceptedAnswer: { url: question.url, citation: [url] },
        },
      ],
    });
    expect(
      pageEntities(url, { ...faq, "@id": url + "#webpage" })[0]["@id"]
    ).toBe(url + "#webpage");
    expect(faq).toEqual(saved);
  });
});
