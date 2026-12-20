import type { PurchaseState } from "./admin-api";

export type RefundStatus = "processing" | "submitted" | "refunded" | "unknown" | "rejected";
export type Purchase = {
  userId: string;
  nickname: string | null;
  orderId: string | null;
  state: PurchaseState;
  verifiedAt: string;
  refundStatus: RefundStatus | null;
  refundAt: string | null;
};
export type PurchasePage = { rows: Purchase[]; hasMore: boolean; productId: string };
export type Preview = {
  userId: string;
  orderId: string;
  productId: string;
  packageName: string;
  amount: string;
  currency: string;
  confirmation: string | null;
  expiresAt: string | null;
  orderState: string;
  eligible: boolean;
};

const products = new Map([
  ["deadair", { packageName: "kr.deadair.luckdefense", productId: "remove_ads" }],
  ["dalpong", { packageName: "dev.titantool.dalpong", productId: "dalpong_remove_ads" }],
  ["mongle", { packageName: "dev.titantool.mongle", productId: "mongle_remove_ads" }],
]);

export const reasons = {
  customer_request: "구매자 요청",
  duplicate: "중복 결제",
  technical: "기술적 문제",
  other: "기타",
};

export function canManageOrders(appId: string, refundApps?: string[]) {
  return products.has(appId) && Array.isArray(refundApps) && refundApps.includes(appId);
}

export function matchesOrder(appId: string, productId: string, row: Purchase, orderId: string, preview: Preview) {
  const product = products.get(appId);
  return !!product && product.packageName === preview.packageName &&
    product.productId === preview.productId && productId === preview.productId &&
    !!row.userId && row.userId === preview.userId &&
    (!row.orderId || row.orderId === orderId) && orderId === preview.orderId &&
    /^GPA\.\d{4}-\d{4}-\d{4}-\d{5}$/.test(orderId);
}

// Preserve the exact value supplied by Play, including non-standard currency precision.
export function displayPrice({ amount, currency }: Preview) {
  if (typeof amount !== "string" || !/^\d+(?:\.\d{1,9})?$/.test(amount) || !/^[A-Z]{3}$/.test(currency)) return "";
  const [whole, fraction] = amount.split(".");
  return whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (fraction ? "." + fraction : "") + " " + currency;
}

export function canRefund(preview: Preview, row: Purchase) {
  return preview.eligible === true && preview.orderState === "PROCESSED" &&
    preview.userId === row.userId && (!row.orderId || row.orderId === preview.orderId) &&
    !!preview.confirmation && !!preview.expiresAt &&
    Date.parse(preview.expiresAt) > Date.now() && !!displayPrice(preview) && Number(preview.amount) > 0 &&
    row.state === "active" && (!row.refundStatus || row.refundStatus === "rejected");
}

// Only build a command from a freshly checked order. No editable amount or partial refund.
export function refundCommand(preview: Preview, row: Purchase, reason: string, digits: string, approved: boolean) {
  if (!canRefund(preview, row) || !Object.hasOwn(reasons, reason) || !approved ||
      !/^\d{4}$/.test(digits) || !preview.orderId.endsWith(digits)) return null;
  return {
    confirmation: preview.confirmation, orderId: preview.orderId, userId: preview.userId,
    reason, revoke: true,
  };
}
