import { pageEntities } from "@/lib/pageEntities";
import {
  STARTING_PRICE_LABEL,
  SERVICE_PRICE_SPECIFICATION,
} from "../../../shared/pricing";
/**
 * 通渠熊 DrainBear — SEO 元件
 * 每頁獨立 title / description / canonical / Open Graph / JSON-LD
 */
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { SERVICE_DIRECTORY as SERVICE_PAGES } from "@/lib/navigationDirectory";
import { useEffect } from "react";

function setMeta(attr: "name" | "property", key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(
    `meta[${attr}="${key}"]`
  );

  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attr, key);
    document.head.appendChild(element);
  }

  element.setAttribute("content", content);
}

function removeMeta(attr: "name" | "property", key: string) {
  document.head
    .querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
    ?.remove();
}

function setCanonical(url: string) {
  let element = document.head.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]'
  );

  if (!element) {
    element = document.createElement("link");
    element.setAttribute("rel", "canonical");
    document.head.appendChild(element);
  }

  element.setAttribute("href", url);
}

function setAlternate(hreflang: string, url: string) {
  let element = document.head.querySelector<HTMLLinkElement>(
    `link[rel="alternate"][hreflang="${hreflang}"]`
  );

  if (!element) {
    element = document.createElement("link");
    element.setAttribute("rel", "alternate");
    element.setAttribute("hreflang", hreflang);
    document.head.appendChild(element);
  }

  element.setAttribute("href", url);
}

function setJsonLd(id: string, data: object | object[]) {
  let element = document.getElementById(id) as HTMLScriptElement | null;

  if (!element) {
    element = document.createElement("script");
    element.type = "application/ld+json";
    element.id = id;
    document.head.appendChild(element);
  }

  element.textContent = JSON.stringify(data);
}

export interface SEOProps {
  title: string;
  description: string;
  path: string;
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  imageAlt?: string;
  contentReady?: boolean;
  metadataReady?: boolean;
  metadataError?: boolean;
  jsonLd?: object | object[];
  keywords?: string;
  image?: string;
  type?: "website" | "article";
  breadcrumbs?: {
    name: string;
    path: string;
  }[];
  noindex?: boolean;
  nofollow?: boolean;
}

