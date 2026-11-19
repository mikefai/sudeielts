import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import {
  TEACHER_COOKIE_NAME,
  TEACHER_SESSION_MAX_AGE_SECONDS,
  createTeacherSessionToken,
} from "@/lib/auth";

function passcodesMatch(provided: string, expected: string): boolean {
  const providedHash = createHash("sha256").update(provided).digest();
  const expectedHash = createHash("sha256").update(expected).digest();
  return timingSafeEqual(providedHash, expectedHash);
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const passcode =
    typeof body === "object" && body !== null && "passcode" in body
      ? (body as { passcode?: unknown }).passcode
      : undefined;

  const expectedPasscode = process.env.TEACHER_PASSCODE;

  if (
    !expectedPasscode ||
    typeof passcode !== "string" ||
    !passcodesMatch(passcode, expectedPasscode)
  ) {
    return NextResponse.json({ error: "Invalid passcode" }, { status: 401 });
  }

  const token = createTeacherSessionToken();
  const response = NextResponse.json({ ok: true });
  response.cookies.set(TEACHER_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: TEACHER_SESSION_MAX_AGE_SECONDS,
  });
  return response;
}
