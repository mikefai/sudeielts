import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const TEACHER_COOKIE_NAME = "ielts_teacher_session";
export const TEACHER_SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

const DEV_FALLBACK_SECRET = "dev-local-secret-change-in-production";

function getAuthSecret(): string {
  return process.env.AUTH_SECRET || DEV_FALLBACK_SECRET;
}

function signPayload(payload: string): string {
  return createHmac("sha256", getAuthSecret()).update(payload).digest("hex");
}

/**
 * Generates an HMAC-SHA256 signed session token for an authenticated teacher.
 */
export function createTeacherSessionToken(): string {
  const nonce = randomBytes(16).toString("hex");
  const issuedAt = Date.now().toString(36);
  const payload = `teacher:${issuedAt}:${nonce}`;
  const signature = signPayload(payload);
  return `${payload}.${signature}`;
}

/**
 * Verifies an HMAC-SHA256 teacher session token using constant-time comparison.
 */
export function verifyTeacherSessionToken(token: string | undefined): boolean {
  if (!token || typeof token !== "string") {
    return false;
  }

  const parts = token.split(".");
  if (parts.length !== 2) {
    return false;
  }

  const [payload, signature] = parts;
  if (!payload || !signature) {
    return false;
  }

  const expectedSignature = signPayload(payload);
  const providedBuf = Buffer.from(signature, "utf8");
  const expectedBuf = Buffer.from(expectedSignature, "utf8");

  if (providedBuf.length !== expectedBuf.length) {
    return false;
  }

  return timingSafeEqual(providedBuf, expectedBuf);
}

/**
 * Checks whether the incoming request carries a valid teacher session cookie.
 */
export async function isTeacherAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(TEACHER_COOKIE_NAME)?.value;
  return verifyTeacherSessionToken(token);
}
