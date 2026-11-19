import { beforeEach, describe, expect, it, vi } from "vitest";

const mockGetAuthenticatedSession = vi.fn();

vi.mock("@/lib/supabase/queries", async () => {
  const actual = await vi.importActual<typeof import("@/lib/supabase/queries")>(
    "@/lib/supabase/queries"
  );
  return {
    ...actual,
    getAuthenticatedSession: mockGetAuthenticatedSession,
  };
});

describe("Teacher API routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when unauthenticated or logged in as STUDENT", async () => {
    const { GET: getSubmissions } = await import(
      "@/app/api/teacher/submissions/route"
    );
    const { PATCH: patchSubmission } = await import(
      "@/app/api/teacher/submissions/[id]/route"
    );
    const { GET: exportCsv } = await import("@/app/api/teacher/export/route");

    mockGetAuthenticatedSession.mockResolvedValue(null);
    expect((await getSubmissions()).status).toBe(401);
    expect(
      (
        await patchSubmission(
          new Request("http://localhost/api/teacher/submissions/1", {
            method: "PATCH",
            body: JSON.stringify({ teacherBand: 7.0 }),
          }),
          { params: Promise.resolve({ id: "1" }) }
        )
      ).status
    ).toBe(401);
    expect((await exportCsv()).status).toBe(401);

    mockGetAuthenticatedSession.mockResolvedValue({
      supabase: { from: vi.fn() },
      user: { id: "s1", email: "student@example.com" },
      profile: { id: "s1", email: "student@example.com", fullName: "Sude", role: "STUDENT" },
    });
    expect((await getSubmissions()).status).toBe(401);
  });

  it("rejects invalid band score with 400 and saves valid review with 200", async () => {
    const { PATCH: patchSubmission } = await import(
      "@/app/api/teacher/submissions/[id]/route"
    );

    mockGetAuthenticatedSession.mockResolvedValue({
      supabase: {
        from: vi.fn(() => ({
          update: vi.fn(() => ({
            eq: vi.fn(() => ({
              select: vi.fn(() => ({
                maybeSingle: vi.fn().mockResolvedValue({
                  data: {
                    id: 1,
                    student_id: "s1",
                    day_number: 2,
                    skill: "WRITING",
                    answers_json: '{"text":"Essay"}',
                    self_checklist_json: "[]",
                    duration_seconds: 600,
                    auto_score: null,
                    auto_max_score: null,
                    teacher_band: 7.0,
                    teacher_feedback: "Clear structure.",
                    status: "REVIEWED",
                    submitted_at: "2026-11-19T12:00:00.000Z",
                    reviewed_at: "2026-11-19T13:00:00.000Z",
                  },
                  error: null,
                }),
              })),
            })),
          })),
        })),
      },
      user: { id: "t1", email: "mikeperac@gmail.com" },
      profile: { id: "t1", email: "mikeperac@gmail.com", fullName: "Mike", role: "TEACHER" },
    });

    const badRes = await patchSubmission(
      new Request("http://localhost/api/teacher/submissions/1", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teacherBand: 6.3, teacherFeedback: "Good" }),
      }),
      { params: Promise.resolve({ id: "1" }) }
    );
    expect(badRes.status).toBe(400);

    const okRes = await patchSubmission(
      new Request("http://localhost/api/teacher/submissions/1", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teacherBand: 7.0,
          teacherFeedback: "  Clear structure.  ",
        }),
      }),
      { params: Promise.resolve({ id: "1" }) }
    );
    expect(okRes.status).toBe(200);
    const body = await okRes.json();
    expect(body.submission.status).toBe("REVIEWED");
    expect(body.submission.teacherBand).toBe(7.0);
    expect(body.submission.teacherFeedback).toBe("Clear structure.");
  });

  it("exports CSV with formula-safe escaping", async () => {
    const { GET: exportCsv } = await import("@/app/api/teacher/export/route");
    mockGetAuthenticatedSession.mockResolvedValueOnce({
      supabase: {
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            order: vi.fn().mockResolvedValue({
              data: [
                {
                  id: 1,
                  student_id: "s1",
                  day_number: 1,
                  skill: "READING",
                  answers_json: "{}",
                  self_checklist_json: "[]",
                  duration_seconds: 600,
                  auto_score: 4,
                  auto_max_score: 4,
                  teacher_band: 7.5,
                  teacher_feedback: '=cmd|"/C calc"!A0',
                  status: "REVIEWED",
                  submitted_at: "2026-11-19T12:00:00.000Z",
                  reviewed_at: "2026-11-19T13:00:00.000Z",
                },
              ],
              error: null,
            }),
          })),
        })),
      },
      user: { id: "t1", email: "mikeperac@gmail.com" },
      profile: { id: "t1", email: "mikeperac@gmail.com", fullName: "Mike", role: "TEACHER" },
    });

    const res = await exportCsv();
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/csv");
    const csv = await res.text();
    expect(csv).toContain("dayNumber,skill,status,durationMinutes");
    expect(csv).toContain("\"'=cmd|\"\"/C calc\"\"!A0\"");
  });
});
