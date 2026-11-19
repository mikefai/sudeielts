import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ReadingContent } from "@/types/ielts";

const mockFindUniqueLesson = vi.fn();
const mockUpsertSubmission = vi.fn();
const mockIsStudentOrTeacherAuthenticated = vi.fn();

vi.mock("@/lib/auth", () => ({
  isStudentOrTeacherAuthenticated: mockIsStudentOrTeacherAuthenticated,
}));

vi.mock("@/lib/db", () => ({
  prisma: {
    dailyLesson: {
      findUnique: mockFindUniqueLesson,
    },
    submission: {
      upsert: mockUpsertSubmission,
    },
  },
}));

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
    mockIsStudentOrTeacherAuthenticated.mockResolvedValue(true);
  });

  it("returns 401 when unauthenticated", async () => {
    mockIsStudentOrTeacherAuthenticated.mockResolvedValueOnce(false);
    const { POST } = await import("@/app/api/submissions/route");

    const response = await POST(
      makePostRequest({ dayNumber: 1, answers: { q1: "TRUE" }, durationSeconds: 60 })
    );
    expect(response.status).toBe(401);
    expect(mockFindUniqueLesson).not.toHaveBeenCalled();
  });

  it("returns 400 Bad Request for invalid dayNumber values", async () => {
    const { POST } = await import("@/app/api/submissions/route");

    for (const dayNumber of [99, 0, -1, 1.5, "abc", null]) {
      const response = await POST(
        makePostRequest({
          dayNumber,
          answers: {},
          durationSeconds: 120,
        })
      );

      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.error).toBeTypeOf("string");
    }

    expect(mockFindUniqueLesson).not.toHaveBeenCalled();
    expect(mockUpsertSubmission).not.toHaveBeenCalled();
  });

  it("returns 400 Bad Request when answers is provided as an array or primitive", async () => {
    const { POST } = await import("@/app/api/submissions/route");

    for (const invalidAnswers of [[], ["q1"], null, "text", 123, true]) {
      const response = await POST(
        makePostRequest({
          dayNumber: 1,
          answers: invalidAnswers,
          durationSeconds: 60,
        })
      );

      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.error).toBeTypeOf("string");
    }

    expect(mockFindUniqueLesson).not.toHaveBeenCalled();
    expect(mockUpsertSubmission).not.toHaveBeenCalled();
  });

  it("returns 404 Not Found when the lesson does not exist", async () => {
    const { POST } = await import("@/app/api/submissions/route");
    mockFindUniqueLesson.mockResolvedValueOnce(null);

    const response = await POST(
      makePostRequest({
        dayNumber: 5,
        answers: {},
        durationSeconds: 60,
      })
    );

    expect(response.status).toBe(404);
    expect(mockFindUniqueLesson).toHaveBeenCalledWith({
      where: { dayNumber: 5 },
    });
    expect(mockUpsertSubmission).not.toHaveBeenCalled();
  });

  it("auto-grades Day 1 READING answers, upserts submission, and returns gradingResult", async () => {
    const { POST } = await import("@/app/api/submissions/route");

    mockFindUniqueLesson.mockResolvedValueOnce({
      id: 1,
      dayNumber: 1,
      weekNumber: 1,
      skill: "READING",
      title: "Day 1 Reading",
      topic: "Urban Microclimates",
      targetMinutes: 25,
      contentJson: JSON.stringify(sampleReadingContent),
    });

    const savedSubmission = {
      id: 10,
      studentId: "default-student",
      dayNumber: 1,
      skill: "READING",
      answersJson: JSON.stringify({ q1: "true", q2: "wrong" }),
      selfChecklistJson: "[]",
      durationSeconds: 420,
      autoScore: 1,
      autoMaxScore: 2,
      teacherBand: null,
      teacherFeedback: null,
      status: "COMPLETED",
      submittedAt: new Date("2026-11-19T12:00:00.000Z"),
      reviewedAt: null,
    };
    mockUpsertSubmission.mockResolvedValueOnce(savedSubmission);

    const response = await POST(
      makePostRequest({
        dayNumber: 1,
        answers: { q1: "true", q2: "wrong" },
        durationSeconds: 420,
      })
    );

    expect(response.status).toBe(200);
    const data = await response.json();

    expect(mockUpsertSubmission).toHaveBeenCalledTimes(1);
    const upsertArg = mockUpsertSubmission.mock.calls[0][0];
    expect(upsertArg.where).toEqual({
      studentId_dayNumber: {
        studentId: "default-student",
        dayNumber: 1,
      },
    });
    expect(upsertArg.create).toMatchObject({
      studentId: "default-student",
      dayNumber: 1,
      skill: "READING",
      answersJson: JSON.stringify({ q1: "true", q2: "wrong" }),
      selfChecklistJson: "[]",
      durationSeconds: 420,
      autoScore: 1,
      autoMaxScore: 2,
      status: "COMPLETED",
    });
    expect(upsertArg.update).toMatchObject({
      skill: "READING",
      answersJson: JSON.stringify({ q1: "true", q2: "wrong" }),
      selfChecklistJson: "[]",
      durationSeconds: 420,
      autoScore: 1,
      autoMaxScore: 2,
      status: "COMPLETED",
      teacherBand: null,
      teacherFeedback: null,
      reviewedAt: null,
    });
    expect(upsertArg.update.submittedAt).toBeInstanceOf(Date);

    expect(data.submission).toMatchObject({
      id: 10,
      dayNumber: 1,
      autoScore: 1,
      autoMaxScore: 2,
      status: "COMPLETED",
    });
    expect(data.gradingResult).toEqual({
      score: 1,
      maxScore: 2,
      results: [
        {
          questionId: "q1",
          userAnswer: "true",
          acceptedAnswers: ["TRUE"],
          isCorrect: true,
          explanation: "Paragraph 1 states urban areas remain warmer at night.",
        },
        {
          questionId: "q2",
          userAnswer: "wrong",
          acceptedAnswers: ["carbon dioxide", "CO2"],
          isCorrect: false,
          explanation: "Paragraph 2 mentions carbon dioxide.",
        },
      ],
    });
  });

  it("stores Day 2 WRITING answersJson and selfChecklistJson with null auto scores", async () => {
    const { POST } = await import("@/app/api/submissions/route");

    mockFindUniqueLesson.mockResolvedValueOnce({
      id: 2,
      dayNumber: 2,
      weekNumber: 1,
      skill: "WRITING",
      title: "Day 2 Writing",
      topic: "Chart Overview",
      targetMinutes: 30,
      contentJson: JSON.stringify({
        taskType: "TASK_1",
        prompt: "Summarize the chart.",
        minWords: 150,
        tips: ["Write an overview."],
      }),
    });

    const writingAnswers = { essay: "The chart illustrates renewable trends..." };
    const checklist = ["overview-included", "word-count-met"];

    const savedSubmission = {
      id: 11,
      studentId: "default-student",
      dayNumber: 2,
      skill: "WRITING",
      answersJson: JSON.stringify(writingAnswers),
      selfChecklistJson: JSON.stringify(checklist),
      durationSeconds: 900,
      autoScore: null,
      autoMaxScore: null,
      teacherBand: null,
      teacherFeedback: null,
      status: "COMPLETED",
      submittedAt: new Date("2026-11-19T12:05:00.000Z"),
      reviewedAt: null,
    };
    mockUpsertSubmission.mockResolvedValueOnce(savedSubmission);

    const response = await POST(
      makePostRequest({
        dayNumber: 2,
        answers: writingAnswers,
        selfChecklist: checklist,
        durationSeconds: 900,
      })
    );

    expect(response.status).toBe(200);
    const data = await response.json();

    expect(mockUpsertSubmission).toHaveBeenCalledTimes(1);
    const upsertArg = mockUpsertSubmission.mock.calls[0][0];
    expect(upsertArg.create).toMatchObject({
      studentId: "default-student",
      dayNumber: 2,
      skill: "WRITING",
      answersJson: JSON.stringify(writingAnswers),
      selfChecklistJson: JSON.stringify(checklist),
      durationSeconds: 900,
      autoScore: null,
      autoMaxScore: null,
      status: "COMPLETED",
    });
    expect(upsertArg.update).toMatchObject({
      skill: "WRITING",
      answersJson: JSON.stringify(writingAnswers),
      selfChecklistJson: JSON.stringify(checklist),
      durationSeconds: 900,
      autoScore: null,
      autoMaxScore: null,
      status: "COMPLETED",
      teacherBand: null,
      teacherFeedback: null,
      reviewedAt: null,
    });

    expect(data.submission).toMatchObject({
      id: 11,
      dayNumber: 2,
      skill: "WRITING",
      autoScore: null,
      autoMaxScore: null,
      status: "COMPLETED",
    });
    expect(data.gradingResult).toBeUndefined();
  });
});
