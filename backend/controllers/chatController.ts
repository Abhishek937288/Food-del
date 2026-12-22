import type { Request, Response } from "express";
import { pipeAgentUIStreamToResponse } from "ai";
import { createChatAgent } from "../lib/chatAgent";
import { addChatUsage, getChatUsage, STOPPED_REPLY_TOKENS } from "../lib/chatUsage";

export const chat = async (req: Request, res: Response) => {
  const userId = (req as any).user.id as string; // set by requireAuth
  const messages = req.body?.messages;

  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ success: false, message: "messages are required" });
  }

  const recordUsage = (tokens: number) =>
    addChatUsage(userId, tokens).catch((error) =>
      console.error("Saving chat usage failed:", error),
    );

  try {
    const { remaining } = await getChatUsage(userId);
    if (remaining === 0) {
      return res.status(429).json({
        success: false,
        code: "DAILY_LIMIT",
        message: "You have used today's AI chat limit. It resets at midnight.",
      });
    }

    // Stop paying for tokens if the customer presses Stop or closes the page.
    const abort = new AbortController();
    res.on("close", () => {
      if (res.writableFinished) return;
      abort.abort();
      void recordUsage(STOPPED_REPLY_TOKENS);
    });

    await pipeAgentUIStreamToResponse({
      response: res,
      agent: createChatAgent(userId),
      // The browser must not be able to send its own system messages.
      uiMessages: messages.filter(
        (m) => m?.role === "user" || m?.role === "assistant",
      ),
      abortSignal: abort.signal,
      onStepEnd: ({ usage }) => recordUsage(usage.totalTokens ?? STOPPED_REPLY_TOKENS),
      onError: (error) => {
        console.error("Chat stream error:", error);
        return "Something went wrong. Please try again.";
      },
    });
  } catch (error) {
    console.error("Chat failed:", error);
    if (!res.headersSent) {
      res.status(500).json({ success: false, message: "Chat failed" });
    }
  }
};

export const chatUsage = async (req: Request, res: Response) => {
  try {
    const usage = await getChatUsage((req as any).user.id);
    return res.json({ success: true, data: usage });
  } catch (error) {
    console.error("Chat usage failed:", error);
    return res.status(500).json({ success: false, message: "Failed to load chat usage" });
  }
};
