import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { games } from "@/lib/apps";
import "./globals.css";

const title = "루체 | LUCE 게임과 웹 서비스";
const description = "루체의 모바일 게임과 웹 서비스를 만나보세요. 게임 소개, 실제 플레이 화면, 고객지원과 앱별 개인정보처리방침을 확인할 수 있습니다.";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.lucelab.co.kr"),
  title, description, applicationName: "LUCE",
  verification: {google: "aqPWBLDKsCGM7qX9jdQ5lVQtqRD0SJD9jpzfygM03Kk"},
  keywords: ["LUCE","루체",...games.map(game=>game.title),"파텔사주","부추","화력","소로우"],
  icons: {icon:{url:"/favicon.svg",type:"image/svg+xml",sizes:"any"}},
  openGraph:{title,description,siteName:"LUCE",locale:"ko_KR",type:"website",images:["/apps/"+games[0].slug+"/hero.webp"]},
  twitter:{card:"summary_large_image",title,description},
};

export const viewport: Viewport = {themeColor:"#ffffff",colorScheme:"light"};
export default function RootLayout({children}:Readonly<{children:ReactNode}>) {
  return <html lang="ko"><body>{children}</body></html>;
}
