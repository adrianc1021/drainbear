/**
 * 後台登入（老闆用嘅簡單密碼制）
 *
 * 設計取捨：
 * - 只接受「伺服器環境變數 ADMIN_PASSWORD」作為密碼來源，避免寫死密碼入
 *   repo；用 constant-time 比較防止時序側信道。
 * - 登入成功後簽發 HttpOnly JWT session cookie（HS256），金鑰由
 *   ADMIN_SESSION_SECRET／JWT_SECRET／ADMIN_PASSWORD 衍生，唔會明文落
 *   cookie。
 * - 登入嘗試有簡單記憶體限流（每個 IP 15 分鐘 8 次），重啟後歸零。
 * 呢個模組唔會拋出含有敏感資料嘅錯誤訊息。
 */
import { parse as parseCookie } from "cookie";
import { createHash, timingSafeEqual } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import type { Request, Response } from "express";

export const ADMIN_SESSION_COOKIE = "drainbear_admin";
const SESSION_ISSUER = "drainbear-admin";
const SESSION_AUDIENCE = "drainbear-admin";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 日

function sessionKey(): Uint8Array {
  const secret =
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    process.env.JWT_SECRET?.trim() ||
    process.env.ADMIN_PASSWORD?.trim() ||
    "";
  if (!secret) {
    throw new Error("Admin session secret is not configured");
  }
  return createHash("sha256")
    .update(`drainbear-admin-session:${secret}`)
    .digest();
}

export function isAdminPasswordConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD?.trim());
}

export function verifyAdminPassword(candidate: string): boolean {
  const expected = process.env.ADMIN_PASSWORD ?? "";
  if (!expected || typeof candidate !== "string") return false;
  const given = createHash("sha256").update(candidate, "utf8").digest();
  const target = createHash("sha256").update(expected, "utf8").digest();
  return timingSafeEqual(given, target);
}

export async function issueAdminSession(): Promise<string> {
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer(SESSION_ISSUER)
    .setAudience(SESSION_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(sessionKey());
}

export async function verifyAdminSession(
  token: string | undefined
): Promise<boolean> {
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, sessionKey(), {
      issuer: SESSION_ISSUER,
      audience: SESSION_AUDIENCE,
    });
    return payload.role === "admin";
  } catch {
    return false;
  }
}

export function readAdminSessionToken(req: Request): string | undefined {
  const header = req.headers?.cookie;
  if (!header) return undefined;
  try {
    return parseCookie(header)[ADMIN_SESSION_COOKIE];
  } catch {
    return undefined;
  }
}

export async function isAdminRequest(req: Request): Promise<boolean> {
  if (!isAdminPasswordConfigured()) return false;
  return verifyAdminSession(readAdminSessionToken(req));
}

function requestIsSecure(req: Request): boolean {
  if (req.secure) return true;
  const forwarded = req.headers["x-forwarded-proto"];
  if (
    typeof forwarded === "string" &&
    forwarded.split(",")[0]?.trim() === "https"
  )
    return true;
  // 本機預覽（http://localhost）都允許登入，方便驗證；正式環境一定係 https。
  return process.env.ADMIN_COOKIE_INSECURE === "1";
}

export function setAdminSessionCookie(
  req: Request,
  res: Response,
  token: string
): void {
  res.cookie(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: requestIsSecure(req),
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS * 1000,
  });
}

export function clearAdminSessionCookie(req: Request, res: Response): void {
  res.clearCookie(ADMIN_SESSION_COOKIE, {
    httpOnly: true,
    sameSite: "lax",
    secure: requestIsSecure(req),
    path: "/",
  });
}

// ---------------------------------------------------------------------------
// 登入嘗試限流（每個 IP）
// ---------------------------------------------------------------------------

const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 8;
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

export function isLoginRateLimited(ip: string): boolean {
  const entry = loginAttempts.get(ip);
  if (!entry) return false;
  if (Date.now() >= entry.resetAt) {
    loginAttempts.delete(ip);
    return false;
  }
  return entry.count >= LOGIN_MAX_ATTEMPTS;
}

export function recordLoginFailure(ip: string): void {
  const entry = loginAttempts.get(ip);
  if (!entry || Date.now() >= entry.resetAt) {
    loginAttempts.set(ip, {
      count: 1,
      resetAt: Date.now() + LOGIN_WINDOW_MS,
    });
    return;
  }
  entry.count += 1;
}

export function clearLoginFailures(ip: string): void {
  loginAttempts.delete(ip);
}
