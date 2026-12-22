// Stripe rejects payments worth less than about 50 US cents, which is roughly ₹47.
// Keep in sync with frontend/src/lib/orderRules.ts.
export const MIN_ORDER_TOTAL = 50;

export const minOrderMessage = `The minimum order is ₹${MIN_ORDER_TOTAL}, including delivery. Please add more dishes.`;
