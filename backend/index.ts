import express from "express";
import "dotenv/config";
import { fromNodeHeaders, toNodeHandler } from "better-auth/node";
import { auth } from "./lib/auth";
import catalogRouter from "./routes/catalogRoute";
import cartRouter from "./routes/cartRoute";

const app = express();
const PORT = process.env.PORT || 8080;
const allowedOrigins = new Set([
  process.env.FRONTEND_URL || "http://localhost:5173",
]);

app.use((req, res, next) => {
  const origin = req.headers.origin;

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
        "Content-Type, Authorization",
    );
  }

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  next();
});

app.all("/api/auth/{*auth}", toNodeHandler(auth));

app.use(express.json());

app.use("/api/catalog", catalogRouter);

app.use("/api/cart", cartRouter);

app.get("/api/me", async (req, res) => {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });

  if (!session) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  res.json(session.user);
});

app.listen(PORT, () => {
  console.log(`port is running on ${PORT}`);
});
