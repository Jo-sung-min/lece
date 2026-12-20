import type { Metadata } from "next";
import { SelectedReport } from "./admin-context";

export const metadata: Metadata = {
  title: "앱 관리 | 루체",
  description: "루체 앱 운영 현황을 확인하는 관리자 전용 페이지입니다.",
};

export default function Page() {
  return <SelectedReport />;
}
