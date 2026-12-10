import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { lazy, Suspense, useEffect } from "react";
import { PawLoader } from "@/components/ui/paw-loader";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import Layout from "./components/Layout";
import TrpcProvider from "./components/TrpcProvider";
import Home from "./pages/Home";
import { ContactHandoffProvider } from "./contexts/ContactHandoffContext";
import { SiteSettingsProvider } from "./contexts/SiteSettingsContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import { initAnalytics, trackPageView } from "./lib/analytics";
import { recordSiteView } from "./lib/siteTraffic";
import {
  loadAreas,
  loadAbout,
  loadCustomerJourney,
  loadBlog,
  loadBlogPost,
  loadCaseStudies,
  loadCaseStudyDetail,
  loadDrainDiagnosis,
  loadDistrict,
  loadFAQ,
  loadGuide,
  loadNotFound,
  loadServiceDetail,
  loadServices,
  loadServiceProcess,
  loadThanks,
} from "./lib/routePrefetch";

const About = lazy(loadAbout);
const CustomerJourney = lazy(loadCustomerJourney);
const Services = lazy(loadServices);
const ServiceDetail = lazy(loadServiceDetail);
const DrainDiagnosis = lazy(loadDrainDiagnosis);
const ServiceProcess = lazy(loadServiceProcess);
const Areas = lazy(loadAreas);
const District = lazy(loadDistrict);
const FAQ = lazy(loadFAQ);
const Blog = lazy(loadBlog);
const BlogPost = lazy(loadBlogPost);
const CaseStudies = lazy(loadCaseStudies);
const CaseStudyDetail = lazy(loadCaseStudyDetail);
const Guide = lazy(loadGuide);
const Thanks = lazy(loadThanks);
const NotFound = lazy(loadNotFound);
const ConsumerAlerts = lazy(() => import("./pages/ConsumerAlerts"));
const DrainAnswers = lazy(() => import("./pages/DrainAnswers"));
const AdminApp = lazy(() => import("./admin/AdminApp"));

initAnalytics();

function PageViewTracker() {
  const [location] = useLocation();

  useEffect(() => {
    // 後台唔計入公開網站流量（GA4 同自建記錄都跳過）。
    if (location === "/admin" || location.startsWith("/admin/")) return;

    // 包括首次載入；gtag config 已設 send_page_view:false。
    // 稍候 SEO effect 寫入 title 後才送出。
    const id = window.setTimeout(() => {
      trackPageView(location);
      recordSiteView(location);
    }, 150);

    return () => window.clearTimeout(id);
  }, [location]);

  return null;
}

function RouteLoadingFallback() {
  return (
    <div className="flex min-h-[55vh] flex-col items-center justify-center gap-3 bg-white">
      <PawLoader size={48} />
      {/* Visible label for sighted users; aria-hidden because PawLoader already
          announces role="status" aria-label="載入中" to screen readers. */}
      <span aria-hidden="true" className="text-sm font-medium text-navy/60">
        載入中…
      </span>
    </div>
  );
}

function Router() {
  const [location] = useLocation();

  // 後台有自己一套版面同設計語言，唔用公開網站嘅 Layout（導航、CTA 列等）。
  if (location === "/admin" || location.startsWith("/admin/")) {
    return (
      <Suspense fallback={<RouteLoadingFallback />}>
        <AdminApp />
      </Suspense>
    );
  }

  return (
    <Layout>
      <Suspense fallback={<RouteLoadingFallback />}>
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/about" component={About} />
          <Route path="/customers/:slug" component={CustomerJourney} />
          <Route path="/services" component={Services} />
          <Route path="/services/:slug" component={ServiceDetail} />
          <Route path="/drain-diagnosis" component={DrainDiagnosis} />
          <Route path="/service-process" component={ServiceProcess} />
          <Route path="/guide" component={Guide} />
          <Route path="/areas" component={Areas} />
          <Route path="/areas/:slug" component={District} />
          <Route path="/blog" component={Blog} />
          <Route path="/blog/:slug" component={BlogPost} />
          <Route path="/cases" component={CaseStudies} />
          <Route path="/cases/:slug" component={CaseStudyDetail} />
          <Route path="/faq" component={FAQ} />
          <Route path="/consumer-alerts" component={ConsumerAlerts} />
          <Route path="/answers" component={DrainAnswers} />
          <Route path="/answers/:slug" component={DrainAnswers} />
          <Route path="/thanks" component={Thanks} />
          <Route path="/404" component={NotFound} />
          <Route component={NotFound} />
        </Switch>
      </Suspense>
    </Layout>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <SiteSettingsProvider>
        <ThemeProvider defaultTheme="light">
          <TrpcProvider>
            <ContactHandoffProvider>
              <TooltipProvider>
                <Toaster />
                <PageViewTracker />
                <Router />
              </TooltipProvider>
            </ContactHandoffProvider>
          </TrpcProvider>
        </ThemeProvider>
      </SiteSettingsProvider>
    </ErrorBoundary>
  );
}

export default App;
