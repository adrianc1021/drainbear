import { trpc } from "@/lib/trpc";
import { BarChart3, HardHat, Inbox, LogOut, PawPrint } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { Link, Redirect, Route, Switch, useLocation } from "wouter";
import CaseFormPage from "./CaseFormPage";
import CasesPage from "./CasesPage";
import InquiriesPage from "./InquiriesPage";
import LoginPage from "./LoginPage";
import TrafficPage from "./TrafficPage";
import { FullScreenLoader } from "./ui";
import "./admin.css";

const NAV = [
  { href: "/admin/traffic", label: "流量總覽", icon: BarChart3 },
  { href: "/admin/cases", label: "工程案例", icon: HardHat },
  { href: "/admin/inquiries", label: "客戶查詢", icon: Inbox },
] as const;

function isActive(location: string, href: string): boolean {
  return location === href || location.startsWith(`${href}/`);
}

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="adm-brand" style={compact ? { padding: 0 } : undefined}>
      <span className="adm-brand-mark" aria-hidden>
        <PawPrint size={22} />
      </span>
      <span>
        <span
          className="adm-display adm-brand-name"
          style={{ display: "block" }}
        >
          通渠熊
        </span>
        <span className="adm-brand-sub">DrainBear 管理後台</span>
      </span>
    </div>
  );
}

function AdminShell({ children }: { children: ReactNode }) {
  const [location, navigate] = useLocation();
  const utils = trpc.useUtils();
  const logout = trpc.admin.auth.logout.useMutation({
    onSuccess: async () => {
      await utils.admin.auth.status.invalidate();
      navigate("/admin/login", { replace: true });
    },
  });

  return (
    <div className="adm-shell">
      <aside className="adm-sidebar">
        <Brand />
        <nav className="adm-nav" aria-label="後台主選單">
          {NAV.map(item => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="adm-navbtn"
                data-active={isActive(location, item.href) ? "true" : "false"}
              >
                <Icon size={20} aria-hidden />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="adm-sidebar-foot">
          <button
            type="button"
            className="adm-navbtn"
            style={{ width: "100%", padding: "10px 14px" }}
            onClick={() => logout.mutate()}
            disabled={logout.isPending}
          >
            <LogOut size={20} aria-hidden />
            {logout.isPending ? "登出緊…" : "登出"}
          </button>
          <p style={{ margin: "10px 4px 0" }}>
            <a href="/" target="_blank" rel="noreferrer">
              開啟公開網站 ↗
            </a>
          </p>
        </div>
      </aside>

      <div className="adm-main">
        <div className="adm-topbar">
          <Brand compact />
          <button
            type="button"
            className="adm-navbtn"
            style={{ padding: "8px 10px" }}
            onClick={() => logout.mutate()}
            aria-label="登出"
          >
            <LogOut size={20} />
          </button>
        </div>
        <div className="adm-content">{children}</div>
      </div>

      <nav className="adm-bottomnav" aria-label="後台快速選單">
        {NAV.map(item => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              data-active={isActive(location, item.href) ? "true" : "false"}
            >
              <Icon size={22} aria-hidden />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

function AdminPages() {
  return (
    <Switch>
      <Route path="/admin">
        <Redirect to="/admin/traffic" />
      </Route>
      <Route path="/admin/traffic" component={TrafficPage} />
      <Route path="/admin/cases" component={CasesPage} />
      <Route path="/admin/cases/new" component={CaseFormPage} />
      <Route path="/admin/cases/:id" component={CaseFormPage} />
      <Route path="/admin/inquiries" component={InquiriesPage} />
      <Route>
        <Redirect to="/admin/traffic" />
      </Route>
    </Switch>
  );
}

function AuthedShell() {
  const { data, isLoading } = trpc.admin.auth.status.useQuery(undefined, {
    retry: false,
    refetchOnWindowFocus: false,
  });

  if (isLoading) {
    return <FullScreenLoader />;
  }
  if (!data?.authenticated) {
    return <Redirect to="/admin/login" replace />;
  }
  return (
    <AdminShell>
      <AdminPages />
    </AdminShell>
  );
}

export default function AdminApp() {
  const [location] = useLocation();
  const isLogin = location === "/admin/login";

  // 登入頁同其他後台頁各自有版面；統一外層 admin-root 提供設計 token。
  return (
    <div className="admin-root">
      {isLogin ? (
        <Switch>
          <Route path="/admin/login" component={LoginPage} />
          <Route>
            <Redirect to="/admin/login" replace />
          </Route>
        </Switch>
      ) : (
        <AuthedShell />
      )}
    </div>
  );
}
