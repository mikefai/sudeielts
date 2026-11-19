import { NextResponse } from "next/server";
import {
  getAuthenticatedSession,
  mapLessonRow,
  mapSubmissionRow,
} from "@/lib/supabase/queries";
import { gradeReadingSubmission, type ReadingGradeResult } from "@/lib/grading";
import { TOTAL_CURRICULUM_DAYS } from "@/lib/progress";
import type { ReadingContent } from "@/types/ielts";

function isValidDayNumber(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= TOTAL_CURRICULUM_DAYS
  );
}

export async function POST(request: Request) {
  const session = await getAuthenticatedSession();
  if (!session) {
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
        { error: "durationSeconds must be a non-negative finite number" },
        { status: 400 }
      );
    }
    normalizedDuration = Math.round(durationSeconds);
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

  const { data: rawLesson } = await session.supabase
    .from("daily_lessons")
    .select("*")
    .eq("day_number", dayNumber)
    .maybeSingle();

  if (!rawLesson) {
    return NextResponse.json(
      { error: `Lesson for day ${dayNumber} not found` },
      { status: 404 }
    );
  }

  const lesson = mapLessonRow(rawLesson);

  let autoScore: number | null = null;
  let autoMaxScore: number | null = null;
  let gradingResult: ReadingGradeResult | undefined;

  if (lesson.skill === "READING") {
    const content = JSON.parse(lesson.contentJson) as ReadingContent;
    const answersObj =
      typeof answers === "object" && answers !== null && !Array.isArray(answers)
        ? (answers as Record<string, string>)
        : {};
    gradingResult = gradeReadingSubmission(content.questions, answersObj);
    autoScore = gradingResult.score;
    autoMaxScore = gradingResult.maxScore;
  }

  const answersJson = JSON.stringify(answers ?? {});
  const selfChecklistJson = JSON.stringify(normalizedChecklist);
  const nowIso = new Date().toISOString();

  const { data: upserted, error: upsertError } = await session.supabase
    .from("submissions")
    .upsert(
      {
        student_id: session.user.id,
        day_number: dayNumber,
        skill: lesson.skill,
        answers_json: answersJson,
        self_checklist_json: selfChecklistJson,
        duration_seconds: normalizedDuration,
        auto_score: autoScore,
        auto_max_score: autoMaxScore,
        teacher_band: null,
        teacher_feedback: null,
        status: "COMPLETED",
        submitted_at: nowIso,
        reviewed_at: null,
      },
      { onConflict: "student_id,day_number" }
    )
    .select("*")
    .single();

  if (upsertError || !upserted) {
    return NextResponse.json(
      { error: "Failed to save submission" },
      { status: 500 }
    );
  }

  const submission = mapSubmissionRow(upserted);

  return NextResponse.json(
    gradingResult !== undefined ? { submission, gradingResult } : { submission }
  );
}
