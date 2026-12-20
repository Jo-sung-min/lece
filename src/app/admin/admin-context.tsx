"use client";

import { createContext, useContext, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChartNoAxesCombined, Megaphone } from "lucide-react";
import type { App } from "./admin-api";
import s from "./admin.module.css";

// Child pages can render the report without receiving the Google credential.
export const AdminContext = createContext<{ app: App; report: ReactNode } | null>(null);

export function useAdminView() {
  const view = useContext(AdminContext);
  if (!view) throw new Error("관리자 앱을 선택해 주세요.");
  return view;
}

export function SelectedReport() {
  return useAdminView().report;
}

export function AdminNavigation() {
  const ads = usePathname().replace(/\/$/, "") === "/admin/ads";
  return (
    <nav className={s.views} aria-label="관리자 메뉴">
      <Link href="/admin" aria-current={!ads ? "page" : undefined}>
        <ChartNoAxesCombined size={17} aria-hidden />운영 현황
      </Link>
      <Link href="/admin/ads" aria-current={ads ? "page" : undefined}>
        <Megaphone size={17} aria-hidden />광고 운영
      </Link>
    </nav>
  );
}