export default function SEO({
  title,
  description,
  path,
  canonicalUrl,
  ogTitle,
  ogDescription,
  imageAlt,
  contentReady = true,
  metadataReady = true,
  metadataError = false,
  jsonLd,
  keywords,
  image,
  type = "website",
  breadcrumbs,
  noindex = false,
  nofollow = false,
}: SEOProps) {
  const {
    settings,
    isLoading: isSiteSettingsLoading,
    hasCmsError: hasSiteSettingsError,
  } = useSiteSettings();

  useEffect(() => {
    document.documentElement.dataset.seoCmsError = String(
      metadataError || hasSiteSettingsError
    );
    if (!contentReady) {
      document.documentElement.dataset.seoReady = "false";
    }

    const cleanPath = path.split(/[?#]/)[0] || "/";
    const siteUrl = settings.siteUrl.replace(/\/+$/, "");

    const toAbsoluteUrl = (value = "/") => {
      if (/^https?:\/\//i.test(value)) return value;

      const normalizedValue = value.startsWith("/") ? value : `/${value}`;

      return new URL(normalizedValue, `${siteUrl}/`).toString();
    };

    const pageUrl = toAbsoluteUrl(cleanPath);
    const canonicalPageUrl = canonicalUrl
      ? toAbsoluteUrl(canonicalUrl)
      : pageUrl;
    const socialImage = toAbsoluteUrl(
      image || settings.defaultOgImage?.url || "/favicon-512x512.png"
    );
    const socialTitle = ogTitle || title;
    const socialDescription = ogDescription || description;

    document.documentElement.lang = "zh-Hant-HK";
    document.title = title;

    setMeta("name", "description", description);

    if (keywords) {
      setMeta("name", "keywords", keywords);
    } else {
      removeMeta("name", "keywords");
    }

    setMeta(
      "name",
      "robots",
      noindex
        ? `noindex, ${nofollow ? "nofollow" : "follow"}`
        : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
    );

    setMeta(
      "name",
      "googlebot",
      noindex
        ? `noindex, ${nofollow ? "nofollow" : "follow"}`
        : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
    );

    setCanonical(canonicalPageUrl);
    setAlternate("zh-Hant-HK", canonicalPageUrl);
    setAlternate("x-default", canonicalPageUrl);

    setMeta("property", "og:title", socialTitle);
    setMeta("property", "og:description", socialDescription);
    setMeta("property", "og:url", canonicalPageUrl);
    setMeta("property", "og:type", type);
    setMeta("property", "og:site_name", settings.businessName);
    setMeta("property", "og:locale", "zh_HK");
    setMeta("property", "og:image", socialImage);
    setMeta(
      "property",
      "og:image:alt",
      imageAlt ||
        settings.defaultOgImage?.alt ||
        `${settings.businessName}｜香港專業通渠服務`
    );

    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", socialTitle);
    setMeta("name", "twitter:description", socialDescription);
    setMeta("name", "twitter:image", socialImage);
    setMeta(
      "name",
      "twitter:image:alt",
      imageAlt ||
        settings.defaultOgImage?.alt ||
        `${settings.businessName}｜香港專業通渠服務`
    );

    // 用同一組穩定 ID 連接商家與網站，讓搜尋及答案系統識別實體關係。
    setJsonLd("jsonld-business", {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Plumber",
          "@id": `${siteUrl}/#organization`,
          name: settings.businessName,
          alternateName: ["通渠熊", "DrainBear"],
          url: `${siteUrl}/`,
          logo: {
            "@type": "ImageObject",
            url: toAbsoluteUrl("/favicon-512x512.png"),
            width: 512,
            height: 512,
          },
          image: toAbsoluteUrl(
            settings.defaultOgImage?.url || "/favicon-512x512.png"
          ),
          description: settings.businessDescription,
          subjectOf: [
            { "@id": `${siteUrl}/about#webpage` },
            { "@id": `${siteUrl}/cases#webpage` },
          ],
          priceRange: STARTING_PRICE_LABEL,
          telephone: settings.phoneE164,
          contactPoint: {
            "@type": "ContactPoint",
            "@id": `${siteUrl}/#contact`,
            name: "24小時通渠查詢",
            description:
              "電話及 WhatsApp 24 小時接受查詢；上門時間按地區、人手及設備確認。",
            telephone: settings.phoneE164,
            url: `https://wa.me/${settings.whatsappNumber.replace(/\D/g, "")}`,
            contactType: "customer service",
            areaServed: "HK",
            availableLanguage: ["zh-Hant", "zh-HK", "en"],
            // These hours describe enquiries, not guaranteed on-site staffing.
            hoursAvailable: {
              "@type": "OpeningHoursSpecification",
              dayOfWeek: [
                "Monday",
                "Tuesday",
                "Wednesday",
                "Thursday",
                "Friday",
                "Saturday",
                "Sunday",
              ].map(day => `https://schema.org/${day}`),
              opens: "00:00",
              closes: "23:59",
            },
          },
          sameAs: [settings.instagramUrl, settings.googleBusinessUrl].filter(
            (url): url is string =>
              typeof url === "string" && /^https:\/\//i.test(url)
          ),
          hasOfferCatalog: {
            "@type": "OfferCatalog",
            "@id": `${siteUrl}/services#catalog`,
            name: "通渠熊通渠服務",
            url: `${siteUrl}/services`,
            itemListElement: SERVICE_PAGES.map(service => ({
              "@type": "Offer",
              priceSpecification: SERVICE_PRICE_SPECIFICATION,
              itemOffered: {
                "@type": "Service",
                "@id": `${siteUrl}/services/${service.slug}#service`,
                name: service.name,
                url: `${siteUrl}/services/${service.slug}`,
                provider: { "@id": `${siteUrl}/#organization` },
              },
            })),
          },
          areaServed: {
            "@type": "Country",
            name: "Hong Kong",
          },
          knowsAbout: [
            "住宅通渠",
            "商業通渠",
            "高壓水槍洗渠",
            "CCTV 照喉檢測",
            "喉管淤塞預防",
          ],
        },
        {
          "@type": "WebSite",
          "@id": `${siteUrl}/#website`,
          url: `${siteUrl}/`,
          name: settings.businessName,
          alternateName: "DrainBear",
          inLanguage: "zh-Hant-HK",
          publisher: {
            "@id": `${siteUrl}/#organization`,
          },
          hasPart: [
            "/about",
            "/services",
            "/areas",
            "/guide",
            "/service-process",
            "/faq",
            "/answers",
            "/drain-diagnosis",
            "/cases",
            "/blog",
          ].map(route => ({
            "@id": `${siteUrl}${route}#webpage`,
          })),
        },
      ],
    });

    const entities = pageEntities(canonicalPageUrl, jsonLd);
    const breadcrumbId = `${canonicalPageUrl}#breadcrumb`;
    const webPageId = `${canonicalPageUrl}#webpage`;
    const mainEntities = entities.flatMap(node => {
      const id = node["@id"];
      return typeof id === "string" && id !== webPageId ? [{ "@id": id }] : [];
    });
    setJsonLd("jsonld-webpage", {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": webPageId,
      url: canonicalPageUrl,
      name: title,
      description,
      inLanguage: "zh-Hant-HK",
      isPartOf: { "@id": `${siteUrl}/#website` },
      about: { "@id": `${siteUrl}/#organization` },
      ...(breadcrumbs?.length ? { breadcrumb: { "@id": breadcrumbId } } : {}),
      ...(mainEntities.length ? { mainEntity: mainEntities } : {}),
    });

    if (entities.length) {
      setJsonLd("jsonld-page", Array.isArray(jsonLd) ? entities : entities[0]);
    } else {
      document.getElementById("jsonld-page")?.remove();
    }

    if (breadcrumbs && breadcrumbs.length > 0) {
      setJsonLd("jsonld-breadcrumb", {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "@id": breadcrumbId,
        itemListElement: breadcrumbs.map((breadcrumb, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: breadcrumb.name,
          item: toAbsoluteUrl(breadcrumb.path),
        })),
      });
    } else {
      document.getElementById("jsonld-breadcrumb")?.remove();
    }

    // Visitors get complete fallback metadata immediately. Prerender must wait
    // until the CMS has resolved so canonical/noindex overrides are not lost.
    document.documentElement.dataset.seoReady = String(
      contentReady && metadataReady && !isSiteSettingsLoading
    );
  }, [
    title,
    description,
    path,
    canonicalUrl,
    ogTitle,
    ogDescription,
    imageAlt,
    contentReady,
    metadataReady,
    metadataError,
    isSiteSettingsLoading,
    hasSiteSettingsError,
    jsonLd,
    keywords,
    image,
    type,
    breadcrumbs,
    noindex,
    nofollow,
    settings,
  ]);

  // Metadata can refresh after a visitor has started reading. Navigation
  // scrolling belongs to the route/content lifecycle, not a CMS refresh.
  useEffect(() => {
    if (!contentReady) return;

    const hash = window.location.hash.slice(1);

    if (hash) {
      let targetId = hash;

      try {
        targetId = decodeURIComponent(hash);
      } catch {
        // Malformed URL escapes should not break page metadata or navigation.
      }

      const frameId = window.requestAnimationFrame(() => {
        document.getElementById(targetId)?.scrollIntoView({
          block: "start",
        });
      });

      return () => window.cancelAnimationFrame(frameId);
    }

    window.scrollTo(0, 0);
  }, [path, contentReady]);

  return null;
}
