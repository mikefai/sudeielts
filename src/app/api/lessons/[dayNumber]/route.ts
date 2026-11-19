import { NextResponse } from "next/server";
import { isStudentOrTeacherAuthenticated } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { TOTAL_CURRICULUM_DAYS } from "@/lib/progress";

const DEFAULT_STUDENT_ID = "default-student";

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

  if (!(await isStudentOrTeacherAuthenticated())) {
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

  const [lesson, submission] = await Promise.all([
    prisma.dailyLesson.findUnique({
      where: { dayNumber },
    }),
    prisma.submission.findUnique({
      where: {
        studentId_dayNumber: {
          studentId: DEFAULT_STUDENT_ID,
          dayNumber,
        },
      },
    }),
  ]);

  if (!lesson) {
    return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
  }

  return NextResponse.json({ lesson, submission });
}
