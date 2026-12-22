import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { DefaultChatTransport } from "ai/ui";
import { ArrowUp, BotMessageSquare, Square, SquarePen, X } from "lucide-react";
import { authFetch, useSession } from "../lib/authClient";
import { TomatoIcon } from "./TomatoIcon";

const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:8080";

const transport = new DefaultChatTransport({
  api: `${backendUrl}/api/chat`,
  credentials: "include",
  fetch: authFetch, // adds the Bearer token
  prepareSendMessagesRequest: ({ messages }) => ({
    body: { messages: messages.slice(-10) },
  }),
});

type ChatUsage = { used: number; limit: number; remaining: number };

const getChatUsage = async (): Promise<ChatUsage> => {
  const response = await authFetch(`${backendUrl}/api/chat/usage`, { credentials: "include" });
  if (!response.ok) throw new Error("Unable to load chat usage");
  return (await response.json()).data;
};

const getErrorText = (error: Error) => {
  if (error.message.includes("DAILY_LIMIT")) {
    return "You've used today's AI chat limit. It resets at midnight.";
  }
  if (error.message.includes("Too many messages")) {
    return "You've sent a lot of messages. Please try again in a few minutes.";
  }
  return "Something went wrong. Please try again.";
};

const SUGGESTIONS = [
  "Show me dishes under ₹150",
  "What's in my cart?",
  "Where is my order?",
  "How can I contact you?",
];

const AiAvatar = ({ className = "h-8 w-8" }: { className?: string }) => (
  <span
    className={`flex shrink-0 items-center justify-center rounded-full bg-tint ${className}`}
  >
    <TomatoIcon className="h-[68%] w-[68%]" />
  </span>
);

