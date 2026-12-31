import { describe, expect, it } from "vitest";
import { mapSanityBlogPost } from "./blogRepository";
import {
  applyQueryIntentRevision,
  queryIntentDate,
  QUERY_INTENT_REVISIONS,
} from "./queryIntentRevision";
import { quoteScopeLink } from "./quotationGuide";
import type { SanityBlogPost } from "./sanity/types";

describe("query-led editorial additions", () => {
  it.each([
    "why-not-drain-cleaner",
    "cctv-drain-inspection-hong-kong-guide",
    "building-main-drain-vs-unit-branch-pipe",
    "high-pressure-drain-cleaning-vs-spring-machine",
  ])("preserves original CMS content and publication for %s", slug => {
    const source = {
      _id: "original",
      slug,
      title: "原題",
      excerpt: "原摘要",
      category: "home-prevention",
      publishedAt: "2026-08-10",
      updatedAt: "2026-09-01",
      coverImage: { url: "/original.webp" },
      body: [
        {
          _type: "block",
          _key: "original",
          style: "normal",
          children: [
            {
              _type: "span",
              _key: "text",
              marks: [],
              text: "原有施工內容與來源。",
            },
          ],
          markDefs: [],
        },
      ],
    } as unknown as SanityBlogPost;
    const saved = structuredClone(source);
    const post = mapSanityBlogPost(source);
    expect(source).toEqual(saved);
    expect(post.date).toBe(source.publishedAt);
    expect(post.coverImage).toEqual(source.coverImage);
    expect(JSON.stringify(post.body)).toContain("原有施工內容與來源。");
    const revisions: Record<string, string> = {
      "building-main-drain-vs-unit-branch-pipe": "2026-11-20",
      "high-pressure-drain-cleaning-vs-spring-machine": "2026-12-31",
    };
    expect(post.updatedAt).toBe(revisions[slug] ?? "2026-10-26");
    expect(post.seo?.metaTitle).toBe(post.title);
    const oldFaq = { question: "原有問題", answer: "原有答案" };
    expect(
      applyQueryIntentRevision({ ...post, faqs: [oldFaq] }).faqs?.[0]
    ).toEqual(oldFaq);
    expect(applyQueryIntentRevision(post).faqs).toEqual(post.faqs);
  });
  it("keeps both existing jetting answer links in order and adds the equipment change question", () => {
    const slug = "high-pressure-drain-cleaning-vs-spring-machine";
    const revision = QUERY_INTENT_REVISIONS[slug];
    expect(revision.href).toBe(quoteScopeLink("high-pressure-jetting"));
    expect(revision.faqs.map(item => item.question)).toEqual([
      "高壓通渠收費點計？",
      "通渠彈弓同高壓水槍，係咪要兩樣都用？",
      expect.stringContaining("轉用高壓通渠機"),
    ]);
    expect(queryIntentDate(slug, "2027-01-01")).toBe("2027-01-01");
  });
  it("does not backdate later content or revise unrelated pages", () => {
    expect(queryIntentDate("why-not-drain-cleaner", "2026-10-27")).toBe(
      "2026-10-27"
    );
    expect(queryIntentDate("unrelated", "2026-09-01")).toBe("2026-09-01");
  });
});
