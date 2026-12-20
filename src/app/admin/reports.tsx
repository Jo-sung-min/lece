import { useState } from "react";
import { CalendarDays, ReceiptText, Trophy, UserRoundPlus, Users } from "lucide-react";
import type { Overview, PurchaseState } from "./admin-api";
import s from "./admin.module.css";

const formatNumber = new Intl.NumberFormat("ko-KR").format;
const kst = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

export function timestamp(value: string) {
  return kst.format(new Date(value));
}

function Accounts({ accounts }: Pick<Overview, "accounts">) {
  const metrics = [
    { label: "전체 계정", value: accounts.total, Icon: Users },
    { label: "최근 7일 신규 계정", value: accounts.last7Days, Icon: UserRoundPlus },
    { label: "최근 30일 신규 계정", value: accounts.last30Days, Icon: CalendarDays },
  ];
  const { daily } = accounts;
  const [selected, select] = useState(daily.length - 1);
  const current = daily[selected];
  const max = Math.max(1, ...daily.map(day => day.count));

  return (
    <section className={s.accounts} aria-label="계정 현황">
      <dl className={s.metrics}>
        {metrics.map(({ label, value, Icon }) =>
          <div key={label}>
            <dt><Icon size={17} aria-hidden />{label}</dt>
            <dd>{formatNumber(value)}</dd>
          </div>)}
      </dl>
      <div className={s.chart}>
        <div className={s.panelHeading}>
          <h2>일별 신규 계정</h2>
          <span>최근 14일 · 한국 시간</span>
        </div>
        {current ? <>
          <div className={s.chartDetail} aria-live="polite">
            <time dateTime={current.date}>{current.date.replaceAll("-", ".")}</time>
            <strong>{formatNumber(current.count)}개</strong>
          </div>
          <div className={s.plot} role="group" aria-label="날짜를 선택해 신규 계정 수 확인">
            {daily.map(({ date, count }, i) =>
              <button key={date} aria-label={date + " 신규 계정 " + count + "개"}
                aria-pressed={i === selected} onClick={() => select(i)}
                onMouseEnter={() => select(i)} onFocus={() => select(i)}>
                <span className={s.bar}>
                  <span style={{ height: count ? Math.max(2, count / max * 100) + "%" : 0 }} />
                </span>
                <span className={s.date}>{date.slice(5).replace("-", "/")}</span>
              </button>)}
          </div>
        </> : <p className={s.empty}>아직 집계된 계정 기록이 없습니다.</p>}
      </div>
    </section>
  );
}

function Leaderboard({ board }: { board: NonNullable<Overview["leaderboard"]> }) {
  const waves = board.unit === "wave";
  return (
    <section className={s.panel}>
      <div className={s.panelHeading}>
        <h2><Trophy size={19} aria-hidden />랭킹 상위 10명</h2>
        <span>참여 {formatNumber(board.total)}명</span>
      </div>
      {!board.rows.length ? <p className={s.empty}>아직 등록된 랭킹이 없습니다.</p> :
        <table className={s.ranking} aria-label="상위 랭킹">
          <thead>
            <tr>
              <th>순위</th><th>닉네임</th>
              <th>{waves ? "웨이브" : "점수"}</th>{waves && <th>처치 수</th>}
            </tr>
          </thead>
          <tbody>
            {board.rows.slice(0, 10).map((row, index) =>
              <tr key={row.rank + "-" + index}>
                <td><span className={s.rank} data-place={row.rank}>{row.rank}</span></td>
                <td className={s.name}>{row.nickname}</td>
                <td>{formatNumber(row.score)}</td>
                {waves && <td>{row.kills === null ? "–" : formatNumber(row.kills)}</td>}
              </tr>)}
          </tbody>
        </table>}
    </section>
  );
}

const statusLabels = { active: "활성", pending_ack: "승인 대기", revoked: "회수" };
const states = Object.keys(statusLabels) as PurchaseState[];
type Orders = NonNullable<Overview["purchases"]>;

function Purchases({ orders, summaryOnly }: { orders: Orders; summaryOnly: boolean }) {
  const counts = { active: orders.active, pending_ack: orders.pending, revoked: orders.revoked };

  return (
    <section className={s.panel}>
      <div className={s.panelHeading}>
        <h2><ReceiptText size={19} aria-hidden />광고 제거</h2>
        <span>구매 상태</span>
      </div>
      <dl className={s.totals}>
        {states.map(state => <div key={state}>
          <dt><span className={s.dot} data-state={state} />{statusLabels[state]}</dt>
          <dd>{formatNumber(counts[state])}건</dd>
        </div>)}
      </dl>
      {!summaryOnly && <RecentPurchases orders={orders} />}
    </section>
  );
}

function RecentPurchases({ orders }: { orders: Orders }) {
  const [filter, setFilter] = useState<PurchaseState | "all">("all");
  const recent = orders.recent.slice(0, 50);
  const rows = recent.filter(item => filter === "all" || item.state === filter);

  return (
    <>
      <div className={s.filter}>
        <h3>최근 확인 내역 <span className={s.recentCount}>{recent.length}건</span></h3>
        <select aria-label="최근 구매 상태 필터" value={filter}
          onChange={event => setFilter(event.target.value as PurchaseState | "all")}>
          <option value="all">모든 상태</option>
          {states.map(state => <option key={state} value={state}>{statusLabels[state]}</option>)}
        </select>
      </div>
      {!rows.length ? <p className={s.empty} role="status">
        {recent.length ? "최근 내역에 선택한 상태가 없습니다." : "아직 확인된 구매 내역이 없습니다."}
      </p> :
        <div className={s.scroll}>
          <table className={s.history} aria-label="광고 제거 구매 상태">
            <thead><tr><th>닉네임</th><th>확인 시각 (KST)</th><th>상태</th></tr></thead>
            <tbody>
              {rows.map(({ nickname, state, verifiedAt }, index) =>
                <tr key={verifiedAt + "-" + index}>
                  <td className={s.name}>{nickname || "–"}</td>
                  <td><time dateTime={verifiedAt}>{timestamp(verifiedAt)}</time></td>
                  <td><span className={s.badge} data-state={state}>{statusLabels[state]}</span></td>
                </tr>)}
            </tbody>
          </table>
        </div>}
      <p className={s.hint}>회수는 광고 제거 혜택이 해제된 상태입니다. 환불 여부는 Google Play에서 확인해 주세요.</p>
    </>
  );
}

export default function Reports({ data, children }: { data: Overview; children?: React.ReactNode }) {
  return (
    <>
      <Accounts accounts={data.accounts} />
      <div className={s.columns}>
        {children}
        {data.leaderboard && <Leaderboard board={data.leaderboard} />}
        {data.purchases && <Purchases orders={data.purchases} summaryOnly={!!children} />}
        {!data.leaderboard && !data.purchases && !children &&
          <p className={s.empty}>이 앱은 계정 통계만 제공합니다.</p>}
      </div>
    </>
  );
}
