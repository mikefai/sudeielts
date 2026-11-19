import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { summarizeProgress } from "@/lib/progress";

const DEFAULT_STUDENT_ID = "default-student";

export async function GET(request?: Request) {
  // Access request.url when present so Cache Components treats this handler as dynamic.
  void request?.url;

  const [lessons, submissions] = await Promise.all([
    prisma.dailyLesson.findMany({
      orderBy: { dayNumber: "asc" },
    }),
    prisma.submission.findMany({
      where: { studentId: DEFAULT_STUDENT_ID },
      orderBy: { dayNumber: "asc" },
    }),
  ]);

  const stats = summarizeProgress(submissions);

  return NextResponse.json({ lessons, submissions, stats });
}
