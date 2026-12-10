import { trpc } from "@/lib/trpc";
import { Eye, EyeOff, LockKeyhole, PawPrint } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useLocation } from "wouter";
import { ErrorNote, InlineSpinner } from "./ui";

export default function LoginPage() {
  const [, navigate] = useLocation();
  const utils = trpc.useUtils();
  const status = trpc.admin.auth.status.useQuery(undefined, {
    retry: false,
    refetchOnWindowFocus: false,
  });
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const login = trpc.admin.auth.login.useMutation({
    onSuccess: async () => {
      await utils.admin.auth.status.invalidate();
      navigate("/admin/traffic", { replace: true });
    },
  });

  useEffect(() => {
    if (status.data?.authenticated) {
      navigate("/admin/traffic", { replace: true });
    }
  }, [status.data, navigate]);

  const passwordMissing = status.data && !status.data.passwordConfigured;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!password || login.isPending) return;
    login.mutate({ password });
  }

  return (
    <div className="adm-login">
      <aside className="adm-login-aside">
        <div className="adm-login-brand">
          <span
            className="adm-brand-mark"
            style={{ width: 48, height: 48 }}
            aria-hidden
          >
            <PawPrint size={26} />
          </span>
          <span>
            <span
              className="adm-display"
              style={{ display: "block", color: "#fff", fontSize: "1.35rem" }}
            >
              通渠熊 DrainBear
            </span>
            <span className="adm-brand-sub">管理後台</span>
          </span>
        </div>

        <h1 className="adm-display adm-login-headline">
          生意有幾多客，<span>一頁</span>睇清楚。
        </h1>

        <p className="adm-login-foot">
          網站每日有幾多人嚟、睇咗乜、留低幾多查詢；
          <br />
          加埋新工程案例，自己一手搞掂。
        </p>
      </aside>

      <main className="adm-login-main">
        <form className="adm-card adm-login-card" onSubmit={handleSubmit}>
          <h1 className="adm-display">登入後台</h1>
          <p className="adm-login-sub">輸入你嘅後台密碼就得。</p>

          {passwordMissing ? (
            <ErrorNote>
              後台未設定登入密碼。請聯絡幫你設定網站嘅同事，喺伺服器加入
              <code style={{ margin: "0 4px" }}>ADMIN_PASSWORD</code>
              環境變數。
            </ErrorNote>
          ) : null}

          {login.error && login.error.data?.code !== "PRECONDITION_FAILED" ? (
            <div style={{ marginBottom: 14 }}>
              <ErrorNote>{login.error.message}</ErrorNote>
            </div>
          ) : null}

          <div className="adm-field" style={{ marginBottom: 18 }}>
            <label className="adm-label" htmlFor="admin-password">
              密碼
            </label>
            <div style={{ position: "relative" }}>
              <LockKeyhole
                size={18}
                aria-hidden
                style={{
                  position: "absolute",
                  left: 14,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--adm-muted)",
                }}
              />
              <input
                id="admin-password"
                className="adm-input"
                style={{ paddingLeft: 42, paddingRight: 48 }}
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={event => setPassword(event.target.value)}
                placeholder="請輸入密碼"
                autoComplete="current-password"
                autoFocus
                required
              />
              <button
                type="button"
                className="adm-btn-ghost"
                onClick={() => setShowPassword(value => !value)}
                aria-label={showPassword ? "隱藏密碼" : "顯示密碼"}
                style={{
                  position: "absolute",
                  right: 4,
                  top: "50%",
                  transform: "translateY(-50%)",
                  minHeight: 40,
                  padding: "0 10px",
                  border: 0,
                  background: "transparent",
                  cursor: "pointer",
                  color: "var(--adm-muted)",
                }}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="adm-btn adm-btn-primary"
            style={{ width: "100%", minHeight: 52, fontSize: "1.05rem" }}
            disabled={login.isPending || !password}
          >
            {login.isPending ? <InlineSpinner label="登入緊…" /> : "登入"}
          </button>

          <p
            className="adm-hint"
            style={{ marginTop: 18, textAlign: "center" }}
          >
            唔記得密碼？請聯絡幫你設定網站嘅同事重設。
          </p>
        </form>
      </main>
    </div>
  );
}
