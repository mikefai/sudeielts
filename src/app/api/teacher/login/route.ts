import {
  TEACHER_COOKIE_NAME,
  TEACHER_SESSION_MAX_AGE_SECONDS,
} from "@/lib/auth";
import { handlePasscodeLogin } from "@/lib/login-route";

export async function POST(request: Request) {
  return handlePasscodeLogin(request, {
    expectedPasscode: process.env.TEACHER_PASSCODE,
    cookieName: TEACHER_COOKIE_NAME,
    role: "teacher",
    maxAgeSeconds: TEACHER_SESSION_MAX_AGE_SECONDS,
  });
}
