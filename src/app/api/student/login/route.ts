import {
  STUDENT_COOKIE_NAME,
  STUDENT_SESSION_MAX_AGE_SECONDS,
} from "@/lib/auth";
import { handlePasscodeLogin } from "@/lib/login-route";

export async function POST(request: Request) {
  return handlePasscodeLogin(request, {
    expectedPasscode: process.env.STUDENT_PASSCODE,
    cookieName: STUDENT_COOKIE_NAME,
    role: "student",
    maxAgeSeconds: STUDENT_SESSION_MAX_AGE_SECONDS,
  });
}
