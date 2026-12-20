"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ReceiptText, RefreshCw, Search, X } from "lucide-react";
import { appName, PurchaseError, purchaseRequest, type App } from "./admin-api";
import {
  canRefund, displayPrice, matchesOrder, reasons, refundCommand,
  type Preview, type Purchase, type PurchasePage, type RefundStatus,
} from "./refund-policy";
import a from "./admin.module.css";
import s from "./refund-panel.module.css";

type Session = { app: App; token: string; end: (status: number) => void };
const pageSize = 25;
const entitlement = { active: "활성", pending_ack: "승인 대기", revoked: "회수" };
const playStates = new Map([
  ["PROCESSED", "결제 완료"], ["PENDING", "결제 대기"], ["CANCELED", "취소"],
  ["PENDING_REFUND", "환불 처리 중"], ["PARTIALLY_REFUNDED", "부분 환불"], ["REFUNDED", "환불 완료"],
]);
const statuses = {
  processing: ["처리 중", "환불을 요청했습니다. 다시 요청하지 말고 주문 상태를 확인해 주세요."],
  submitted: ["환불 접수", "Google Play가 요청을 접수했습니다. 환불이 완료됐는지 주문 상태를 확인해 주세요."],
  refunded: ["환불 완료", "Google Play에서 전액 환불을 확인했습니다."],
  rejected: ["환불 거절", "요청이 거절됐습니다. Google Play에서 주문과 환불 권한을 확인해 주세요."],
  unknown: ["결과 확인 필요", "응답을 확인할 수 없습니다. 중복 처리를 막기 위해 다시 요청하지 말고 Google Play에서 결과를 확인해 주세요."],
};
const kst = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

function Time({ value }: { value: string }) {
  return Number.isFinite(Date.parse(value)) ? <time dateTime={value}>{kst.format(new Date(value))}</time> : "–";
}

function PlayConsole() {
  return <a href="https://play.google.com/console/" target="_blank" rel="noopener noreferrer">Google Play Console 열기</a>;
}

