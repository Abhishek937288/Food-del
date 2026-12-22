import type { Request, Response } from "express";
import { pipeAgentUIStreamToResponse } from "ai";
import { createChatAgent } from "../lib/chatAgent";

export const chat = async (req: Request, res: Response) => {
  const userId = (req as any).user.id as string; // set by requireAuth
  const messages = req.body?.messages;

  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ success: false, message: "messages are required" });
  }

  // Stop paying for tokens if the customer closes the page.
  const abort = new AbortController();
  res.on("close", () => abort.abort());

  try {
    await pipeAgentUIStreamToResponse({
      response: res,
      agent: createChatAgent(userId),
      // The browser must not be able to send its own system messages.
      uiMessages: messages.filter(
        (m) => m?.role === "user" || m?.role === "assistant",
      ),
      abortSignal: abort.signal,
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
