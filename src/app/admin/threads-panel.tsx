"use client";

import { useState } from "react";
import { ArrowUpRight, CalendarClock } from "lucide-react";
import { Preview } from "./ad-studio";
import { threadsRequest } from "./threads-brief";
import { taskReportInstructions } from "./ad-tools";
import s from "./ad-studio.module.css";

export default function ThreadsPanel() {
  const [name, setName] = useState("");
  const request = threadsRequest(name);
  return (
    <div className={s.studio}>
      <section className={s.editor}>
        <h2><CalendarClock size={19} aria-hidden />닷츠와 Threads 예약 발행</h2>
        <div className={s.fields}>
          <label className={s.full}>Threads 사용자 이름
            <input placeholder="@username" value={name} onChange={e => setName(e.target.value)}
              spellCheck={false} autoComplete="off" autoCapitalize="none"
              aria-invalid={!!name && !request} aria-describedby="handle-note" />
            <small id="handle-note">{name && !request ? "계정 주소 대신 @ 뒤의 사용자 이름만 입력하세요." : "이름은 이 탭에서 지시문 작성에만 사용됩니다."}</small>
          </label>
        </div>
        <ol className={s.steps}>
          <li><strong>Metricool 연결 확인</strong>대상 브랜드의 Threads 계정과 자동 발행 권한을 확인하세요.</li>
          <li><strong>닷츠의 기존 작업 수정</strong>지시문을 복사해 기존 작업에 추가하세요. 원고 준비는 게시 예정 시각보다 일찍 시작하도록 설정하세요.</li>
          <li><strong>첫 점검은 조회만</strong>계정과 예약 목록이 맞는지 확인하세요. 예약과 실제 발행 결과는 따로 확인합니다.</li>
        </ol>
        <div className={s.resources}>
          <a href="https://chatgpt.com/dots" target="_blank" rel="noopener noreferrer">닷츠 열기<ArrowUpRight size={15} /></a>
          <a href="https://app.metricool.com/" target="_blank" rel="noopener noreferrer">Metricool 열기<ArrowUpRight size={15} /></a>
          <a href="https://help.metricool.com/schedule-and-post-on-threads-pj8pq" target="_blank" rel="noopener noreferrer">발행 가이드<ArrowUpRight size={15} /></a>
        </div>
      </section>
      <Preview value={request ? request + "\n\n" + taskReportInstructions : ""} title="닷츠 작업 지시문" filename="luce-threads.md"
        placeholder="Threads 사용자 이름을 입력하면 기존 닷츠 작업에 붙여 넣을 지시문이 생성됩니다."
        hint="여기서는 지시문만 만듭니다. 닷츠에서 Metricool 도구를 사용할 수 있어야 하며, 연결이 만료되면 재인증이 필요합니다." />
    </div>
  );
}
