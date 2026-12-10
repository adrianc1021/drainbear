import { legacyGuideRedirect, publicDocumentStatus } from "./indexingRoutes";
import express, { type Express } from "express";
import fs from "fs";
import { type Server } from "http";
import { nanoid } from "nanoid";
import path from "path";
import { createServer as createViteServer } from "vite";
import {
  DISTRICT_SLUGS as DISTRICT_ROUTE_SLUGS,
  SERVICE_SLUGS,
  COMPANY_ROUTES,
  RESOURCE_ROUTES,
  ANSWER_ROUTES,
} from "../../shared/publicRoutes";
import viteConfig from "../../vite.config";
import { RECORDED_VIDEO_CASES } from "../../shared/recordedVideoCases";

const STATIC_PUBLIC_ROUTES = new Set([
  "/",
  "/services",
  "/drain-diagnosis",
  "/service-process",
  "/guide",
  "/areas",
  "/faq",
  "/blog",
  "/cases",
  "/thanks",
  "/404",
  ...COMPANY_ROUTES,
  ...RESOURCE_ROUTES,
  ...ANSWER_ROUTES,
  ...RECORDED_VIDEO_CASES.map(study => `/cases/${study.slug}`),
]);

const DISTRICT_SLUGS = new Set<string>(DISTRICT_ROUTE_SLUGS);
const SERVICE_ROUTE_SLUGS = new Set<string>(SERVICE_SLUGS);

interface RouteManifest {
  routes?: string[];
}

function normalizePath(urlPath: string) {
  if (urlPath === "/") return "/";
  return urlPath.replace(/\/+$/, "");
}

function getTrailingSlashRedirect(url: string, pathname: string) {
  const rawPathname = url.split("?")[0] || "/";

  if (rawPathname === "/" || !rawPathname.endsWith("/")) {
    return null;
  }

  return `${pathname}${url.slice(rawPathname.length)}`;
}

export function isStaticPublicRoute(urlPath: string) {
  const pathname = normalizePath(urlPath);

  if (STATIC_PUBLIC_ROUTES.has(pathname)) {
    return true;
  }

  const districtMatch = pathname.match(/^\/areas\/([a-z0-9-]+)$/);
  const serviceMatch = pathname.match(/^\/services\/([a-z0-9-]+)$/);

  if (serviceMatch) return SERVICE_ROUTE_SLUGS.has(serviceMatch[1]);

  return districtMatch ? DISTRICT_SLUGS.has(districtMatch[1]) : false;
}

function isPotentialBlogRoute(urlPath: string) {
  return /^\/blog\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(normalizePath(urlPath));
}

function isPotentialCaseRoute(urlPath: string) {
  return /^\/cases\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(normalizePath(urlPath));
}

function getPrerenderFilePath(distPath: string, urlPath: string) {
  const pathname = normalizePath(urlPath);

  if (pathname === "/") {
    return path.resolve(distPath, "index.html");
  }

  return path.resolve(distPath, `${pathname.slice(1)}.html`);
}

function loadPrerenderRoutes(distPath: string) {
  const manifestPath = path.resolve(distPath, "..", "prerender", "routes.json");

  try {
    const manifest = JSON.parse(
      fs.readFileSync(manifestPath, "utf8")
    ) as RouteManifest;

    return new Set((manifest.routes ?? []).map(route => normalizePath(route)));
  } catch (error) {
    console.warn(
      `Unable to load prerender route manifest: ${manifestPath}`,
      error
    );

    return new Set<string>();
  }
}

function applyRobotsHeaders(
  pathname: string,
  isKnownRoute: boolean,
  res: express.Response
) {
  if (pathname === "/thanks") {
    res.set("X-Robots-Tag", "noindex, nofollow");
  } else if (pathname === "/404") {
    res.set("X-Robots-Tag", "noindex, follow");
  } else if (!isKnownRoute) {
    res.set("X-Robots-Tag", "noindex, follow");
  }
}

