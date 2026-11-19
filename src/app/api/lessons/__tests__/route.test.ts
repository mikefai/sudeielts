import { beforeEach, describe, expect, it, vi } from "vitest";

const mockFindManyLessons = vi.fn();
const mockFindUniqueLesson = vi.fn();
const mockFindManySubmissions = vi.fn();
const mockFindUniqueSubmission = vi.fn();
const mockIsStudentOrTeacherAuthenticated = vi.fn();

vi.mock("@/lib/auth", () => ({
  isStudentOrTeacherAuthenticated: mockIsStudentOrTeacherAuthenticated,
}));

vi.mock("@/lib/db", () => ({
  prisma: {
    dailyLesson: {
      findMany: mockFindManyLessons,
      findUnique: mockFindUniqueLesson,
    },
    submission: {
      findMany: mockFindManySubmissions,
      findUnique: mockFindUniqueSubmission,
    },
  },
}));

describe("GET /api/lessons", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockIsStudentOrTeacherAuthenticated.mockResolvedValue(true);
  });

  it("returns 401 when unauthenticated", async () => {
    mockIsStudentOrTeacherAuthenticated.mockResolvedValueOnce(false);
    const { GET } = await import("@/app/api/lessons/route");

    const response = await GET();
    expect(response.status).toBe(401);
    expect(mockFindManyLessons).not.toHaveBeenCalled();
  });

  it("returns ordered lessons, default-student submissions, and progress stats", async () => {
    const { GET } = await import("@/app/api/lessons/route");

    const lessons = [
      { id: 1, dayNumber: 1, weekNumber: 1, skill: "READING", title: "Day 1" },
      { id: 2, dayNumber: 2, weekNumber: 1, skill: "WRITING", title: "Day 2" },
    ];
    const submissions = [
      {
        id: 10,
        studentId: "default-student",
        dayNumber: 1,
        skill: "READING",
        durationSeconds: 300,
        autoScore: 4,
        autoMaxScore: 5,
        teacherBand: null,
        status: "COMPLETED",
      },
    ];

    mockFindManyLessons.mockResolvedValueOnce(lessons);
    mockFindManySubmissions.mockResolvedValueOnce(submissions);

    const response = await GET(new Request("http://localhost/api/lessons"));
    expect(response.status).toBe(200);

    const data = await response.json();
    expect(mockFindManyLessons).toHaveBeenCalledWith({
      orderBy: { dayNumber: "asc" },
    });
    expect(mockFindManySubmissions).toHaveBeenCalledWith({
      where: { studentId: "default-student" },
      orderBy: { dayNumber: "asc" },
    });
    expect(data.lessons).toEqual(lessons);
    expect(data.submissions).toEqual(submissions);
    expect(data.stats).toEqual({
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

  it("returns 400 Bad Request when dayNumber param is invalid", async () => {
    const { GET } = await import("@/app/api/lessons/[dayNumber]/route");

    for (const dayNumber of ["0", "29", "abc", "1.5", "-2"]) {
      const response = await GET(
        new Request(`http://localhost/api/lessons/${dayNumber}`),
        { params: Promise.resolve({ dayNumber }) }
      );
      expect(response.status).toBe(400);
    }

    expect(mockFindUniqueLesson).not.toHaveBeenCalled();
    expect(mockFindUniqueSubmission).not.toHaveBeenCalled();
  });

  it("returns 404 Not Found when lesson does not exist", async () => {
    const { GET } = await import("@/app/api/lessons/[dayNumber]/route");

    mockFindUniqueLesson.mockResolvedValueOnce(null);
    mockFindUniqueSubmission.mockResolvedValueOnce(null);

    const response = await GET(
      new Request("http://localhost/api/lessons/12"),
      { params: Promise.resolve({ dayNumber: "12" }) }
    );

    expect(response.status).toBe(404);
  });

  it("returns lesson and default-student submission for a valid dayNumber", async () => {
    const { GET } = await import("@/app/api/lessons/[dayNumber]/route");

    const lesson = { id: 1, dayNumber: 1, weekNumber: 1, skill: "READING" };
    const submission = { id: 10, studentId: "default-student", dayNumber: 1 };
    mockFindUniqueLesson.mockResolvedValueOnce(lesson);
    mockFindUniqueSubmission.mockResolvedValueOnce(submission);

    const response = await GET(
      new Request("http://localhost/api/lessons/1"),
      { params: Promise.resolve({ dayNumber: "1" }) }
    );

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(mockFindUniqueLesson).toHaveBeenCalledWith({ where: { dayNumber: 1 } });
    expect(mockFindUniqueSubmission).toHaveBeenCalledWith({
      where: {
        studentId_dayNumber: {
          studentId: "default-student",
          dayNumber: 1,
        },
      },
    });
    expect(data).toEqual({ lesson, submission });
  });
});
