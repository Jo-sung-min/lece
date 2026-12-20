"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Script from "next/script";
import { ChevronDown, LayoutGrid, LoaderCircle, LogOut, RefreshCw, ShieldCheck } from "lucide-react";
import { Brand } from "@/components/navigation";
import { appName, useAdminData, type Access, type App, type Overview } from "./admin-api";
import { AdminContext, AdminNavigation } from "./admin-context";
import Reports, { timestamp } from "./reports";
import { canManageOrders } from "./refund-policy";
import RefundPanel from "./refund-panel";
import s from "./admin.module.css";

type GoogleIdentity = {
  initialize: (options: {
    client_id: string;
    ux_mode: "popup";
    callback: (result: { credential: string }) => void;
  }) => void;
  renderButton: (element: HTMLElement, options: Record<string, string | number | (() => void)>) => void;
  disableAutoSelect: () => void;
};

function identity() {
  return (window as Window & { google?: { accounts?: { id?: GoogleIdentity } } }).google?.accounts?.id;
}

function Feedback({ message, retry }: { message: string; retry?: () => void }) {
  return (
    <div className={s.feedback} role={retry ? "alert" : "status"}>
      {!retry && <LoaderCircle className={s.spin} size={19} aria-hidden />}
      <span>{message}</span>
      {retry && <button className={s.control} onClick={retry}>다시 시도</button>}
    </div>
  );
}

function Header({ email, logout }: { email?: string; logout?: () => void }) {
  return (
    <header className={s.header}>
      <div className={s.wrap}>
        <a href="/" aria-label="루체 홈" className={s.logo}><Brand /></a>
        <span className={s.section}>앱 관리</span>
        {email && <span className={s.identity} title={email}>{email}</span>}
        {logout && <button className={s.control} onClick={logout} aria-label="로그아웃">
          <LogOut size={16} aria-hidden /><span>로그아웃</span>
        </button>}
      </div>
    </header>
  );
}

function SignIn({ clientId, onLogin, onRetry }: {
  clientId: string;
  onLogin: (token: string) => void;
  onRetry: () => void;
}) {
  const element = useRef<HTMLDivElement>(null);
  const rendered = useRef(false);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    if (status !== "loading") return;
    const timeout = window.setTimeout(() => setStatus("error"), 15_000);
    return () => window.clearTimeout(timeout);
  }, [status]);

  function render() {
    const gis = identity();
    const container = element.current;
    if (rendered.current) return;
    if (!gis || !container) return setStatus("error");
    rendered.current = true;
    try {
      gis.initialize({
        client_id: clientId,
        ux_mode: "popup",
        callback: ({ credential }) => {
          if (!element.current || element.current.closest("[hidden]")) return;
          if (credential) onLogin(credential);
          else setStatus("error");
        },
      });
      gis.renderButton(container, {
        theme: "outline", size: "large", shape: "rectangular", locale: "ko",
        text: "signin_with", width: Math.min(320, container.clientWidth),
        click_listener: onRetry,
      });
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }

  return (
    <>
      <Script src="https://accounts.google.com/gsi/client" onReady={render} onError={() => setStatus("error")} />
      <div className={s.google} ref={element} hidden={status === "error"} />
      {status === "loading" && <Feedback message="Google 로그인 준비 중" />}
      {status === "error" && <Feedback message="Google 로그인을 열 수 없습니다." retry={() => window.location.reload()} />}
    </>
  );
}

type SessionProps = { token: string; end: (status?: number) => void };

function AppReport({ app, token, end, refundApps }: SessionProps & { app: App; refundApps?: string[] }) {
  const path = "/apps/" + encodeURIComponent(app.id) + "/overview";
  const { result, reload, refresh } = useAdminData<Overview>(path, token, end);
  const data = result.state === "ready" && result.data.app?.id === app.id ? result.data : null;

  return (
    <>
      <div className={s.toolbar}>
        <h1>운영 현황</h1>
        <div className={s.sync}>
          {data && <time dateTime={data.asOf}>{timestamp(data.asOf)} 기준 · KST</time>}
          <button className={s.control} onClick={reload} disabled={result.state === "loading"} aria-label="현황 새로고침">
            <RefreshCw size={15} aria-hidden /><span>새로고침</span>
          </button>
        </div>
      </div>
      {result.state === "loading" ? <Feedback message="운영 현황을 불러오는 중" /> :
        data ? <Reports data={data}>
          {canManageOrders(app.id, refundApps) &&
            <RefundPanel app={app} token={token} end={end} onRefund={refresh} />}
        </Reports> :
        <Feedback message={result.state === "error" ? result.message : "선택한 앱의 데이터를 확인할 수 없습니다."} retry={reload} />}
    </>
  );
}

