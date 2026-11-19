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

function createMockSupabase(options: {
  lessons?: unknown[];
  lesson?: unknown;
  submissions?: unknown[];
  submission?: unknown;
}) {
  return {
    from: vi.fn((table: string) => {
      if (table === "daily_lessons") {
        return {
          select: vi.fn(() => ({
            order: vi.fn().mockResolvedValue({
              data: options.lessons ?? [],
              error: null,
            }),
            eq: vi.fn(() => ({
              maybeSingle: vi.fn().mockResolvedValue({
                data: options.lesson ?? null,
                error: null,
              }),
            })),
          })),
        };
      }
      return {
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            order: vi.fn().mockResolvedValue({
              data: options.submissions ?? [],
              error: null,
            }),
            eq: vi.fn(() => ({
              maybeSingle: vi.fn().mockResolvedValue({
                data: options.submission ?? null,
                error: null,
              }),
            })),
          })),
        })),
      };
    }),
  };
}

describe("GET /api/lessons", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when unauthenticated", async () => {
    mockGetAuthenticatedSession.mockResolvedValueOnce(null);
    const { GET } = await import("@/app/api/lessons/route");

    const response = await GET();
    expect(response.status).toBe(401);
  });

  it("returns ordered lessons, student submissions, and progress stats", async () => {
    const { GET } = await import("@/app/api/lessons/route");

    const mockSupabase = createMockSupabase({
      lessons: [
        {
          day_number: 1,
          week_number: 1,
          skill: "READING",
          title: "Day 1",
          topic: "Topic",
          target_minutes: 12,
          content_json: "{}",
        },
      ],
      submissions: [
        {
          id: 10,
          student_id: "user-1",
          day_number: 1,
          skill: "READING",
          answers_json: "{}",
          self_checklist_json: "[]",
          duration_seconds: 300,
          auto_score: 4,
          auto_max_score: 5,
          teacher_band: null,
          teacher_feedback: null,
          status: "COMPLETED",
          submitted_at: "2026-11-19T12:00:00.000Z",
          reviewed_at: null,
        },
      ],
    });

    mockGetAuthenticatedSession.mockResolvedValueOnce({
      supabase: mockSupabase,
      user: { id: "user-1", email: "student@example.com" },
      profile: { id: "user-1", email: "student@example.com", fullName: "Sude", role: "STUDENT" },
    });

    const response = await GET();
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.lessons).toHaveLength(1);
    expect(body.submissions).toHaveLength(1);
    expect(body.stats).toEqual({
      completedCount: 1,
      totalDays: 28,
      totalMinutes: 5,
      currentStreak: 1,
      averageReadingPercent: 80,
      averageTeacherBand: null,
    });
  });
});

describe("GET /api/lessons/[dayNumber]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 400 for invalid dayNumber", async () => {
    const { GET } = await import("@/app/api/lessons/[dayNumber]/route");
    mockGetAuthenticatedSession.mockResolvedValueOnce({
      supabase: createMockSupabase({}),
      user: { id: "user-1", email: "student@example.com" },
      profile: { id: "user-1", email: "student@example.com", fullName: "Sude", role: "STUDENT" },
    });

    const response = await GET(new Request("http://localhost/api/lessons/29"), {
      params: Promise.resolve({ dayNumber: "29" }),
    });
    expect(response.status).toBe(400);
  });

  it("returns 404 when lesson does not exist", async () => {
    const { GET } = await import("@/app/api/lessons/[dayNumber]/route");
    mockGetAuthenticatedSession.mockResolvedValueOnce({
      supabase: createMockSupabase({ lesson: null }),
      user: { id: "user-1", email: "student@example.com" },
      profile: { id: "user-1", email: "student@example.com", fullName: "Sude", role: "STUDENT" },
    });

    const response = await GET(new Request("http://localhost/api/lessons/1"), {
      params: Promise.resolve({ dayNumber: "1" }),
    });
    expect(response.status).toBe(404);
  });

  it("returns lesson and submission when found", async () => {
    const { GET } = await import("@/app/api/lessons/[dayNumber]/route");
    mockGetAuthenticatedSession.mockResolvedValueOnce({
      supabase: createMockSupabase({
        lesson: {
          day_number: 1,
          week_number: 1,
          skill: "READING",
          title: "Day 1",
          topic: "Topic",
          target_minutes: 12,
          content_json: "{}",
        },
        submission: null,
      }),
      user: { id: "user-1", email: "student@example.com" },
      profile: { id: "user-1", email: "student@example.com", fullName: "Sude", role: "STUDENT" },
    });

    const response = await GET(new Request("http://localhost/api/lessons/1"), {
      params: Promise.resolve({ dayNumber: "1" }),
    });
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.lesson.dayNumber).toBe(1);
    expect(body.submission).toBeNull();
  });
});
