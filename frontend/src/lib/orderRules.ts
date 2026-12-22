// Stripe rejects payments worth less than about 50 US cents, which is roughly ₹47.
// Keep in sync with backend/lib/orderRules.ts, which enforces it.
export const MIN_ORDER_TOTAL = 50;
