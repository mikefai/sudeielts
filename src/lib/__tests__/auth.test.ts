import { createHmac } from "node:crypto";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  TEACHER_COOKIE_NAME,
  TEACHER_SESSION_MAX_AGE_SECONDS,
  createTeacherSessionToken,
  verifyTeacherSessionToken,
  isTeacherAuthenticated,
} from "@/lib/auth";
import { POST as loginPost } from "@/app/api/teacher/login/route";
import { POST as logoutPost } from "@/app/api/teacher/logout/route";

const mockCookieGet = vi.fn();

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({
    get: mockCookieGet,
  })),
}));

describe("teacher session tokens", () => {
  beforeEach(() => {
    vi.unstubAllEnvs();
    mockCookieGet.mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  it("uses the expected cookie name", () => {
    expect(TEACHER_COOKIE_NAME).toBe("ielts_teacher_session");
  });

  it("creates a signed token that verifyTeacherSessionToken accepts", () => {
    const token = createTeacherSessionToken();
    expect(typeof token).toBe("string");
    expect(token.length).toBeGreaterThan(0);
    expect(verifyTeacherSessionToken(token)).toBe(true);
  });

  it("rejects empty, undefined, and malformed tokens", () => {
    expect(verifyTeacherSessionToken(undefined)).toBe(false);
    expect(verifyTeacherSessionToken("")).toBe(false);
    expect(verifyTeacherSessionToken("not-a-valid-token")).toBe(false);
    expect(verifyTeacherSessionToken("onlypayload.")).toBe(false);
    expect(verifyTeacherSessionToken(".onlysig")).toBe(false);
    expect(verifyTeacherSessionToken("a.b.c")).toBe(false);
  });

  it("rejects tampered tokens and tokens with mismatched signature length", () => {
    const token = createTeacherSessionToken();
    const [payload, signature] = token.split(".");
    expect(payload).toBeTruthy();
    expect(signature).toBeTruthy();

    const tamperedPayload = `${payload}x.${signature}`;
    expect(verifyTeacherSessionToken(tamperedPayload)).toBe(false);

    const flippedChar = signature[0] === "a" ? "b" : "a";
    const tamperedSignature = `${payload}.${flippedChar}${signature.slice(1)}`;
    expect(verifyTeacherSessionToken(tamperedSignature)).toBe(false);

    const shortSignature = `${payload}.${signature.slice(0, 8)}`;
    expect(verifyTeacherSessionToken(shortSignature)).toBe(false);
  });

  it("rejects tokens signed with a different AUTH_SECRET", () => {
    vi.stubEnv("AUTH_SECRET", "secret-one");
    const token = createTeacherSessionToken();
    expect(verifyTeacherSessionToken(token)).toBe(true);

    vi.stubEnv("AUTH_SECRET", "secret-two");
    expect(verifyTeacherSessionToken(token)).toBe(false);
  });

  it("rejects expired tokens and far-future tokens", () => {
    vi.useFakeTimers();
    const baseTime = new Date("2026-11-19T12:00:00.000Z");
    vi.setSystemTime(baseTime);

    const token = createTeacherSessionToken();
    expect(verifyTeacherSessionToken(token)).toBe(true);

    // Just within TTL should still be valid
    vi.setSystemTime(
      new Date(baseTime.getTime() + TEACHER_SESSION_MAX_AGE_SECONDS * 1000)
    );
    expect(verifyTeacherSessionToken(token)).toBe(true);

    // 1ms past TTL should be rejected
    vi.setSystemTime(
      new Date(baseTime.getTime() + TEACHER_SESSION_MAX_AGE_SECONDS * 1000 + 1)
    );
    expect(verifyTeacherSessionToken(token)).toBe(false);

    // Token issued more than 60s in the future should be rejected
    vi.stubEnv("AUTH_SECRET", "test-secret");
    const futureIssuedAt = (baseTime.getTime() + 120_000).toString(36);
    const futurePayload = `teacher:${futureIssuedAt}:abcdef123456`;
    const futureSig = createHmac("sha256", "test-secret")
      .update(futurePayload)
      .digest("hex");
    vi.setSystemTime(baseTime);
    expect(verifyTeacherSessionToken(`${futurePayload}.${futureSig}`)).toBe(
      false
    );
  });

  it("rejects validly signed tokens with malformed payload prefix or structure", () => {
    vi.stubEnv("AUTH_SECRET", "test-secret");
    const validIssuedAt = Date.now().toString(36);
    const malformedPayloads = [
      `admin:${validIssuedAt}:nonce123`,
      `teacher:${validIssuedAt}`,
      `teacher:${validIssuedAt}:`,
      `teacher:not_base36!:${"nonce123"}`,
    ];

    for (const payload of malformedPayloads) {
      const sig = createHmac("sha256", "test-secret")
        .update(payload)
        .digest("hex");
      expect(verifyTeacherSessionToken(`${payload}.${sig}`)).toBe(false);
    }
  });

  it("throws an explicit error when AUTH_SECRET is missing in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("AUTH_SECRET", "   ");

    expect(() => createTeacherSessionToken()).toThrow(
      /AUTH_SECRET environment variable must be set in production/i
    );
    expect(() => verifyTeacherSessionToken("teacher:abc:def.1234")).toThrow(
      /AUTH_SECRET environment variable must be set in production/i
    );
  });
});

describe("isTeacherAuthenticated", () => {
  beforeEach(() => {
    vi.unstubAllEnvs();
    mockCookieGet.mockReset();
  });

  it("returns true when the session cookie contains a valid token", async () => {
    const token = createTeacherSessionToken();
    mockCookieGet.mockReturnValue({ name: TEACHER_COOKIE_NAME, value: token });

    await expect(isTeacherAuthenticated()).resolves.toBe(true);
    expect(mockCookieGet).toHaveBeenCalledWith(TEACHER_COOKIE_NAME);
  });

  it("returns false when the session cookie is missing or invalid", async () => {
    mockCookieGet.mockReturnValue(undefined);
    await expect(isTeacherAuthenticated()).resolves.toBe(false);

    mockCookieGet.mockReturnValue({
      name: TEACHER_COOKIE_NAME,
      value: "tampered.token",
    });
    await expect(isTeacherAuthenticated()).resolves.toBe(false);
  });
});

describe("teacher login & logout route handlers", () => {
  beforeEach(() => {
    vi.unstubAllEnvs();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  it("returns 401 when TEACHER_PASSCODE is unset", async () => {
    vi.stubEnv("TEACHER_PASSCODE", "");
    const req = new Request("http://localhost/api/teacher/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ passcode: "teacher123" }),
    });

    const res = await loginPost(req);
    expect(res.status).toBe(401);
  });

  it("returns 401 when passcode does not match", async () => {
    vi.stubEnv("TEACHER_PASSCODE", "correct-passcode");
    const req = new Request("http://localhost/api/teacher/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ passcode: "wrong-passcode" }),
    });

    const res = await loginPost(req);
    expect(res.status).toBe(401);
  });

  it("returns 400 on invalid JSON body and 401 on missing passcode", async () => {
    vi.stubEnv("TEACHER_PASSCODE", "correct-passcode");

    const badJsonReq = new Request("http://localhost/api/teacher/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{not-json",
    });
    const badJsonRes = await loginPost(badJsonReq);
    expect(badJsonRes.status).toBe(400);

    const missingPasscodeReq = new Request("http://localhost/api/teacher/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    const missingPasscodeRes = await loginPost(missingPasscodeReq);
    expect(missingPasscodeRes.status).toBe(401);
  });

  it("returns 200 and sets httpOnly session cookie when passcode matches", async () => {
    vi.stubEnv("TEACHER_PASSCODE", "correct-passcode");
    const req = new Request("http://localhost/api/teacher/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ passcode: "correct-passcode" }),
    });

    const res = await loginPost(req);
    expect(res.status).toBe(200);

    const setCookieHeader = res.headers.get("set-cookie") ?? "";
    expect(setCookieHeader).toContain(`${TEACHER_COOKIE_NAME}=`);
    expect(setCookieHeader.toLowerCase()).toContain("httponly");
    expect(setCookieHeader.toLowerCase()).toContain("samesite=lax");
    expect(setCookieHeader).toContain("Path=/");
    expect(setCookieHeader).toContain(`Max-Age=${60 * 60 * 24 * 7}`);

    const match = setCookieHeader.match(
      new RegExp(`${TEACHER_COOKIE_NAME}=([^;]+)`)
    );
    expect(match?.[1]).toBeTruthy();
    expect(verifyTeacherSessionToken(decodeURIComponent(match![1]))).toBe(true);
  });

  it("marks session cookies Secure in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("AUTH_SECRET", "test-secret");
    vi.stubEnv("TEACHER_PASSCODE", "correct-passcode");

    const res = await loginPost(
      new Request("http://localhost/api/teacher/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode: "correct-passcode" }),
      })
    );

    expect(res.status).toBe(200);
    expect(res.headers.get("set-cookie")?.toLowerCase()).toContain("secure");
  });

  it("clears the session cookie on logout", async () => {
    const res = await logoutPost();
    expect(res.status).toBe(200);

    const setCookieHeader = res.headers.get("set-cookie") ?? "";
    expect(setCookieHeader).toContain(`${TEACHER_COOKIE_NAME}=`);
    expect(setCookieHeader).toContain("Max-Age=0");
  });
});

