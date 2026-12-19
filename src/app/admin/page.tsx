import type { Metadata } from "next";
import AdminConsole from "./admin-console";

export const metadata: Metadata = {
  title: "앱 관리 | 루체",
  description: "루체 앱 운영 현황을 확인하는 관리자 전용 페이지입니다.",
  robots: { index: false, follow: false, nocache: true },
};

export default function Page() {
  return <AdminConsole />;
}
