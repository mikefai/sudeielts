import { NextResponse } from "next/server";
import { isStudentOrTeacherAuthenticated } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { gradeReadingSubmission, type ReadingGradeResult } from "@/lib/grading";
import { TOTAL_CURRICULUM_DAYS } from "@/lib/progress";
import type { ReadingContent } from "@/types/ielts";

const DEFAULT_STUDENT_ID = "default-student";

function isValidDayNumber(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= TOTAL_CURRICULUM_DAYS
  );
}

export async function POST(request: Request) {
  if (!(await isStudentOrTeacherAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return NextResponse.json(
      { error: "Request body must be a JSON object" },
      { status: 400 }
    );
  }

  const { dayNumber, answers, selfChecklist, durationSeconds } = body as Record<
    string,
    unknown
  >;

  if (!isValidDayNumber(dayNumber)) {
    return NextResponse.json(
      { error: `dayNumber must be an integer between 1 and ${TOTAL_CURRICULUM_DAYS}` },
      { status: 400 }
    );
  }

  let normalizedDuration = 0;
  if (durationSeconds !== undefined) {
    if (
      typeof durationSeconds !== "number" ||
      !Number.isFinite(durationSeconds) ||
      durationSeconds < 0
    ) {
      return NextResponse.json(
        { error: "durationSeconds must be a finite non-negative number" },
        { status: 400 }
      );
    }
    normalizedDuration = Math.max(0, Math.round(durationSeconds));
  }

  let normalizedChecklist: string[] = [];
  if (selfChecklist !== undefined) {
    if (
      !Array.isArray(selfChecklist) ||
      !selfChecklist.every((item) => typeof item === "string")
    ) {
      return NextResponse.json(
        { error: "selfChecklist must be an array of strings" },
        { status: 400 }
      );
    }
    normalizedChecklist = selfChecklist;
  }

  if (
    answers !== undefined &&
    (typeof answers !== "object" || answers === null || Array.isArray(answers))
  ) {
    return NextResponse.json(
      { error: "answers must be a plain object" },
      { status: 400 }
    );
  }

  const lesson = await prisma.dailyLesson.findUnique({
    where: { dayNumber },
  });

  if (!lesson) {
    return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
  }

  let gradingResult: ReadingGradeResult | undefined;
  if (lesson.skill === "READING") {
    const content = JSON.parse(lesson.contentJson) as ReadingContent;
    const answersObj =
      typeof answers === "object" && answers !== null && !Array.isArray(answers)
        ? (answers as Record<string, string>)
        : {};
    gradingResult = gradeReadingSubmission(content.questions, answersObj);
  }

  const submittedAt = new Date();
  const answersJson = JSON.stringify(answers ?? {});
  const selfChecklistJson = JSON.stringify(normalizedChecklist);
  const autoScore = gradingResult ? gradingResult.score : null;
  const autoMaxScore = gradingResult ? gradingResult.maxScore : null;

  const submission = await prisma.submission.upsert({
    where: {
      studentId_dayNumber: {
        studentId: DEFAULT_STUDENT_ID,
        dayNumber,
      },
    },
    create: {
      studentId: DEFAULT_STUDENT_ID,
      dayNumber,
      skill: lesson.skill,
      answersJson,
      selfChecklistJson,
      durationSeconds: normalizedDuration,
      autoScore,
      autoMaxScore,
      status: "COMPLETED",
      submittedAt,
    },
    update: {
      skill: lesson.skill,
      answersJson,
      selfChecklistJson,
      durationSeconds: normalizedDuration,
      autoScore,
      autoMaxScore,
      status: "COMPLETED",
      submittedAt,
      teacherBand: null,
      teacherFeedback: null,
      reviewedAt: null,
    },
  });

  return NextResponse.json(
    gradingResult ? { submission, gradingResult } : { submission }
  );
}
