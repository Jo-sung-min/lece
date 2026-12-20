"use client";

import { useRef, useState } from "react";
import { Check, Clipboard, Download, FileText, Link2, SlidersHorizontal } from "lucide-react";
import { details, games } from "@/lib/apps";
import { type App, appName } from "./admin-api";
import { adDestinations } from "./ad-destinations";
import { type AdBrief, type AdPlatform, type AdTask, buildAdBrief, buildCampaignUrl } from "./ad-tools";
import s from "./ad-studio.module.css";

type Props = { app: App; mode: "brief" | "link" };

const taskGoals: Record<AdTask, string> = {
  launch: "국내 신규 설치 늘리기",
  review: "설치당 비용이 오른 원인 찾기",
  monetize: "보상형 광고의 게재율 개선",
  account: "광고 계정과 결제 권한 점검",
};

const presets = [
  ["Facebook", "facebook", "paid_social"],
  ["Instagram", "instagram", "paid_social"],
  ["Google Ads", "google", "cpc"],
];

function references(task: AdTask, platform: AdPlatform) {
  const ids = {
    launch: ["meta-campaigns", "meta-creative", "google-campaigns", "google-apps", "google-creative", "play-console", "firebase"],
    review: ["meta-campaigns", "meta-events", "google-campaigns", "google-conversions", "analytics", "admob-home"],
    monetize: ["admob-home", "admob-apps", "admob-report-library", "admob-policy-center", "admob-ads-txt", "admob-history"],
    account: ["meta-account", "meta-billing", "google-account", "google-billing", "admob-account", "admob-users", "admob-payments", "admob-policy-center"],
  }[task];
  return adDestinations.filter(({ id, channel }) => ids.includes(id)
    && (platform === "all" || channel === platform || channel === "measurement"));
}

