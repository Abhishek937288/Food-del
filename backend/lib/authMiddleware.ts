import crypto from "crypto";
import type { Request, Response, NextFunction } from "express";
import { auth } from "../lib/auth";
import { fromNodeHeaders } from "better-auth/node";

// better-auth stores its session cookie as `<token>.<base64(hmacSHA256(token, secret))>`
// (see better-call signCookieValue). A raw token in the cookie fails signature
// verification, so we must sign it before injecting it into req.headers.cookie.
export function injectTokenFromAuthHeader(req: Request) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) return;

  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret) return;

  const token = authHeader.slice(7);
  const signature = crypto
    .createHmac("sha256", secret)
    .update(token)
    .digest("base64");
  const signedValue = encodeURIComponent(`${token}.${signature}`);
  // Production serves over HTTPS, so better-auth names its session cookie
  // with the `__Secure-` prefix and requires an exact match (no fallback to
  // the unprefixed name) when reading it back. Inject both forms so this
  // works in dev (http, unprefixed) and production (https, prefixed).
  const sessionCookies = [
    `better-auth.session_token=${signedValue}`,
    `__Secure-better-auth.session_token=${signedValue}`,
  ].join("; ");

  req.headers.cookie = req.headers.cookie
    ? `${req.headers.cookie}; ${sessionCookies}`
    : sessionCookies;
}

export const requireAuth = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    injectTokenFromAuthHeader(req);

    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!session) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    (req as any).user = session.user;
    next();
  } catch (error) {
    console.error("Auth middleware error:", error);
    return res.status(500).json({
      success: false,
      message: "Authentication error",
    });
  }
};
