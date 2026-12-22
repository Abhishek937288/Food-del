import { prisma } from "./prisma";

const DEFAULT_DAILY_LIMIT = 50_000; // about 12 messages

const configuredLimit = Number(process.env.CHAT_DAILY_TOKEN_LIMIT);
export const CHAT_DAILY_TOKEN_LIMIT =
  Number.isInteger(configuredLimit) && configuredLimit > 0
    ? configuredLimit
    : DEFAULT_DAILY_LIMIT;

// OpenAI does not report usage for a reply that is stopped halfway, so charge a
// typical step. Otherwise pressing Stop every time would avoid the limit.
export const STOPPED_REPLY_TOKENS = 2_500;

// The allowance resets at midnight in India. Format: 2026-12-22
const today = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());

export const getChatUsage = async (userId: string) => {
  const usage = await prisma.chatUsage.findUnique({
    where: { userId_day: { userId, day: today() } },
  });
  const used = usage?.tokens ?? 0;
  return {
    used,
    limit: CHAT_DAILY_TOKEN_LIMIT,
    remaining: Math.max(0, CHAT_DAILY_TOKEN_LIMIT - used),
  };
};

export const addChatUsage = async (userId: string, tokens: number) => {
  const day = today();
  await prisma.chatUsage.upsert({
    where: { userId_day: { userId, day } },
    create: { userId, day, tokens },
    update: { tokens: { increment: tokens } },
  });
};
