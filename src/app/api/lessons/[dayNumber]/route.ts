import { NextResponse } from "next/server";
import {
  getAuthenticatedSession,
  mapLessonRow,
  mapSubmissionRow,
} from "@/lib/supabase/queries";
import { TOTAL_CURRICULUM_DAYS } from "@/lib/progress";

function parseDayNumberParam(raw: string): number | null {
  if (!/^\d+$/.test(raw)) {
    return null;
  }
  const parsed = Number(raw);
  if (
    !Number.isInteger(parsed) ||
    parsed < 1 ||
    parsed > TOTAL_CURRICULUM_DAYS
  ) {
    return null;
  }
  return parsed;
}

export async function GET(
  request: Request,
  context: { params: Promise<{ dayNumber: string }> }
) {
  void request.url;

  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { dayNumber: rawDayNumber } = await context.params;
  const dayNumber = parseDayNumberParam(rawDayNumber);

  if (dayNumber === null) {
    return NextResponse.json(
      { error: `dayNumber must be an integer between 1 and ${TOTAL_CURRICULUM_DAYS}` },
      { status: 400 }
    );
  }

  const [{ data: rawLesson }, { data: rawSubmission }] = await Promise.all([
    session.supabase
      .from("daily_lessons")
      .select("*")
      .eq("day_number", dayNumber)
      .maybeSingle(),
    session.supabase
      .from("submissions")
      .select("*")
      .eq("student_id", session.user.id)
      .eq("day_number", dayNumber)
      .maybeSingle(),
  ]);

  if (!rawLesson) {
    return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
  }

  return NextResponse.json({
    lesson: mapLessonRow(rawLesson),
    submission: rawSubmission ? mapSubmissionRow(rawSubmission) : null,
  });
}
