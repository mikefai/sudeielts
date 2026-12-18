import { NextResponse } from "next/server";
import {
  type SessionRole,
  createRoleSessionToken,
  passcodesMatch,
} from "@/lib/auth";

export async function handlePasscodeLogin(
  request: Request,
  options: {
    expectedPasscode: string | undefined;
    cookieName: string;
    role: SessionRole;
    maxAgeSeconds: number;
  }
) {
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

  if (
    !options.expectedPasscode ||
    typeof passcode !== "string" ||
    !passcodesMatch(passcode, options.expectedPasscode)
  ) {
    return NextResponse.json({ error: "Invalid passcode" }, { status: 401 });
  }

  const token = createRoleSessionToken(options.role);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(options.cookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: options.maxAgeSeconds,
  });
  return response;
}

export function handlePasscodeLogout(cookieName: string) {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(cookieName, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 0,
  });
  return response;
}