export function Preview({ value, filename, hint, title, placeholder }: {
  value: string; filename?: string; hint: string; title?: string; placeholder?: string;
}) {
  const output = useRef<HTMLTextAreaElement>(null);
  const [status, setStatus] = useState<{ text: string; copied: boolean }>();
  const current = status?.text === value ? status : undefined;

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setStatus({ text: value, copied: true });
    } catch {
      output.current?.focus();
      output.current?.select();
      setStatus({ text: value, copied: false });
    }
  }

  function download() {
    if (!filename || !value) return;
    const url = URL.createObjectURL(new Blob([value], { type: "text/markdown;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const heading = title ?? (filename ? "Codex · Claude 작업 요청서" : "캠페인 링크");
  const Icon = filename ? FileText : Link2;
  return (
    <section className={s.preview}>
      <h2><Icon size={19} aria-hidden />{heading}</h2>
      <textarea ref={output} readOnly aria-label={heading} spellCheck={false} value={value}
        rows={filename ? 14 : 5} placeholder={placeholder ?? "입력한 값으로 만든 링크가 여기에 표시됩니다."} />
      <p className={s.hint}>{hint}</p>
      <div className={s.actions}>
        {filename && <button type="button" onClick={download} disabled={!value}>
          <Download size={16} aria-hidden />.md 저장
        </button>}
        <button type="button" className={s.primary} onClick={copy} disabled={!value}>
          {current?.copied ? <Check size={16} aria-hidden /> : <Clipboard size={16} aria-hidden />}
          {title ? "지시문 복사" : filename ? "요청서 복사" : "링크 복사"}
        </button>
      </div>
      <span role="status" className={s.status}>
        {current && (current.copied ? "복사했습니다." : "선택한 내용을 직접 복사해 주세요.")}
      </span>
    </section>
  );
}

export function AdStudio({ app, mode }: Props) {
  // Discard the draft when the operator changes apps, but keep it across tool tabs.
  return <Draft key={app.id} app={app} mode={mode} />;
}

function Draft({ app, mode }: Props) {
  const slug = app.id === "deadair" ? "zombie-random-defense" : app.id;
  const game = games.find(item => item.slug === slug);
  const page = game ? "https://www.lucelab.co.kr" + details(game) : "";
  const store = game?.store;
  // Match the published policies without importing the full legal text into the editor.
  const packageName = store ? new URL(store).searchParams.get("id") ?? ""
    : slug === "dalpong" ? "dev.titantool.dalpong" : slug === "mungjup" ? "dev.titantool.mongle" : "";
  const [draft, setDraft] = useState<AdBrief>({
    appName: appName(app), appId: app.id, packageName, landingUrl: store ?? page,
    task: "launch", platform: "all", campaign: "", period: "", dailyBudget: "", goal: "", notes: "",
  });
  const [source, setSource] = useState("facebook");
  const [medium, setMedium] = useState("paid_social");
  const [content, setContent] = useState("");
  const update = (values: Partial<AdBrief>) => setDraft(current => ({ ...current, ...values }));
  const { task, platform, landingUrl, campaign } = draft;
  const paid = task === "launch" || task === "review";
  const linkMode = mode === "link";
  const link = buildCampaignUrl(landingUrl, source, medium, campaign, content);
  const play = link && new URL(link).hostname === "play.google.com";
  const linkHint = !landingUrl.trim() ? "앱 소개 페이지나 Google Play 상세 페이지의 HTTPS 주소를 입력하세요."
    : !source.trim() || !medium.trim() || !campaign.trim() ? "유입 출처, 매체, 캠페인 이름을 모두 입력하세요."
    : !link ? "HTTPS 주소와 Google Play 상세 링크의 앱 ID를 확인하세요."
    : play ? "Google Play의 referrer에 태그를 넣었습니다. 설치 출처를 확인하려면 앱에서 Install Referrer를 수집해야 합니다."
    : "웹 주소에 UTM 태그를 넣었습니다. 유입을 확인하려면 페이지의 분석 도구에서 태그를 수집해야 합니다.";

  function changeTask(next: AdTask) {
    update({ task: next, platform: next === "monetize" ? "admob"
      : platform === "admob" && next !== "account" ? "all" : platform });
  }

  return (
    <div className={s.studio}>
      <section className={s.editor}>
        <h2><SlidersHorizontal size={18} aria-hidden />{linkMode ? "캠페인 설정" : "작업 설정"}</h2>
        <div className={s.fields}>
          {!linkMode && <>
            <label>작업 유형
              <select value={task} onChange={e => changeTask(e.target.value as AdTask)}>
                <option value="launch">앱 홍보 기획</option>
                <option value="review">광고 성과 분석</option>
                <option value="monetize">AdMob 수익 점검</option>
                <option value="account">광고 계정 점검</option>
              </select>
            </label>
            <label>대상 플랫폼
              <select value={platform} disabled={task === "monetize"}
                onChange={e => update({ platform: e.target.value as AdPlatform })}>
                {task !== "monetize" && <>
                  <option value="all">전체 플랫폼</option>
                  <option value="meta">Meta 광고</option>
                  <option value="google">Google Ads</option>
                </>}
                {!paid && <option value="admob">AdMob</option>}
              </select>
            </label>
          </>}
          {(linkMode || paid) && <div className={s.full}>
            <label>도착 URL
              <input type="url" value={landingUrl} onChange={e => update({ landingUrl: e.target.value })}
                autoComplete="off" spellCheck={false} placeholder="https://" />
            </label>
            {page && <div className={s.shortcuts}>
              <button type="button" onClick={() => update({ landingUrl: page })} aria-pressed={landingUrl === page}>앱 소개 페이지</button>
              {store && <button type="button" onClick={() => update({ landingUrl: store })} aria-pressed={landingUrl === store}>Google Play</button>}
            </div>}
          </div>}
          {linkMode && <>
            <div className={s.shortcuts + " " + s.full} role="group" aria-label="출처와 매체 빠른 설정">
              {presets.map(([name, src, med]) => (
                <button key={name} type="button" aria-pressed={source === src && medium === med}
                  onClick={() => { setSource(src); setMedium(med); }}>{name}</button>
              ))}
            </div>
            <label>유입 출처 <small>utm_source</small>
              <input value={source} onChange={e => setSource(e.target.value)} placeholder="facebook" required />
            </label>
            <label>매체 <small>utm_medium</small>
              <input value={medium} onChange={e => setMedium(e.target.value)} placeholder="paid_social" required />
            </label>
          </>}
          {(linkMode || paid) && <label>캠페인 이름 {linkMode && <small>utm_campaign</small>}
            <input value={campaign} onChange={e => update({ campaign: e.target.value })}
              placeholder={app.id + "_launch"} required={linkMode} />
          </label>}
          {linkMode ? <label>소재 구분 <small>utm_content · 선택</small>
            <input value={content} onChange={e => setContent(e.target.value)} placeholder="video_a" />
          </label> : <>
            <label>Android 패키지
              <input value={draft.packageName} onChange={e => update({ packageName: e.target.value })}
                placeholder="com.example.game" spellCheck={false} />
            </label>
            <label>기간
              <input value={draft.period} onChange={e => update({ period: e.target.value })}
                placeholder={task === "launch" ? "출시 후 2주" : "최근 7일"} />
            </label>
            {paid && <label>일 예산 <small>원</small>
              <input value={draft.dailyBudget} onChange={e => update({ dailyBudget: e.target.value })}
                inputMode="numeric" placeholder="30,000" />
            </label>}
            <label className={s.full}>목표
              <input value={draft.goal} onChange={e => update({ goal: e.target.value })} placeholder={taskGoals[task]} />
            </label>
            <label className={s.full}>추가 요청
              <textarea rows={2} value={draft.notes} onChange={e => update({ notes: e.target.value })}
                placeholder="대상 국가, 비교 기준, 원하는 결과물 등을 적어 주세요." />
            </label>
          </>}
        </div>
      </section>
      {linkMode ? <Preview key="link" value={link} hint={linkHint} /> : <Preview key="brief"
        value={buildAdBrief(paid ? draft : { ...draft, campaign: "", dailyBudget: "", landingUrl: "" }, references(task, platform))}
        filename={`luce-${app.id}-${task}.md`}
        hint="비밀번호와 결제 정보는 빼고, 요청서를 복사해 Codex나 Claude에 붙여 넣으세요." />}
    </div>
  );
}
