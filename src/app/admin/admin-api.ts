import { useEffect, useState } from "react";

export type App = { id: string; title: string; enabled: boolean };
export type Access = { email: string; apps: App[] };
export type PurchaseState = "active" | "pending_ack" | "revoked";
export type Overview = {
  app: App;
  asOf: string;
  accounts: {
    total: number;
    last7Days: number;
    last30Days: number;
    daily: { date: string; count: number }[];
  };
  leaderboard: {
    unit: "wave" | "score";
    total: number;
    rows: { rank: number; nickname: string; score: number; kills: number | null }[];
  } | null;
  purchases: {
    active: number;
    pending: number;
    revoked: number;
    recent: { state: PurchaseState; verifiedAt: string; nickname: string | null }[];
  } | null;
};

export function appName(app: App) {
  return app.id === "deadair" ? "좀비랜덤디팬스" : app.title;
}

const liveApi = "https://api.lucelab.co.kr/admin/v1";
const loopback = new Set(["localhost", "127.0.0.1", "[::1]"]);

function apiBase() {
  const localApi = process.env.NEXT_PUBLIC_LUCE_ADMIN_API;
  if (localApi && loopback.has(window.location.hostname)) {
    const url = new URL(localApi);
    if (loopback.has(url.hostname) && ["http:", "https:"].includes(url.protocol)) {
      return url.origin + url.pathname.replace(/\/+$/, "");
    }
  }
  return liveApi;
}

type Result<T> =
  | { state: "loading" }
  | { state: "error"; message: string }
  | { state: "ready"; data: T };

export function useAdminData<T>(path: string, token?: string, onDenied?: (status: number) => void) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result<T>>({ state: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 15_000);
    let disposed = false;

    async function load() {
      try {
        const response = await fetch(apiBase() + path, {
          cache: "no-store",
          credentials: "omit",
          redirect: "error",
          headers: token ? { Authorization: "Bearer " + token } : {},
          signal: controller.signal,
        });
        if (disposed) return;
        if ((response.status === 401 || response.status === 403) && onDenied) {
          onDenied(response.status);
          return;
        }
        if (!response.ok) {
          const message = response.status === 429
            ? "요청이 많아요. 잠시 후 다시 시도해 주세요."
            : "서버에서 정보를 가져오지 못했습니다.";
          setResult({ state: "error", message });
          return;
        }
        const data: T = await response.json();
        if (!data || typeof data !== "object") throw new Error("Invalid response");
        if (!disposed) setResult({ state: "ready", data });
      } catch {
        if (!disposed) {
          setResult({
            state: "error",
            message: controller.signal.aborted
              ? "서버 응답 시간이 초과됐습니다."
              : "연결할 수 없습니다. 네트워크 상태를 확인해 주세요.",
          });
        }
      } finally {
        window.clearTimeout(timeout);
      }
    }

    void load();
    return () => {
      disposed = true;
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [path, token, onDenied, attempt]);

  function reload() {
    setResult({ state: "loading" });
    setAttempt((n) => n + 1);
  }

  return { result, reload };
}