describe("student session auth & role isolation", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("isolates student and teacher tokens", async () => {
    const {
      createStudentSessionToken,
      verifyStudentSessionToken,
    } = await import("@/lib/auth");

    const studentToken = createStudentSessionToken();
    const teacherToken = createTeacherSessionToken();

    expect(verifyStudentSessionToken(studentToken)).toBe(true);
    expect(verifyTeacherSessionToken(studentToken)).toBe(false);
    expect(verifyStudentSessionToken(teacherToken)).toBe(false);
  });

  it("logs in student with STUDENT_PASSCODE and clears cookie on logout", async () => {
    const { POST: studentLoginPost } = await import(
      "@/app/api/student/login/route"
    );
    const { POST: studentLogoutPost } = await import(
      "@/app/api/student/logout/route"
    );
    const { STUDENT_COOKIE_NAME, verifyStudentSessionToken } = await import(
      "@/lib/auth"
    );

    vi.stubEnv("STUDENT_PASSCODE", "student-secret");

    const badRes = await studentLoginPost(
      new Request("http://localhost/api/student/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode: "wrong" }),
      })
    );
    expect(badRes.status).toBe(401);

    const okRes = await studentLoginPost(
      new Request("http://localhost/api/student/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode: "student-secret" }),
      })
    );
    expect(okRes.status).toBe(200);
    const setCookieHeader = okRes.headers.get("set-cookie") ?? "";
    expect(setCookieHeader).toContain(`${STUDENT_COOKIE_NAME}=`);
    const match = setCookieHeader.match(
      new RegExp(`${STUDENT_COOKIE_NAME}=([^;]+)`)
    );
    expect(verifyStudentSessionToken(decodeURIComponent(match![1]))).toBe(true);

    const logoutRes = await studentLogoutPost();
    expect(logoutRes.status).toBe(200);
    expect(logoutRes.headers.get("set-cookie") ?? "").toContain("Max-Age=0");
  });
});
