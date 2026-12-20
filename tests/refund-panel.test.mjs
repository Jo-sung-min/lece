import assert from "node:assert/strict";
import { test } from "node:test";
import { purchaseRequest, PurchaseError } from "../src/app/admin/admin-api.ts";
import {
  canManageOrders, canRefund, displayPrice, matchesOrder, refundCommand,
} from "../src/app/admin/refund-policy.ts";

const row = { userId: "game-account", orderId: "GPA.1111-2222-3333-45678", state: "active", refundStatus: null };
const preview = {
  userId: row.userId, orderId: row.orderId, productId: "remove_ads", packageName: "kr.deadair.luckdefense",
  amount: "3500", currency: "KRW", eligible: true, orderState: "PROCESSED",
  confirmation: "single-use-test", expiresAt: new Date(Date.now() + 60000).toISOString(),
};

test("read permission or a malformed scope never grants the refund UI", () => {
  for (const grants of [undefined, [], "*", "deadair", ["*"], ["dalpong"]]) {
    assert.equal(canManageOrders("deadair", grants), false);
  }
  for (const app of ["deadair", "dalpong", "mongle"]) assert.equal(canManageOrders(app, [app]), true);
  assert.equal(canManageOrders("another", ["another"]), false);
});

test("preview must match the exact app, package, item, game user and order, even on manual lookup", () => {
  const matches = (data, source = row, app = "deadair") =>
    matchesOrder(app, "remove_ads", source, row.orderId, data);
  assert.ok(matches(preview));
  assert.ok(matches(preview, { ...row, orderId: null }));
  assert.ok(!matches(preview, row, "dalpong"));
  assert.ok(!matches(preview, { ...row, orderId: "GPA.1111-2222-3333-99999" }));
  for (const key of ["packageName", "productId", "userId", "orderId"]) {
    assert.ok(!matches({ ...preview, [key]: "different" }, { ...row, orderId: null }));
  }
});

test("expired, inactive, ambiguous, non-positive and refunded orders have no refund command", () => {
  const failures = [
    { expiresAt: new Date(0).toISOString() }, { expiresAt: "bad" }, { confirmation: null }, { eligible: false },
    { amount: "0" }, { amount: "-35" }, { amount: 35 }, { currency: "won" }, { amount: "3.5e3" },
    { userId: "someone-else" }, { orderId: "GPA.1111-2222-3333-95678" },
    ...["PENDING", "REFUNDED", "CANCELED", "PENDING_REFUND", "PARTIALLY_REFUNDED"].map(orderState => ({ orderState })),
  ];
  for (const overrides of failures) {
    assert.equal(refundCommand({ ...preview, ...overrides }, row, "technical", "5678", true), null);
  }
  for (const state of ["revoked", "pending_ack"]) assert.ok(!canRefund(preview, { ...row, state }));
  for (const refundStatus of ["submitted", "processing", "refunded", "unknown"]) {
    assert.ok(!canRefund(preview, { ...row, refundStatus }));
  }
});

test("requires matching last digits, operator reason and explicit full refund plus revocation approval", () => {
  for (const params of [["technical", "1234", true], ["other", "678", true], ["", "5678", true],
    ["unlisted", "5678", true], ["constructor", "5678", true], ["other", "5678", false]]) {
    assert.equal(refundCommand(preview, row, ...params), null);
  }
  assert.deepEqual(refundCommand(preview, row, "customer_request", "5678", true), {
    orderId: row.orderId, userId: row.userId, reason: "customer_request", revoke: true,
    confirmation: preview.confirmation,
  });
  assert.equal(displayPrice(preview), "3,500 KRW");
  assert.equal(displayPrice({ ...preview, amount: "12345.012345678", currency: "USD" }), "12,345.012345678 USD");
});

test("one POST per attempt, no URL identifiers or retry after loss of refund response", async t => {
  const oldWindow = globalThis.window;
  globalThis.window = { location: { hostname: "localhost" }, clearTimeout, setTimeout };
  t.after(() => { globalThis.window = oldWindow; });
  const fetch = t.mock.method(globalThis, "fetch", async () => { throw new Error("offline"); });
  const denied = t.mock.fn();
  const body = refundCommand(preview, row, "other", "5678", true);
  await assert.rejects(purchaseRequest("deadair", "test", "refund", body, denied), /offline/);
  assert.equal(fetch.mock.callCount(), 1);
  const [url, options] = fetch.mock.calls[0].arguments;
  assert.match(url, /\/apps\/deadair\/purchases\/refund$/);
  assert.doesNotMatch(url, /game-account|GPA|single-use-test/);
  assert.equal(options.method, "POST");
  assert.deepEqual(JSON.parse(options.body), body);
  assert.equal(options.cache, "no-store");
  assert.equal(options.redirect, "error");
  assert.equal(options.credentials, "omit");
  const fail = code => Response.json({ code, message: "권한 확인" }, { status: 403 });
  fetch.mock.mockImplementation(async () => fail("play_order_forbidden"));
  await assert.rejects(purchaseRequest("deadair", "test", "preview", row, denied), PurchaseError);
  assert.equal(denied.mock.callCount(), 0);
  fetch.mock.mockImplementation(async () => fail("admin_forbidden"));
  await assert.rejects(purchaseRequest("deadair", "test", "search", { query: "", offset: 0 }, denied), PurchaseError);
  assert.equal(denied.mock.callCount(), 1);
});
