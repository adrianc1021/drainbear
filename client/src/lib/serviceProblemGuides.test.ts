import { describe, expect, it } from "vitest";
import { QUOTATION_SCOPES } from "./quotationGuide";
import { SERVICE_PAGES } from "./serviceData";
import { SERVICE_PROBLEM_GUIDES } from "./serviceProblemGuides";

describe("service guidance coverage", () => {
  it("offers unique FAQ shortcuts for each service", () => {
    for (const service of SERVICE_PAGES) {
      const labels = service.faqs.flatMap(faq =>
        faq.shortcut ? [faq.shortcut] : []
      );
      expect(labels.length, service.slug).toBeGreaterThanOrEqual(3);
      expect(new Set(labels).size, service.slug).toBe(labels.length);
    }
  });

  it("keeps quotation guidance linked to the relevant service answer", () => {
    const topics: Record<string, RegExp> = {
      "toilet-unblocking": /拆坐廁/,
      "bathroom-drain-unblocking": /拆隔氣/,
      "high-pressure-jetting": /收費/,
      "cctv-drain-inspection": /報告/,
    };
    for (const [slug, topic] of Object.entries(topics)) {
      const link = QUOTATION_SCOPES.find(scope =>
        scope.href.startsWith(`/services/${slug}#`)
      );
      const id = link?.href.split("#service-answer-")[1];
      const service = SERVICE_PAGES.find(page => page.slug === slug);
      expect(service?.faqs[Number(id) - 1]?.question, slug).toMatch(topic);
    }
  });

  it("provides a distinct visible guide and enquiry message for every published service", () => {
    const slugs = SERVICE_PAGES.map(service => service.slug).sort();
    expect(Object.keys(SERVICE_PROBLEM_GUIDES).sort()).toEqual(slugs);
    const guides = Object.values(SERVICE_PROBLEM_GUIDES);
    expect(new Set(guides.map(guide => guide.intro)).size).toBe(slugs.length);
    expect(new Set(guides.map(guide => guide.message)).size).toBe(slugs.length);
    for (const guide of guides) {
      expect(guide.firstSteps.length).toBeGreaterThan(0);
      expect(guide.observations.length).toBeGreaterThan(0);
      expect(guide.help.length).toBeGreaterThan(0);
    }
  });
});
