"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, AtSign, BookOpen, ClipboardList, Download, FilePenLine, Link2, Search, Star, X } from "lucide-react";
import { useAdminView } from "./admin-context";
import { adDestinations, type AdChannel, type AdDestination } from "./ad-destinations";
import { AdStudio } from "./ad-studio";
import ThreadsPanel from "./threads-panel";
import { TaskLog } from "./task-log";
import s from "./ad-workspace.module.css";

const channels = {
  meta: { name: "Meta 광고", label: "Facebook · Instagram", keywords: "페이스북 인스타그램 메타 facebook instagram" },
  google: { name: "Google Ads", label: "앱 홍보 캠페인", keywords: "구글 애즈 구글광고" },
  admob: { name: "AdMob", label: "앱 내 광고 수익", keywords: "애드몹 애드모브 google" },
  measurement: { name: "Google Play", label: "스토어 · 성과 측정", keywords: "분석 플레이스토어 구글플레이" },
};
const groups = Object.keys(channels) as AdChannel[];
const featured = adDestinations.filter(item => item.featured);
const favoriteKey = "luce.ads.favorites.v1";
const tools = [
  { id: "directory", title: "바로가기", icon: BookOpen },
  { id: "brief", title: "AI 작업 요청서", icon: FilePenLine },
  { id: "link", title: "캠페인 링크", icon: Link2 },
  { id: "threads", title: "Threads", icon: AtSign },
  { id: "log", title: "작업 기록", icon: ClipboardList },
] as const;
type Tool = (typeof tools)[number]["id"];
type Filter = "all" | "favorites" | "account" | AdChannel;
const accountIds = new Set(["meta-account", "meta-billing", "meta-apps", "google-account", "google-billing",
  "google-data", "admob-account", "admob-policy-center", "admob-ads-txt", "admob-users", "admob-payments",
  "admob-connections", "admob-history", "play-console", "play-orders"]);

function Mark({ channel }: { channel: AdChannel }) {
  return (
    <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden>
      {channel === "meta" && <path fill="none" stroke="#0866ff" strokeWidth="4.6"
        d="M20 20C16 13 13.5 9 10 9 5 9 2.5 19.5 2.5 25 2.5 29 4.8 31 8 31 13.3 31 17 22 20 17.8 24 11 27 9 30 9 35.3 9 37.5 20 37.5 25 37.5 29 35 31 32 31 27.5 31 24 25.8 20 20Z" />}
      {channel === "google" && <g strokeWidth="12" strokeLinecap="round">
        <path stroke="#fbbc04" d="M7 31 20 8" /><path stroke="#4285f4" d="M20 8 33 31" />
        <circle cx="7" cy="31" r="6" fill="#34a853" />
      </g>}
      {channel === "admob" && <g fill="none" strokeWidth="10" strokeLinecap="round">
        <path d="M7 21A13 13 0 0 1 20 8" stroke="#fbbc04" />
        <path d="M20 8A13 13 0 0 1 33 21V33" stroke="#ea4335" />
        <path d="M7 21A13 13 0 0 0 20 34" stroke="#4285f4" />
      </g>}
      {channel === "measurement" && <g>
        <path d="M5 3 23 20 5 37Z" fill="#4285f4" /><path d="M5 3 28 15 23 20Z" fill="#34a853" />
        <path d="M5 37 28 25 23 20Z" fill="#ea4335" /><path d="M23 20 28 15 37 20 28 25Z" fill="#fbbc04" />
      </g>}
    </svg>
  );
}

function normalize(text: string) {
  return text.toLowerCase().replace(/[\s.·_-]+/g, "");
}

function matches(item: AdDestination, query: string) {
  const channel = channels[item.channel];
  const search = normalize([item.title, item.description, item.id, channel.name, channel.keywords,
    accountIds.has(item.id) ? "계정 권한" : "", new URL(item.url).hostname].join(" "));
  return query.trim().split(/\s+/).every(word => search.includes(normalize(word)));
}

