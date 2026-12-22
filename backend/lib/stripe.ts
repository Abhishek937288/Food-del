import { config as dotenvConfig } from "dotenv";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import Stripe from "stripe";

const __dirname = dirname(fileURLToPath(import.meta.url));

// Ensure we load the correct environment files even if process.cwd() differs.
dotenvConfig({ path: resolve(__dirname, "../.env") });
dotenvConfig({ path: resolve(__dirname, "../.env.local") });

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

if (!stripeSecretKey) {
  throw new Error("STRIPE_SECRET_KEY is required");
}

export const stripe = new Stripe(stripeSecretKey, {
  // Keep the API version stable - use a specific stable version
  apiVersion: "2025-08-27.basil",
});

// "no_payment_required" is what Stripe reports when a promotion code covers the full total.
export const isCheckoutPaid = (
  session: Pick<Stripe.Checkout.Session, "status" | "payment_status" | "metadata">,
  orderId: string,
) =>
  session.metadata?.orderId === orderId &&
  session.status === "complete" &&
  (session.payment_status === "paid" ||
    session.payment_status === "no_payment_required");
