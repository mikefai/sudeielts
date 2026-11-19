import { STUDENT_COOKIE_NAME } from "@/lib/auth";
import { handlePasscodeLogout } from "@/lib/login-route";

export async function POST() {
  return handlePasscodeLogout(STUDENT_COOKIE_NAME);
}
