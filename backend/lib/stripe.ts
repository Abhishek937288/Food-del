import { config as dotenvConfig } from "dotenv";
import { fileURLToPath } from "node:url";
import Stripe from "stripe";

// Ensure we load the correct .env file even if process.cwd() differs.
dotenvConfig({
  path: fileURLToPath(new URL("../.env", import.meta.url)),
});

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

if (!stripeSecretKey) {
  throw new Error("STRIPE_SECRET_KEY is required");
}

export const stripe = new Stripe(stripeSecretKey, {
  // Keep the API version stable - use a specific stable version
  apiVersion: "2024-11-20",
});