function Directory() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [stars, setStars] = useState<string[]>([]);
  const [temporary, setTemporary] = useState(false);

  useEffect(() => {
    try {
      const ids: unknown = JSON.parse(localStorage.getItem(favoriteKey) ?? "[]");
      if (Array.isArray(ids)) setStars(adDestinations.filter(item => ids.includes(item.id)).map(item => item.id));
    } catch { setTemporary(true); }
  }, []);

  function toggle(id: string) {
    const next = stars.includes(id) ? stars.filter(key => id !== key) : [...stars, id];
    setStars(next);
    try { localStorage.setItem(favoriteKey, JSON.stringify(next)); }
    catch { setTemporary(true); }
  }

  const shown = adDestinations.filter(item => matches(item, query) &&
    (filter === "all" || filter === item.channel || (filter === "favorites" && stars.includes(item.id))
      || (filter === "account" && accountIds.has(item.id))));
  const filters: { id: Filter; label: string }[] = [
    { id: "all", label: "전체" },
    { id: "favorites", label: "즐겨찾기" },
    { id: "account", label: "계정·결제" },
    ...groups.map(id => ({ id, label: id === "measurement" ? "스토어·분석" : channels[id].name })),
  ];
  const guide = [
    "# 루체 광고 운영 바로가기",
    "로그인 계정과 대상 앱, 광고 계정, 통화와 조회 기간을 먼저 확인하세요.",
    "광고비와 앱 내 광고 수익은 따로 비교하세요. 광고 집행이나 설정 변경은 별도 승인을 받은 뒤 진행하세요.",
    ...groups.map(key => {
      const entries = shown.filter(item => item.channel === key);
      return entries.length ? ["## " + channels[key].name, ...entries.map(item =>
        "- [" + item.title + "](" + item.url + ") · " + item.description)].join("\n") : "";
    }),
  ].filter(Boolean).join("\n\n");

  return (
    <>
      <nav className={s.quick} aria-label="광고 콘솔">
        {featured.map(item => (
          <a key={item.id} href={item.url} target="_blank" rel="noopener noreferrer">
            <Mark channel={item.channel} />
            <span><strong>{channels[item.channel].name}</strong><small>{channels[item.channel].label}</small></span>
            <ArrowUpRight size={17} aria-hidden />
          </a>
        ))}
      </nav>
      <div className={s.tools}>
        <div className={s.filters} role="group" aria-label="바로가기 분류">
          {filters.map(({ id, label }) => (
            <button key={id} aria-pressed={filter === id} onClick={() => setFilter(id)}>
              {id === "favorites" && <Star size={14} aria-hidden />}{label}
            </button>
          ))}
        </div>
        <div className={s.search}>
          <Search size={17} aria-hidden />
          <input type="search" value={query} aria-label="바로가기 검색" placeholder="서비스, 업무 검색"
            onChange={e => setQuery(e.target.value)} />
          {query && <button onClick={() => setQuery("")} aria-label="검색어 지우기"><X size={16} /></button>}
        </div>
      </div>
      <div className={s.count}>
        <span role="status">{shown.length}개 바로가기{temporary ? " · 즐겨찾기는 이 창에서만 유지됩니다." : ""}</span>
        <div className={s.exports}>
        <a href="/ai/ads.md" target="_blank" rel="noopener noreferrer">AI 운영 가이드<ArrowUpRight size={15} aria-hidden /></a>
        {shown.length > 0 && <a download="luce-ad-links.md" title="표시된 링크를 Codex·Claude용 Markdown으로 저장"
          href={"data:text/markdown;charset=utf-8," + encodeURIComponent(guide)}>
          <Download size={15} aria-hidden />목록 저장
        </a>}
        </div>
      </div>
      {shown.length === 0 ? <div className={s.empty}>
        {filter === "favorites" && !stars.length ? "자주 쓰는 바로가기 옆의 별을 눌러 보세요." : "조건에 맞는 바로가기가 없습니다."}
        <button onClick={() => { setFilter("all"); setQuery(""); }}>전체 보기</button>
      </div> : <div className={s.results}>
        {groups.map(channel => {
          const items = shown.filter(item => item.channel === channel);
          if (!items.length) return null;
          return <section key={channel} className={s.group}>
            <h2><Mark channel={channel} />{channel === "measurement" ? "스토어와 성과 측정" : channels[channel].name}</h2>
            <ul>
              {items.map(item => {
                const saved = stars.includes(item.id);
                return <li key={item.id}>
                  <a href={item.url} target="_blank" rel="noopener noreferrer">
                    <span>{item.title}<ArrowUpRight size={14} aria-hidden /></span>
                    <small>{item.description}</small>
                  </a>
                  <button aria-label={item.title + " 즐겨찾기"} aria-pressed={saved}
                    title={saved ? "즐겨찾기 해제" : "즐겨찾기 추가"} onClick={() => toggle(item.id)}>
                    <Star size={17} fill={saved ? "currentColor" : "none"} aria-hidden />
                  </button>
                </li>;
              })}
            </ul>
          </section>;
        })}
      </div>}
      <p className={s.notice}>콘솔은 새 탭에서 열립니다. 광고를 변경하기 전에 해당 서비스의 로그인 계정과 대상 앱을 확인하세요.</p>
    </>
  );
}

export default function AdWorkspace() {
  const { app } = useAdminView();
  const [tool, setTool] = useState<Tool>("directory");
  useEffect(() => {
    const readHash = () => setTool(tools.find(item => "#" + item.id === window.location.hash)?.id ?? "directory");
    readHash();
    window.addEventListener("hashchange", readHash);
    return () => window.removeEventListener("hashchange", readHash);
  }, []);
  return (
    <div className={s.workspace}>
      <div className={s.title}>
        <h1>광고 운영</h1>
        <div className={s.switcher} role="group" aria-label="광고 도구">
          {tools.map(({ id, title, icon: Icon }) =>
            <button key={id} onClick={() => { window.location.hash = id; }} aria-pressed={id === tool}>
              <Icon size={16} aria-hidden />{title}
            </button>)}
        </div>
      </div>
      <div hidden={tool !== "directory"}><Directory /></div>
      <div hidden={tool !== "brief" && tool !== "link"}>
        <AdStudio app={app} mode={tool === "link" ? "link" : "brief"} />
      </div>
      <div hidden={tool !== "threads"}><ThreadsPanel /></div>
      <div hidden={tool !== "log"}><TaskLog /></div>
    </div>
  );
}
