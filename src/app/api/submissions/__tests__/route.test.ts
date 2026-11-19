import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ReadingContent } from "@/types/ielts";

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

const sampleReadingContent: ReadingContent = {
  passageTitle: "Urban Microclimates",
  passageParagraphs: [
    "Urban areas absorb solar radiation and remain warmer at night.",
    "Carbon dioxide emissions trap additional heat in dense corridors.",
  ],
  questions: [
    {
      id: "q1",
      type: "tfng",
      prompt: "Urban areas are warmer at night.",
      options: ["TRUE", "FALSE", "NOT GIVEN"],
      acceptedAnswers: ["TRUE"],
      explanation: "Paragraph 1 states urban areas remain warmer at night.",
    },
    {
      id: "q2",
      type: "fill",
      prompt: "The gas mentioned is ________.",
      acceptedAnswers: ["carbon dioxide", "CO2"],
      explanation: "Paragraph 2 mentions carbon dioxide.",
    },
  ],
};

function makePostRequest(body: unknown): Request {
  return new Request("http://localhost/api/submissions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/submissions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when unauthenticated", async () => {
    mockGetAuthenticatedSession.mockResolvedValueOnce(null);
    const { POST } = await import("@/app/api/submissions/route");

    const response = await POST(
      makePostRequest({ dayNumber: 1, answers: { q1: "TRUE" }, durationSeconds: 60 })
    );
    expect(response.status).toBe(401);
  });

  it("returns 400 when dayNumber is out of range or invalid", async () => {
    mockGetAuthenticatedSession.mockResolvedValue({
      supabase: { from: vi.fn() },
      user: { id: "user-1", email: "student@example.com" },
      profile: { id: "user-1", email: "student@example.com", fullName: "Sude", role: "STUDENT" },
    });
    const { POST } = await import("@/app/api/submissions/route");

    for (const dayNumber of [99, 0, "abc"]) {
      const response = await POST(
        makePostRequest({ dayNumber, answers: {}, durationSeconds: 60 })
      );
      expect(response.status).toBe(400);
    }
  });

  it("returns 400 when answers is not a plain object", async () => {
    mockGetAuthenticatedSession.mockResolvedValue({
      supabase: { from: vi.fn() },
      user: { id: "user-1", email: "student@example.com" },
      profile: { id: "user-1", email: "student@example.com", fullName: "Sude", role: "STUDENT" },
    });
    const { POST } = await import("@/app/api/submissions/route");

    for (const badAnswers of ["invalid", [1, 2], null]) {
      const response = await POST(
        makePostRequest({ dayNumber: 1, answers: badAnswers, durationSeconds: 60 })
      );
      expect(response.status).toBe(400);
    }
  });

  it("auto-grades READING and upserts submission for authenticated user", async () => {
    const mockUpsert = vi.fn(() => ({
      select: vi.fn(() => ({
        single: vi.fn().mockResolvedValue({
          data: {
            id: 1,
            student_id: "user-1",
            day_number: 1,
            skill: "READING",
            answers_json: JSON.stringify({ q1: "true", q2: "  Carbon Dioxide " }),
            self_checklist_json: "[]",
            duration_seconds: 420,
            auto_score: 2,
            auto_max_score: 2,
            teacher_band: null,
            teacher_feedback: null,
            status: "COMPLETED",
            submitted_at: "2026-11-19T12:00:00.000Z",
            reviewed_at: null,
          },
          error: null,
        }),
      })),
    }));

    mockGetAuthenticatedSession.mockResolvedValueOnce({
      supabase: {
        from: vi.fn((table: string) => {
          if (table === "daily_lessons") {
            return {
              select: vi.fn(() => ({
                eq: vi.fn(() => ({
                  maybeSingle: vi.fn().mockResolvedValue({
                    data: {
                      day_number: 1,
                      week_number: 1,
                      skill: "READING",
                      title: "Day 1",
                      topic: "Env",
                      target_minutes: 12,
                      content_json: JSON.stringify(sampleReadingContent),
                    },
                    error: null,
                  }),
                })),
              })),
            };
          }
          return { upsert: mockUpsert };
        }),
      },
      user: { id: "user-1", email: "student@example.com" },
      profile: { id: "user-1", email: "student@example.com", fullName: "Sude", role: "STUDENT" },
    });

    const { POST } = await import("@/app/api/submissions/route");
    const response = await POST(
      makePostRequest({
        dayNumber: 1,
        answers: { q1: "true", q2: "  Carbon Dioxide " },
        durationSeconds: 420,
      })
    );

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.gradingResult.score).toBe(2);
    expect(body.gradingResult.maxScore).toBe(2);
    expect(body.submission.autoScore).toBe(2);
    expect(mockUpsert).toHaveBeenCalledWith(
      expect.objectContaining({
        student_id: "user-1",
        day_number: 1,
        auto_score: 2,
        auto_max_score: 2,
        status: "COMPLETED",
      }),
      { onConflict: "student_id,day_number" }
    );
  });
});
