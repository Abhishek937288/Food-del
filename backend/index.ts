import express from "express";
import "dotenv/config";
import { fromNodeHeaders, toNodeHandler } from "better-auth/node";
import { auth } from "./lib/auth";
import catalogRouter from "./routes/catalogRoute";
import cartRouter from "./routes/cartRoute";
import orderRouter from "./routes/orderRoute";
import { stripeWebhook } from "./controllers/stripeWebhookController";

const app = express();
const PORT = process.env.PORT || 8080;

const frontendUrl = process.env.FRONTEND_URL;
console.log("FRONTEND_URL env:", frontendUrl);

const allowedOrigins = new Set([
  frontendUrl,
  "http://localhost:5173",
  "http://localhost:5174",
].filter(Boolean) as string[]);

console.log("Allowed CORS origins:", [...allowedOrigins]);

function setCorsHeaders(req: express.Request, res: express.Response) {
  const origin = req.headers.origin;
  console.log("Request origin:", origin, "| Match:", origin ? allowedOrigins.has(origin) : false);

  if (origin && allowedOrigins.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader(
      "Access-Control-Allow-Methods",
      "GET,POST,PUT,PATCH,DELETE,OPTIONS",
    );
    res.setHeader(
      "Access-Control-Allow-Headers",
      req.headers["access-control-request-headers"] ||
        "Content-Type, Authorization, Stripe-Signature",
    );
  }
}

// CORS middleware — must run before everything
app.use((req, res, next) => {
  setCorsHeaders(req, res);

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  next();
});

// Stripe webhook requires the raw body to verify the signature.
// This must come BEFORE express.json() middleware
app.post(
  "/api/webhooks/stripe",
  express.raw({ type: "application/json" }),
  stripeWebhook,
);

app.use(express.json());

// Inject session token from Authorization header into cookie for better-auth
app.all("/api/auth/{*auth}", (req, _res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.slice(7);
    req.headers.cookie = `better-auth.session_token=${token}`;
  }
  next();
}, toNodeHandler(auth));

app.use("/api/catalog", catalogRouter);

app.use("/api/cart", cartRouter);

app.use("/api/order", orderRouter);

app.get("/api/me", async (req, res) => {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.slice(7);
    req.headers.cookie = `better-auth.session_token=${token}`;
  }

  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });

  if (!session) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  res.json(session.user);
});

// Debug endpoint — hit this to verify env vars are loaded
app.get("/api/debug/cors", (req, res) => {
  res.json({
    FRONTEND_URL: process.env.FRONTEND_URL,
    allowedOrigins: [...allowedOrigins],
    requestOrigin: req.headers.origin,
  });
});

app.listen(PORT, () => {
  console.log(`port is running on ${PORT}`);
});