export async function setupVite(app: Express, server: Server) {
  app.use((req, res, next) => {
    const destination = legacyGuideRedirect(req.originalUrl);
    if (destination) return res.redirect(301, destination);
    return next();
  });
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true as const,
  };

  const projectConfig =
    typeof viteConfig === "function"
      ? await viteConfig({ command: "serve", mode: "development" })
      : await viteConfig;
  const vite = await createViteServer({
    ...projectConfig,
    configFile: false,
    server: serverOptions,
    appType: "custom",
  });

  app.use(vite.middlewares);

  app.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    const pathname = normalizePath(url.split("?")[0] || "/");

    try {
      const clientTemplate = path.resolve(
        import.meta.dirname,
        "../..",
        "client",
        "index.html"
      );

      let template = await fs.promises.readFile(clientTemplate, "utf8");

      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );

      const page = await vite.transformIndexHtml(url, template);

      // 開發環境允許合法格式 Blog Slug，實際文章由 Sanity 查詢。
      const isKnownRoute =
        isStaticPublicRoute(pathname) ||
        isPotentialBlogRoute(pathname) ||
        isPotentialCaseRoute(pathname);

      const trailingSlashRedirect = getTrailingSlashRedirect(url, pathname);

      if (isKnownRoute && trailingSlashRedirect) {
        return res.redirect(301, trailingSlashRedirect);
      }

      applyRobotsHeaders(pathname, isKnownRoute, res);

      res
        .status(publicDocumentStatus(pathname, isKnownRoute))
        .set({ "Content-Type": "text/html" })
        .end(page);
    } catch (error) {
      vite.ssrFixStacktrace(error as Error);
      next(error);
    }
  });
}

export function serveStatic(app: Express) {
  const distPath =
    process.env.NODE_ENV === "development"
      ? path.resolve(import.meta.dirname, "../..", "dist", "public")
      : path.resolve(import.meta.dirname, "public");

  if (!fs.existsSync(distPath)) {
    console.error(`Could not find build directory: ${distPath}`);
  }

  const prerenderRoutes = loadPrerenderRoutes(distPath);
  app.use((req, res, next) => {
    const destination = legacyGuideRedirect(req.originalUrl);
    if (destination) return res.redirect(301, destination);
    // The directly accessible error document is an error too, even with .html.
    if (/^\/404(?:\.html)?\/?$/.test(req.path)) {
      const document = path.resolve(distPath, "404.html");
      if (fs.existsSync(document)) {
        return res
          .status(404)
          .set("X-Robots-Tag", "noindex, follow")
          .sendFile(document);
      }
    }
    return next();
  });

  app.use(
    express.static(distPath, {
      index: false,
      redirect: false,
      setHeaders(res, filePath) {
        const relativeFile = path
          .relative(distPath, filePath)
          .split(path.sep)
          .join("/");
        // Vite changes this URL whenever content changes, so returning visitors
        // can reuse bundles without revalidation. Never apply this to HTML or
        // replaceable public images, which must pick up the next deployment.
        const fingerprintedAsset =
          /^assets\/.+-[\w-]{8,}\.(?:js|css|woff2?|ttf|otf|png|jpe?g|webp|avif|svg)$/i.test(
            relativeFile
          );
        res.setHeader(
          "Cache-Control",
          fingerprintedAsset
            ? "public, max-age=31536000, immutable"
            : "public, max-age=0, must-revalidate"
        );
      },
    })
  );

  app.use("*", (req, res) => {
    const url = req.originalUrl;
    const pathname = normalizePath(url.split("?")[0] || "/");

    // 後台 SPA（/admin、/admin/login、/admin/cases…）：一律交返 index.html，
    // 由前端路由處理；唔會被當成 404，亦唔會預先渲染或收錄。
    if (pathname === "/admin" || pathname.startsWith("/admin/")) {
      res.set("X-Robots-Tag", "noindex, nofollow");
      return res
        .status(200)
        .set("Cache-Control", "no-store")
        .sendFile(path.resolve(distPath, "index.html"));
    }

    const isKnownRoute =
      isStaticPublicRoute(pathname) || prerenderRoutes.has(pathname);

    const trailingSlashRedirect = getTrailingSlashRedirect(url, pathname);

    if (isKnownRoute && trailingSlashRedirect) {
      return res.redirect(301, trailingSlashRedirect);
    }

    applyRobotsHeaders(pathname, isKnownRoute, res);

    if (isKnownRoute) {
      const prerenderFile = getPrerenderFilePath(distPath, pathname);

      if (fs.existsSync(prerenderFile)) {
        return res
          .status(publicDocumentStatus(pathname, true))
          .sendFile(prerenderFile);
      }

      console.warn(`Prerendered HTML not found for ${pathname}`);
    }

    if (!isKnownRoute) {
      const notFoundFile = path.resolve(distPath, "404.html");

      if (fs.existsSync(notFoundFile)) {
        return res.status(404).sendFile(notFoundFile);
      }
    }

    return res
      .status(publicDocumentStatus(pathname, isKnownRoute))
      .sendFile(path.resolve(distPath, "index.html"));
  });
}
