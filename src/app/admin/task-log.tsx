"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Sheet } from "lucide-react";
import s from "./task-log.module.css";

const sheetName = "루체 AI 작업 기록";
const drive = "https://drive.google.com/drive/search?q=" + encodeURIComponent(`title:"${sheetName}"`);
const states = ["차단", "승인 대기", "확인 필요", "예약됨", "완료"];

// Sheets quotes values containing line breaks or tabs and doubles embedded quotes.
function readRows(raw: string) {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  const input = raw.replace(/\r\n?/g, "\n").replace(/^```(?:tsv|text)? *$/gim, "");
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (ch === '"' && (quoted || !field)) {
      if (quoted && input[i + 1] === '"') { field += '"'; i++; }
      else quoted = !quoted;
    } else if (!quoted && (ch === "\t" || ch === "\n")) {
      row.push(field.trim());
      field = "";
      if (ch === "\n") { rows.push(row); row = []; }
    } else field += ch;
  }
  rows.push(quoted ? ["incomplete"] : [...row, field.trim()]);
  return rows;
}

function timeKey(value: string) {
  // A Korean Google Sheets clipboard may use 오전/오후 even with a numeric date format.
  const parts = /^(\d{4})[-./]\s*(\d{1,2})[-./]\s*(\d{1,2})\.?[ T]+(?:(오전|오후)\s*)?(\d{1,2}):(\d\d)(?::(\d\d))?(?:\s*(?:KST|\+09:?00))?$/i.exec(value);
  if (!parts) return NaN;
  const [, year, month, day, , rawHour, minute, second] = parts.map(part => Number(part ?? 0));
  if (parts[4] && (rawHour < 1 || rawHour > 12)) return NaN;
  const hour = parts[4] ? rawHour % 12 + (parts[4] === "오후" ? 12 : 0) : rawHour;
  const key = Date.UTC(year, month - 1, day, hour, minute, second);
  const date = new Date(key);
  if (date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day || hour > 23 || minute > 59 || second > 59) return NaN;
  return key;
}

function parseLog(text: string) {
  let invalid = 0;
  const rows = readRows(text).flatMap((fields, index) => {
    const [when, name, target, state, stage, reason, next, evidence] = fields;
    if (!fields.some(Boolean) || (name === "작업명" && state === "상태")) return [];
    const time = timeKey(when);
    if (fields.length !== 8 || !name || !target || !states.includes(state) || !Number.isFinite(time)) {
      invalid++;
      return [];
    }
    return [{ index, when, time, name, target, state, stage, reason, next, evidence }];
  }).sort((a, b) => b.time - a.time || b.index - a.index);
  const seen = new Set<string>();
  const latest = rows.filter(({ name, target }) => {
    const key = JSON.stringify([name, target]);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return { rows, latest, invalid };
}

export function TaskLog() {
  const [text, setText] = useState("");
  const [history, setHistory] = useState(false);
  const [filter, setFilter] = useState("미완료");
  const { rows, latest, invalid } = useMemo(() => parseLog(text), [text]);
  const scope = history ? rows : latest;
  const select = (label: string) => scope.filter(({ state }) =>
    label === "전체" || (label === "미완료" ? state !== "완료" : state === label));
  const visible = select(filter);

  return (
    <section className={s.panel}>
      <div className={s.head}>
        <div>
          <h2><Sheet size={19} aria-hidden />{sheetName}</h2>
          <p>최신 기록은 비공개 Google 시트에서 확인하세요. 여기서는 붙여 넣은 시점의 내용만 볼 수 있습니다.</p>
        </div>
        <a href={drive} target="_blank" rel="noopener noreferrer">Drive에서 원본 찾기<ArrowUpRight size={16} aria-hidden /></a>
      </div>
      <div className={s.input}>
        <div>
          <label htmlFor="task-tsv">작업 기록 붙여넣기</label>
          {text && <button type="button" onClick={() => { setText(""); setHistory(false); setFilter("미완료"); }}>비우기</button>}
        </div>
        <textarea id="task-tsv" value={text} onChange={e => setText(e.target.value)} rows={3} autoComplete="off" spellCheck={false}
          placeholder="‘작업 기록’ 탭의 A~H열이나 AI가 작성한 탭 구분 기록을 붙여 넣으세요." />
        <p>확인 시각(KST) · 작업명 · 대상 · 상태 · 중단 단계 · 원인 · 다음 조치 · 근거</p>
        <p role="status" className={s.warning}>
          {invalid > 0 ? `${invalid}개 행을 제외했습니다. 탭으로 구분한 8개 열과 확인 시각(YYYY-MM-DD HH:mm), 상태를 확인하세요.`
            : text.trim() && !rows.length ? "분석할 기록이 없습니다. 제목 아래 데이터 행도 함께 복사해 주세요." : ""}
        </p>
      </div>
      {rows.length > 0 && <>
        <div className={s.toolbar}>
          <div role="group" aria-label="작업 상태">
            {["미완료", ...states, "전체"].map(label => (
              <button type="button" key={label} aria-pressed={filter === label} onClick={() => setFilter(label)}>
                {label} {select(label).length}
              </button>
            ))}
          </div>
          <label><input type="checkbox" checked={history} onChange={e => setHistory(e.target.checked)} />이전 기록 포함</label>
        </div>
        <p role="status">{history ? "모든 확인 시각" : "같은 작업명과 대상별 최신 기록"} · {filter} {visible.length}건</p>
        {visible.map(item => (
          <article key={item.index} className={s.entry}>
            <header>
              <span data-status={item.state}>{item.state}</span>
              <h3>{item.name} · {item.target}</h3>
              <small>{item.when}</small>
            </header>
            <dl>
              {item.stage && <div><dt>중단 단계</dt><dd>{item.stage}</dd></div>}
              {item.reason && <div><dt>원인</dt><dd>{item.reason}</dd></div>}
              {item.next && <div className={s.next}><dt>다음 조치</dt><dd>{item.next}</dd></div>}
              {item.evidence && <div><dt>근거</dt><dd>{item.evidence}</dd></div>}
            </dl>
          </article>
        ))}
      </>}
    </section>
  );
}
