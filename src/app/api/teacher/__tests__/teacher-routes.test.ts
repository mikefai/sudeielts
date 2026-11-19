import { beforeEach, describe, expect, it, vi } from "vitest";

const mockIsTeacherAuthenticated = vi.fn();
const mockFindManyLessons = vi.fn();
const mockFindManySubmissions = vi.fn();
const mockUpdateSubmission = vi.fn();

vi.mock("@/lib/auth", () => ({
  isTeacherAuthenticated: mockIsTeacherAuthenticated,
}));

vi.mock("@/lib/db", () => ({
  prisma: {
    dailyLesson: {
      findMany: mockFindManyLessons,
    },
    submission: {
      findMany: mockFindManySubmissions,
      update: mockUpdateSubmission,
    },
  },
}));

function makePatchRequest(id: string, body: unknown): Request {
  return new Request(`http://localhost/api/teacher/submissions/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("Teacher API routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("authentication enforcement", () => {
    it("returns 401 for unauthenticated requests to all teacher endpoints", async () => {
      mockIsTeacherAuthenticated.mockResolvedValue(false);

      const { GET: getSubmissions } = await import(
        "@/app/api/teacher/submissions/route"
      );
      const { PATCH: patchSubmission } = await import(
        "@/app/api/teacher/submissions/[id]/route"
      );
      const { GET: getExport } = await import(
        "@/app/api/teacher/export/route"
      );

      const resSubmissions = await getSubmissions(
        new Request("http://localhost/api/teacher/submissions")
      );
      expect(resSubmissions.status).toBe(401);

      const resPatch = await patchSubmission(
        makePatchRequest("1", { teacherBand: 7.0, teacherFeedback: "Good" }),
        { params: Promise.resolve({ id: "1" }) }
      );
      expect(resPatch.status).toBe(401);

      const resExport = await getExport(
        new Request("http://localhost/api/teacher/export")
      );
      expect(resExport.status).toBe(401);

      expect(mockFindManyLessons).not.toHaveBeenCalled();
      expect(mockFindManySubmissions).not.toHaveBeenCalled();
      expect(mockUpdateSubmission).not.toHaveBeenCalled();
    });
  });

  describe("GET /api/teacher/submissions", () => {
    it("returns submissions, lessons with contentJson, and computed stats", async () => {
      mockIsTeacherAuthenticated.mockResolvedValue(true);

      const lessons = [
        {
          id: 1,
          dayNumber: 1,
          weekNumber: 1,
          skill: "READING",
          title: "Day 1 Reading",
          topic: "Urban Heat",
          targetMinutes: 25,
          contentJson: JSON.stringify({
            passageTitle: "Urban Heat",
            passageParagraphs: ["Paragraph 1"],
            questions: [{ id: "q1", type: "tfng", prompt: "Q1" }],
          }),
        },
        {
          id: 2,
          dayNumber: 2,
          weekNumber: 1,
          skill: "WRITING",
          title: "Day 2 Writing",
          topic: "Energy Chart",
          targetMinutes: 30,
          contentJson: JSON.stringify({
            taskType: "TASK_1",
            prompt: "Summarize the chart.",
            minWords: 150,
            tips: ["Include overview"],
          }),
        },
      ];

      const submissions = [
        {
          id: 10,
          studentId: "default-student",
          dayNumber: 1,
          skill: "READING",
          answersJson: JSON.stringify({ q1: "TRUE" }),
          selfChecklistJson: "[]",
          durationSeconds: 300,
          autoScore: 4,
          autoMaxScore: 5,
          teacherBand: null,
          teacherFeedback: null,
          status: "COMPLETED",
          submittedAt: new Date("2026-11-19T10:00:00.000Z"),
          reviewedAt: null,
        },
        {
          id: 11,
          studentId: "default-student",
          dayNumber: 2,
          skill: "WRITING",
          answersJson: JSON.stringify({ essay: "The chart shows..." }),
          selfChecklistJson: JSON.stringify(["overview"]),
          durationSeconds: 900,
          autoScore: null,
          autoMaxScore: null,
          teacherBand: 7.0,
          teacherFeedback: "Clear overview.",
          status: "REVIEWED",
          submittedAt: new Date("2026-11-19T11:00:00.000Z"),
          reviewedAt: new Date("2026-11-19T12:00:00.000Z"),
        },
      ];

      mockFindManyLessons.mockResolvedValueOnce(lessons);
      mockFindManySubmissions.mockResolvedValueOnce(submissions);

      const { GET } = await import("@/app/api/teacher/submissions/route");
      const response = await GET(
        new Request("http://localhost/api/teacher/submissions")
      );

      expect(response.status).toBe(200);
      expect(mockFindManyLessons).toHaveBeenCalledWith({
        orderBy: { dayNumber: "asc" },
      });
      expect(mockFindManySubmissions).toHaveBeenCalledWith({
        where: { studentId: "default-student" },
        orderBy: { dayNumber: "asc" },
      });

      const data = await response.json();
      expect(data.lessons).toEqual(lessons);
      expect(data.submissions).toHaveLength(2);
      expect(data.submissions[0].answersJson).toBe(JSON.stringify({ q1: "TRUE" }));
      expect(data.submissions[1].selfChecklistJson).toBe(
        JSON.stringify(["overview"])
      );
      expect(data.stats).toEqual({
        completedCount: 2,
        totalDays: 28,
        totalMinutes: 20,
        currentStreak: 2,
        averageReadingPercent: 80,
        averageTeacherBand: 7,
      });
    });
  });

  describe("PATCH /api/teacher/submissions/[id]", () => {
    it("returns 400 for invalid teacherBand values", async () => {
      mockIsTeacherAuthenticated.mockResolvedValue(true);

      const { PATCH } = await import(
        "@/app/api/teacher/submissions/[id]/route"
      );

      for (const teacherBand of [6.3, 6.25, 0.5, -1, 9.5, "7.0", true]) {
        const response = await PATCH(
          makePatchRequest("1", { teacherBand, teacherFeedback: "Good" }),
          { params: Promise.resolve({ id: "1" }) }
        );
        expect(response.status).toBe(400);
      }

      expect(mockUpdateSubmission).not.toHaveBeenCalled();
    });

    it("returns 400 for invalid submission id or malformed JSON", async () => {
      mockIsTeacherAuthenticated.mockResolvedValue(true);

      const { PATCH } = await import(
        "@/app/api/teacher/submissions/[id]/route"
      );

      for (const badId of ["0", "-3", "abc", "1.5"]) {
        const res = await PATCH(
          makePatchRequest(badId, { teacherBand: 7.0 }),
          { params: Promise.resolve({ id: badId }) }
        );
        expect(res.status).toBe(400);
      }

      const badJsonRes = await PATCH(makePatchRequest("1", "{not-json"), {
        params: Promise.resolve({ id: "1" }),
      });
      expect(badJsonRes.status).toBe(400);

      expect(mockUpdateSubmission).not.toHaveBeenCalled();
    });

    it("returns 404 when the submission record does not exist", async () => {
      mockIsTeacherAuthenticated.mockResolvedValue(true);
      mockUpdateSubmission.mockRejectedValueOnce({ code: "P2025" });

      const { PATCH } = await import(
        "@/app/api/teacher/submissions/[id]/route"
      );

      const response = await PATCH(
        makePatchRequest("999", {
          teacherBand: 7.0,
          teacherFeedback: "Clear structure.",
        }),
        { params: Promise.resolve({ id: "999" }) }
      );

      expect(response.status).toBe(404);
    });

    it("updates teacherBand, trimmed teacherFeedback, status REVIEWED, and reviewedAt", async () => {
      mockIsTeacherAuthenticated.mockResolvedValue(true);

      const updatedSubmission = {
        id: 1,
        studentId: "default-student",
        dayNumber: 2,
        skill: "WRITING",
        answersJson: "{}",
        selfChecklistJson: "[]",
        durationSeconds: 600,
        autoScore: null,
        autoMaxScore: null,
        teacherBand: 7.0,
        teacherFeedback: "Clear structure.",
        status: "REVIEWED",
        submittedAt: new Date("2026-11-19T10:00:00.000Z"),
        reviewedAt: new Date("2026-11-19T12:00:00.000Z"),
      };
      mockUpdateSubmission.mockResolvedValueOnce(updatedSubmission);

      const { PATCH } = await import(
        "@/app/api/teacher/submissions/[id]/route"
      );

      const response = await PATCH(
        makePatchRequest("1", {
          teacherBand: 7.0,
          teacherFeedback: "  Clear structure.  ",
        }),
        { params: Promise.resolve({ id: "1" }) }
      );

      expect(response.status).toBe(200);
      expect(mockUpdateSubmission).toHaveBeenCalledTimes(1);
      const updateArg = mockUpdateSubmission.mock.calls[0][0];
      expect(updateArg.where).toEqual({ id: 1 });
      expect(updateArg.data).toMatchObject({
        teacherBand: 7.0,
        teacherFeedback: "Clear structure.",
        status: "REVIEWED",
      });
      expect(updateArg.data.reviewedAt).toBeInstanceOf(Date);

      const data = await response.json();
      expect(data.submission).toMatchObject({
        id: 1,
        teacherBand: 7.0,
        teacherFeedback: "Clear structure.",
        status: "REVIEWED",
      });
    });

    it("allows null teacherBand and converts blank teacherFeedback to null", async () => {
      mockIsTeacherAuthenticated.mockResolvedValue(true);

      mockUpdateSubmission.mockResolvedValueOnce({
        id: 2,
        teacherBand: null,
        teacherFeedback: null,
        status: "REVIEWED",
      });

      const { PATCH } = await import(
        "@/app/api/teacher/submissions/[id]/route"
      );

      const response = await PATCH(
        makePatchRequest("2", {
          teacherBand: null,
          teacherFeedback: "   ",
        }),
        { params: Promise.resolve({ id: "2" }) }
      );

      expect(response.status).toBe(200);
      const updateArg = mockUpdateSubmission.mock.calls[0][0];
      expect(updateArg.data).toMatchObject({
        teacherBand: null,
        teacherFeedback: null,
        status: "REVIEWED",
      });
    });
  });

  describe("GET /api/teacher/export", () => {
    it("returns text/csv attachment with expected header and escaped cells", async () => {
      mockIsTeacherAuthenticated.mockResolvedValue(true);

      mockFindManySubmissions.mockResolvedValueOnce([
        {
          id: 1,
          studentId: "default-student",
          dayNumber: 1,
          skill: "READING",
          answersJson: "{}",
          selfChecklistJson: "[]",
          durationSeconds: 300,
          autoScore: 4,
          autoMaxScore: 5,
          teacherBand: null,
          teacherFeedback: null,
          status: "COMPLETED",
          submittedAt: new Date("2026-11-19T10:00:00.000Z"),
          reviewedAt: null,
        },
        {
          id: 2,
          studentId: "default-student",
          dayNumber: 2,
          skill: "WRITING",
          answersJson: "{}",
          selfChecklistJson: "[]",
          durationSeconds: 930,
          autoScore: null,
          autoMaxScore: null,
          teacherBand: 7.5,
          teacherFeedback: 'Good "overview", strong verbs\nNext: check commas',
          status: "REVIEWED",
          submittedAt: new Date("2026-11-19T11:30:00.000Z"),
          reviewedAt: new Date("2026-11-19T12:00:00.000Z"),
        },
        {
          id: 3,
          studentId: "default-student",
          dayNumber: 3,
          skill: "SPEAKING",
          answersJson: "{}",
          selfChecklistJson: "[]",
          durationSeconds: 180,
          autoScore: null,
          autoMaxScore: null,
          teacherBand: 6.5,
          teacherFeedback: "=cmd|' /C calc'!A0",
          status: "REVIEWED",
          submittedAt: new Date("2026-11-19T13:00:00.000Z"),
          reviewedAt: new Date("2026-11-19T14:00:00.000Z"),
        },
      ]);

      const { GET } = await import("@/app/api/teacher/export/route");
      const response = await GET(
        new Request("http://localhost/api/teacher/export")
      );

      expect(response.status).toBe(200);
      expect(response.headers.get("content-type")).toBe(
        "text/csv; charset=utf-8"
      );
      expect(response.headers.get("content-disposition")).toBe(
        'attachment; filename="ielts-progress.csv"'
      );

      const csv = await response.text();
      expect(csv).toBe(
        [
          "dayNumber,skill,status,durationMinutes,autoScore,autoMaxScore,teacherBand,teacherFeedback,submittedAt",
          "1,READING,COMPLETED,5,4,5,,,2026-11-19T10:00:00.000Z",
          '2,WRITING,REVIEWED,16,,,7.5,"Good ""overview"", strong verbs\nNext: check commas",2026-11-19T11:30:00.000Z',
          "3,SPEAKING,REVIEWED,3,,,6.5,'=cmd|' /C calc'!A0,2026-11-19T13:00:00.000Z",
        ].join("\n")
      );
    });
  });
});
