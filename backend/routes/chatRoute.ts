import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { requireAuth } from "../lib/authMiddleware";
import { chat, chatUsage } from "../controllers/chatController";

const chatRouter = Router();

// Runs after requireAuth, so the limit is per user rather than per IP.
const chatLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 30,
  keyGenerator: (req) => (req as any).user.id,
  message: { success: false, message: "Too many messages. Please try again later." },
});

chatRouter.get("/usage", requireAuth, chatUsage);
chatRouter.post("/", requireAuth, chatLimiter, chat);

export default chatRouter;
