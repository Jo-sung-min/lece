import type { Metadata } from "next";
import AdWorkspace from "../ad-workspace";

export const metadata: Metadata = {
  title: "광고 운영 | 루체",
  description: "앱 홍보, 광고 계정, AdMob 수익 관리와 캠페인 작업 도구",
};

export default function AdsPage() {
  return <AdWorkspace />;
}