const TypingDots = () => (
  <div className="flex items-center gap-3" role="status" aria-label="AI Assistant is typing">
    <AiAvatar />
    <span className="flex gap-1 rounded-2xl rounded-tl-sm bg-tint px-4 py-3.5">
      {[0, 150, 300].map((delay) => (
        <span
          key={delay}
          className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </span>
  </div>
);

const ChatWindow = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const queryClient = useQueryClient();
  const { messages, setMessages, sendMessage, stop, status, error, clearError } = useChat({
    transport,
    // The assistant can change the cart, so refresh it everywhere on the page.
    onFinish: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
      queryClient.invalidateQueries({ queryKey: ["chat-usage"] });
    },
  });
  const { data: usage } = useQuery({
    queryKey: ["chat-usage"],
    queryFn: getChatUsage,
    enabled: open,
  });
  const limitReached = usage?.remaining === 0;

  const busy = status === "submitted" || status === "streaming";
  const lastMessage = messages[messages.length - 1];
  // Tools run before any text arrives, so keep the dots until there is text.
  const waitingForText =
    busy &&
    !(
      lastMessage?.role === "assistant" &&
      lastMessage.parts.some((part) => part.type === "text" && part.text)
    );

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ block: "nearest" });
  }, [messages, waitingForText, error, open]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const send = (text: string) => {
    if (!text.trim() || busy || limitReached) return;
    sendMessage({ text: text.trim() });
    setInput("");
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(input);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send(input);
    }
  };

  const startNewChat = () => {
    stop();
    clearError();
    setMessages([]);
    inputRef.current?.focus();
  };

  return (
    <section
      aria-label="AI Assistant"
      className={`${open ? "flex" : "hidden"} fixed inset-x-3 bottom-3 top-3 z-50 flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-2xl shadow-shade/20 sm:left-auto sm:right-6 sm:top-auto sm:bottom-6 sm:h-[min(520px,calc(100vh-6rem))] sm:w-[400px]`}
    >
      {/* Header */}
      <header className="flex items-center gap-3 border-b border-line bg-surface px-4 py-3">
        <AiAvatar className="h-10 w-10" />
        <div className="flex-1">
          <h2 className="text-xl font-bold leading-tight text-brand-text">AI Assistant</h2>
          <p className="text-xs text-ink-muted">Menu, cart and order help</p>
        </div>
        <button
          type="button"
          onClick={startNewChat}
          aria-label="New chat"
          title="New chat"
          className="rounded-full p-2 text-ink-muted transition hover:bg-tint hover:text-brand-text"
        >
          <SquarePen className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close chat"
          title="Close"
          className="rounded-full p-2 text-ink-muted transition hover:bg-tint hover:text-brand-text"
        >
          <X className="h-5 w-5" />
        </button>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-5" aria-live="polite">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <AiAvatar className="h-16 w-16" />
            <h3 className="mt-4 text-xl font-bold text-ink">How can I help you?</h3>
            <div className="mt-6 grid w-full grid-cols-2 gap-2">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => send(suggestion)}
                  disabled={limitReached}
                  className="disabled:cursor-not-allowed disabled:opacity-60 rounded-2xl border border-line bg-tint px-3 py-3 text-left text-sm font-medium text-ink-soft transition hover:border-tomato hover:bg-tint"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {messages.map((message) => {
              const text = message.parts
                .map((part) => (part.type === "text" ? part.text : ""))
                .filter(Boolean)
                .join("\n\n");
              if (!text) return null;

              return message.role === "user" ? (
                <div key={message.id} className="flex justify-end">
                  <p className="max-w-[80%] whitespace-pre-wrap break-words rounded-2xl rounded-br-sm bg-brand px-4 py-2.5 text-sm font-medium leading-relaxed text-on-brand">
                    {text}
                  </p>
                </div>
              ) : (
                <div key={message.id} className="flex items-start gap-3">
                  <AiAvatar />
                  <p className="min-w-0 max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-tl-sm bg-tint px-4 py-2.5 text-sm leading-relaxed text-ink">
                    {text}
                  </p>
                </div>
              );
            })}
            {waitingForText && <TypingDots />}
          </div>
        )}
        {error && (
          <p role="alert" className="mt-5 rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">
            {getErrorText(error)}
          </p>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="px-4 pb-3">
        <div className="flex items-end gap-2 rounded-3xl border border-line-strong bg-surface py-2 pl-4 pr-2 shadow-sm transition focus-within:border-tomato">
          <textarea
            ref={inputRef}
            rows={1}
            value={input}
            maxLength={500}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={limitReached}
            placeholder={limitReached ? "Daily limit reached" : "Ask anything"}
            aria-label="Message"
            className="field-sizing-content max-h-28 flex-1 resize-none self-center bg-transparent text-sm leading-6 text-ink outline-none placeholder:text-ink-muted"
          />
          {busy ? (
            <button
              type="button"
              onClick={() => stop()}
              aria-label="Stop"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand text-on-brand transition-opacity hover:opacity-90"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim() || limitReached}
              aria-label="Send"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand text-on-brand transition-opacity hover:opacity-90 disabled:bg-surface-strong disabled:text-ink-muted"
            >
              <ArrowUp className="h-5 w-5" />
            </button>
          )}
        </div>
        <p className="mt-2 text-center text-xs text-ink-muted">
          {limitReached
            ? "You've used today's AI chat limit. It resets at midnight."
            : usage
              ? `AI can make mistakes. ${Math.ceil((usage.remaining / usage.limit) * 100)}% of today's limit left.`
              : "AI can make mistakes."}
        </p>
      </form>
    </section>
  );
};

const ChatBot = () => {
  const { data: session } = useSession();
  const [open, setOpen] = useState(false);

  if (!session) return null; // logged-out visitors never see the chat

  return (
    <>
      {/* Stays mounted while closed so the conversation is kept. */}
      <ChatWindow key={session.user.id} open={open} onClose={() => setOpen(false)} />
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open AI Assistant"
          title="AI Assistant"
          className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full border border-line bg-surface text-brand-text shadow-lg shadow-shade/30 transition hover:-translate-y-0.5 hover:border-tomato"
        >
          {/* The first path is the antenna: green, like the tomato's stem. */}
          <BotMessageSquare
            className="h-8 w-8 [&>path:first-child]:stroke-leaf"
            aria-hidden="true"
          />
        </button>
      )}
    </>
  );
};

export default ChatBot;