function Dashboard({ token, end, children }: SessionProps & { children: React.ReactNode }) {
  const { result, reload } = useAdminData<Access>("/apps", token, end);
  const [selection, setSelection] = useState("");
  const apps = result.state === "ready" ? result.data.apps : [];
  const app = apps.find(({ id }) => id === selection) ?? apps.find(({ id }) => id === "deadair") ?? apps[0];

  return (
    <>
      <Header email={result.state === "ready" ? result.data.email : undefined} logout={() => end()} />
      <main className={s.wrap}>
        {result.state === "loading" ? <Feedback message="관리 권한을 확인하는 중" /> :
          result.state === "error" ? <Feedback message={result.message} retry={reload} /> :
          !app ? <Feedback message="조회할 수 있는 앱이 없습니다. 관리자 권한을 확인해 주세요." retry={reload} /> :
          <>
            <div className={s.context}>
              <label className={s.picker}>
                {app.id === "deadair"
                  ? <img src="/apps/zombie-random-defense/icon.webp" alt="" width="40" height="40" />
                  : <span className={s.placeholder}><LayoutGrid size={21} aria-hidden /></span>}
                <span className={s.appName}>{appName(app)}</span>
                <ChevronDown aria-hidden size={20} />
                <select aria-label="조회할 앱 선택" value={app.id} onChange={e => setSelection(e.target.value)}>
                  {apps.map(item => <option key={item.id} value={item.id}>{appName(item)} · {item.id}</option>)}
                </select>
              </label>
              <span className={s.badge} data-state={app.enabled ? "active" : "revoked"}>
                {app.enabled ? "활성" : "비활성"}
              </span>
              <AdminNavigation />
            </div>
            <AdminContext.Provider value={{ app, report: <AppReport key={app.id} app={app} token={token} end={end}
              refundApps={result.data.refundApps} /> }}>
              {children}
            </AdminContext.Provider>
          </>}
      </main>
    </>
  );
}

// Display only. The API verifies the credential and authorizes each request.
function displayClaims(token: string): { exp?: number; email?: string; sub?: string } | null {
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const bytes = Uint8Array.from(atob(payload), char => char.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}

function displayLifetime(token: string) {
  const exp = displayClaims(token)?.exp;
  if (typeof exp !== "number" || !Number.isFinite(exp)) return 3_600_000;
  return Math.max(0, Math.min(3_600_000, exp * 1000 - Date.now()));
}

function accountHint(token: string) {
  const { email, sub } = displayClaims(token) ?? {};
  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+$/.test(email)) return null;
  if (typeof sub !== "string" || !/^\d{1,255}$/.test(sub)) return null;
  return { email, sub };
}

export default function AdminConsole({ children }: { children: React.ReactNode }) {
  const { result, reload } = useAdminData<{ googleClientId: string | null }>("/config");
  const [token, setToken] = useState("");
  const [reason, setReason] = useState<{ status: number; account: ReturnType<typeof accountHint> }>();
  const end = useCallback((status?: number) => {
    setReason(status ? { status, account: status === 403 && token ? accountHint(token) : null } : undefined);
    setToken("");
    identity()?.disableAutoSelect();
  }, [token]);

  useEffect(() => {
    if (!token && !reason) return;
    const expiry = token ? window.setTimeout(() => end(401), displayLifetime(token)) : undefined;
    const leave = () => end();
    window.addEventListener("pagehide", leave);
    return () => {
      window.clearTimeout(expiry);
      window.removeEventListener("pagehide", leave);
    };
  }, [token, reason, end]);

  return (
    <div className={s.shell}>
      {token && <Dashboard token={token} end={end}>{children}</Dashboard>}
      <div hidden={Boolean(token)}>
          <Header />
          <main className={s.gate}>
            <div className={s.login}>
              <span className={s.lock}><ShieldCheck size={30} strokeWidth={1.8} aria-hidden /></span>
              <h1>관리자 로그인</h1>
              <p>루체 앱 관리 권한이 있는<br />Google 계정으로 로그인해 주세요.</p>
              {reason && <div className={s.reason} role="alert">{reason.status === 403
                ? "이 계정에는 관리 권한이 없습니다. 다른 계정을 선택해 주세요."
                : "인증이 만료됐습니다. 다시 로그인해 주세요."}</div>}
              {result.state === "loading" ? <Feedback message="로그인 설정 확인 중" /> :
                result.state === "error" ? <Feedback message={result.message} retry={reload} /> :
                !result.data.googleClientId ? <Feedback message="관리자 로그인이 아직 설정되지 않았습니다." retry={reload} /> :
                <SignIn clientId={result.data.googleClientId}
                  onRetry={() => setReason(undefined)}
                  onLogin={credential => {
                    setReason(undefined);
                    setToken(credential);
                  }} />}
              {reason?.account &&
                <details className={s.accountHint}>
                  <summary>로그인한 Google 계정 확인</summary>
                  <dl>
                    <dt>이메일</dt>
                    <dd>{reason.account.email}</dd>
                    <dt>Google 계정 고유 번호</dt>
                    <dd>{reason.account.sub}</dd>
                  </dl>
                  <p>접근 권한을 신청할 때는 이 두 항목만 담당 관리자에게 알려 주세요.</p>
                </details>}
            </div>
          </main>
      </div>
    </div>
  );
}