function ConfirmRefund({ preview, row, sending, send }: {
  preview: Preview; row: Purchase; sending: boolean;
  send: (body: NonNullable<ReturnType<typeof refundCommand>>) => void;
}) {
  const [reason, setReason] = useState("");
  const [digits, setDigits] = useState("");
  const [approved, setApproved] = useState(false);
  const [expired, setExpired] = useState(false);
  useEffect(() => {
    if (!preview.expiresAt) return;
    const timer = window.setTimeout(() => setExpired(true), Date.parse(preview.expiresAt) - Date.now());
    return () => window.clearTimeout(timer);
  }, [preview.expiresAt]);

  if (sending) return <p role="status" className={s.notice}>환불을 요청하고 있습니다. 이 창을 닫지 마세요.</p>;
  if (expired || !canRefund(preview, row)) {
    return <p role="status" className={s.notice}>
      {expired ? "확인 시간이 지났습니다. 창을 닫고 주문을 다시 확인해 주세요."
        : "이 주문은 현재 환불할 수 없습니다."} <PlayConsole />
    </p>;
  }
  return (
    <>
      <div className={s.fields}>
        <label>환불 사유
          <select value={reason} onChange={e => setReason(e.target.value)}>
            <option value="">사유 선택</option>
            {Object.entries(reasons).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        <label>주문번호 끝 4자리
          <input inputMode="numeric" autoComplete="off" maxLength={4} placeholder="숫자 4자리"
            value={digits} onChange={e => setDigits(e.target.value)} />
        </label>
      </div>
      {digits.length === 4 && !preview.orderId.endsWith(digits) &&
        <p className={s.error} role="alert">주문번호 끝 4자리가 일치하지 않습니다.</p>}
      <label className={s.warning}>
        <input type="checkbox" checked={approved} onChange={e => setApproved(e.target.checked)} />
        <span>결제 금액 전액을 환불하고 광고 제거 혜택을 회수합니다. 이 작업은 되돌릴 수 없음을 확인했습니다.</span>
      </label>
      <button type="button" className={s.refund} disabled={!refundCommand(preview, row, reason, digits, approved)}
        onClick={() => {
          const command = refundCommand(preview, row, reason, digits, approved);
          if (command) send(command);
          else setExpired(true);
        }}>
        {displayPrice(preview)} 전액 환불 및 혜택 회수
      </button>
    </>
  );
}

function OrderDialog({ app, token, end, row, productId, close }: Session & {
  row: Purchase; productId: string; close: (refreshTotals: boolean, checked: boolean) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [manual, setManual] = useState("");
  const [orderId, setOrderId] = useState(row.orderId);
  const [preview, setPreview] = useState<Preview>();
  const [error, setError] = useState("");
  const [result, setResult] = useState<RefundStatus>();
  const [sending, setSending] = useState(false);
  const sent = useRef(false);
  const leave = () => {
    if (!sending) close(sent.current || preview?.orderState === "REFUNDED", !!preview);
  };

  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  useEffect(() => {
    if (!orderId) return;
    const controller = new AbortController();
    const { signal } = controller;
    purchaseRequest<Preview>(app.id, token, "preview", { userId: row.userId, orderId }, end, signal)
      .then(data => {
        if (signal.aborted) return;
        if (!matchesOrder(app.id, productId, row, orderId, data)) {
          throw new PurchaseError("앱, 상품, 구매자 또는 주문번호가 일치하지 않습니다.");
        }
        setPreview(data);
      }).catch(err => {
        if (signal.aborted) return;
        setError(err instanceof PurchaseError ? err.message : "Google Play 주문을 조회할 수 없습니다.");
        if (!row.orderId) setOrderId(null);
      });
    return () => controller.abort();
  }, [app.id, end, orderId, productId, row, token]);

  async function send(body: NonNullable<ReturnType<typeof refundCommand>>) {
    if (sent.current) return;
    sent.current = true;
    setSending(true);
    try {
      const { status } = await purchaseRequest<{ status: RefundStatus }>(app.id, token, "refund", body, end);
      setResult(Object.hasOwn(statuses, status) ? status : "unknown");
    } catch (err) {
      if (err instanceof PurchaseError) setError(err.message);
      setResult(err instanceof PurchaseError && err.code === "play_order_forbidden" ? "rejected" : "unknown");
    } finally {
      setSending(false);
    }
  }

  return (
    <dialog ref={dialog} className={s.dialog} aria-labelledby="order-heading"
      onCancel={event => { event.preventDefault(); leave(); }}>
      <div className={a.panelHeading}>
        <h2 id="order-heading">Google Play 주문 확인</h2>
        <button type="button" className={s.close} aria-label="닫기" onClick={leave} disabled={sending}><X size={19} /></button>
      </div>
      <dl className={s.details}>
        <dt>앱</dt><dd>{appName(app)}{preview && <small>{preview.packageName}</small>}</dd>
        <dt>상품</dt><dd>광고 제거 · {productId}</dd>
        <dt>구매자 ID</dt><dd>{row.userId}</dd>
        {orderId && <><dt>주문번호</dt><dd>{orderId}</dd></>}
        {preview && <>
          {!result && <><dt>Play 상태</dt><dd>{playStates.get(preview.orderState) || preview.orderState}</dd></>}
          <dt>결제 금액</dt><dd className={s.amount}>{displayPrice(preview) || "확인 불가"}</dd>
        </>}
      </dl>
      {!orderId && <form autoComplete="off" className={s.manual} onSubmit={e => {
        e.preventDefault();
        setError("");
        setOrderId(manual.trim().toUpperCase());
      }}>
        <label>영수증의 Google Play 주문번호
          <input autoComplete="off" spellCheck={false} placeholder="GPA.0000-0000-0000-00000"
            value={manual} maxLength={64} onChange={e => setManual(e.target.value)} />
        </label>
        <p>기존 구매에 주문번호가 없습니다. 구매자 ID와 주문의 일치 여부를 확인합니다.</p>
        <button className={s.primary} disabled={!manual.trim()}>주문 대조</button>
      </form>}
      {error && <p className={s.error} role="alert">{error}</p>}
      {orderId && !preview && !error && <p role="status" className={s.notice}>Google Play에서 주문을 확인하고 있습니다.</p>}
      {result ? <div className={s.notice} role="status">
        <strong>{statuses[result][0]}</strong>
        <p>{statuses[result][1]}</p>
        {result !== "refunded" && <PlayConsole />}
      </div> : preview && <ConfirmRefund preview={preview} row={row} sending={sending} send={send} />}
      <button className={s.cancel} type="button" onClick={leave} disabled={sending}>{result ? "목록 새로고침" : "목록으로"}</button>
    </dialog>
  );
}

export default function RefundPanel({ app, token, end, onRefund }: Session & { onRefund: () => void }) {
  const [draft, setDraft] = useState("");
  const [filter, setFilter] = useState({ query: "", offset: 0 });
  const [page, setPage] = useState<PurchasePage>();
  const [selected, setSelected] = useState<Purchase>();
  const [error, setError] = useState("");
  const { query, offset } = filter;

  function search(value: string, start = 0) {
    setPage(undefined);
    setError("");
    setDraft(value);
    setFilter({ query: value, offset: start });
  }
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    purchaseRequest<PurchasePage>(app.id, token, "search", filter, end, signal).then(data => {
      if (!Array.isArray(data.rows) || !data.productId) throw new Error("Invalid page");
      if (!signal.aborted) setPage(data);
    }).catch(err => {
      if (!signal.aborted) setError(err instanceof PurchaseError ? err.message : "구매 내역을 불러오지 못했습니다.");
    });
    return () => controller.abort();
  }, [app.id, token, filter, end]);

  return (
    <section className={a.panel + " " + s.panel} aria-label="광고 제거 구매 및 환불">
      <div className={a.panelHeading}>
        <h2><ReceiptText size={19} aria-hidden />광고 제거 구매·환불</h2>
        <button className={a.control} onClick={() => search(query, offset)} aria-label="구매 내역 새로고침" disabled={!page && !error}>
          <RefreshCw size={14} aria-hidden /><span>새로고침</span>
        </button>
      </div>
      <form className={s.search} autoComplete="off" onSubmit={e => {
        e.preventDefault();
        const input = draft.trim();
        search(/^gpa\./i.test(input) ? input.toUpperCase() : input);
      }}>
        <input type="search" autoComplete="off" spellCheck={false} maxLength={128}
          aria-label="구매자 ID 또는 Google Play 주문번호" placeholder="게임 ID 또는 GPA 주문번호 전체"
          value={draft} onChange={e => setDraft(e.target.value)} />
        <button className={s.primary}><Search size={15} aria-hidden />검색</button>
        {query && <button className={a.control} type="button" onClick={() => search("")}>전체 보기</button>}
      </form>
      {query && <p className={s.scope}>검색 결과 · {query}</p>}
      {error ? <p className={s.error} role="alert">{error}</p> :
        !page ? <p className={a.empty} role="status">구매 내역을 불러오는 중입니다.</p> :
        !page.rows.length ? <p className={a.empty} role="status">{query
          ? "일치하는 구매가 없습니다. 주문번호가 저장되지 않은 이전 구매는 구매자 ID로 찾아보세요."
          : "확인된 광고 제거 구매가 없습니다."}</p> :
        <div className={s.list}>
          <table aria-label="광고 제거 주문 내역">
            <thead><tr><th>구매자 ID</th><th>Google Play 주문번호</th><th>광고 제거</th><th>환불 상태</th><th>주문 관리</th></tr></thead>
            <tbody>
              {page.rows.map((item, i) => (
                <tr key={i}>
                  <td data-label="구매자 ID"><bdi>{item.userId}</bdi>{item.nickname && <small>{item.nickname}</small>}</td>
                  <td data-label="주문번호"><bdi>{item.orderId || "번호 미등록"}</bdi><small>확인 <Time value={item.verifiedAt} /></small></td>
                  <td data-label="광고 제거"><span className={a.badge} data-state={item.state}>{entitlement[item.state]}</span></td>
                  <td data-label="환불 상태" data-refund={item.refundStatus}>
                    {item.refundStatus ? statuses[item.refundStatus]?.[0] || "확인 필요" : "기록 없음"}
                    {item.refundAt && <small><Time value={item.refundAt} /></small>}
                  </td>
                  <td><button className={s.check} onClick={() => setSelected(item)}>
                    {!item.orderId ? "주문번호 입력" : item.refundStatus ? "상태 확인" : "주문 확인"}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>}
      {page && (page.hasMore || offset > 0) && <div className={s.pages}>
        <button className={a.control} disabled={!offset} onClick={() => search(query, offset - pageSize)}><ChevronLeft size={15} />이전</button>
        <span>{offset / pageSize + 1}페이지</span>
        <button className={a.control} disabled={!page.hasMore} onClick={() => search(query, offset + pageSize)}>다음<ChevronRight size={15} /></button>
      </div>}
      <p className={a.hint}>주문을 확인한 뒤 전액 환불과 광고 제거 혜택 회수를 함께 요청할 수 있습니다. 모든 시각은 한국 기준입니다. <PlayConsole /></p>
      {page && selected && <OrderDialog app={app} token={token} end={end} row={selected} productId={page.productId}
        close={(refreshTotals, checked) => {
          setSelected(undefined);
          if (refreshTotals) onRefund();
          if (checked) search(query, offset);
        }} />}
    </section>
  );
}
