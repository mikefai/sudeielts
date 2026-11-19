import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const TEACHER_COOKIE_NAME = "ielts_teacher_session";
export const STUDENT_COOKIE_NAME = "ielts_student_session";
export const TEACHER_SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;
export const STUDENT_SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

export type SessionRole = "teacher" | "student";

const DEV_FALLBACK_SECRET = "dev-local-secret-change-in-production";

function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET?.trim();
  if (secret) {
    return secret;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "AUTH_SECRET environment variable must be set in production"
    );
  }
  return DEV_FALLBACK_SECRET;
}

function signPayload(payload: string): string {
  return createHmac("sha256", getAuthSecret()).update(payload).digest("hex");
}

export function passcodesMatch(provided: string, expected: string): boolean {
  const providedHash = createHash("sha256").update(provided).digest();
  const expectedHash = createHash("sha256").update(expected).digest();
  return timingSafeEqual(providedHash, expectedHash);
}

export function createRoleSessionToken(role: SessionRole): string {
  const nonce = randomBytes(16).toString("hex");
  const issuedAt = Date.now().toString(36);
  const payload = `${role}:${issuedAt}:${nonce}`;
  const signature = signPayload(payload);
  return `${payload}.${signature}`;
}

export function verifyRoleSessionToken(
  token: string | undefined,
  expectedRole: SessionRole
): boolean {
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

  if (!timingSafeEqual(providedBuf, expectedBuf)) {
    return false;
  }

  const payloadParts = payload.split(":");
  if (payloadParts.length !== 3) {
    return false;
  }

  const [prefix, issuedAtStr, nonce] = payloadParts;
  if (prefix !== expectedRole || !nonce || !/^[0-9a-z]+$/i.test(issuedAtStr)) {
    return false;
  }

  const issuedAt = Number.parseInt(issuedAtStr, 36);
  if (!Number.isSafeInteger(issuedAt) || issuedAt < 0) {
    return false;
  }

  const now = Date.now();
  const maxAgeMs = TEACHER_SESSION_MAX_AGE_SECONDS * 1000;
  if (issuedAt > now + 60_000 || now - issuedAt > maxAgeMs) {
    return false;
  }

  return true;
}

/**
 * Generates an HMAC-SHA256 signed session token for an authenticated teacher.
 */
export function createTeacherSessionToken(): string {
  return createRoleSessionToken("teacher");
}

/**
 * Verifies an HMAC-SHA256 teacher session token using constant-time comparison.
 */
export function verifyTeacherSessionToken(token: string | undefined): boolean {
  return verifyRoleSessionToken(token, "teacher");
}

/**
 * Generates an HMAC-SHA256 signed session token for an authenticated student.
 */
export function createStudentSessionToken(): string {
  return createRoleSessionToken("student");
}

/**
 * Verifies an HMAC-SHA256 student session token using constant-time comparison.
 */
export function verifyStudentSessionToken(token: string | undefined): boolean {
  return verifyRoleSessionToken(token, "student");
}

/**
 * Checks whether the incoming request carries a valid teacher session cookie.
 */
export async function isTeacherAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(TEACHER_COOKIE_NAME)?.value;
  return verifyTeacherSessionToken(token);
}

/**
 * Checks whether the incoming request carries a valid student session cookie.
 */
export async function isStudentAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(STUDENT_COOKIE_NAME)?.value;
  return verifyStudentSessionToken(token);
}

/**
 * Checks whether the incoming request carries a valid student or teacher session cookie.
 */
export async function isStudentOrTeacherAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const studentToken = cookieStore.get(STUDENT_COOKIE_NAME)?.value;
  if (verifyStudentSessionToken(studentToken)) {
    return true;
  }
  const teacherToken = cookieStore.get(TEACHER_COOKIE_NAME)?.value;
  return verifyTeacherSessionToken(teacherToken);
}
