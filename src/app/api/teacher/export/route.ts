import { NextResponse } from "next/server";
import { isTeacherAuthenticated } from "@/lib/auth";
import { prisma } from "@/lib/db";

const DEFAULT_STUDENT_ID = "default-student";

const CSV_HEADER = [
  "dayNumber",
  "skill",
  "status",
  "durationMinutes",
  "autoScore",
  "autoMaxScore",
  "teacherBand",
  "teacherFeedback",
  "submittedAt",
].join(",");

/**
 * Escapes a single CSV cell per RFC 4180 and neutralizes spreadsheet formula prefixes.
 */
function escapeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) {
    return "";
  }
  let str = String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET(request?: Request) {
  // Access request.url when present so Cache Components treats this handler as dynamic.
  void request?.url;

  if (!(await isTeacherAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const submissions = await prisma.submission.findMany({
    where: { studentId: DEFAULT_STUDENT_ID },
    orderBy: { dayNumber: "asc" },
  });

  const rows = submissions.map((submission) => {
    const durationMinutes = Math.round(
      Math.max(0, submission.durationSeconds) / 60
    );
    const submittedAt =
      submission.submittedAt instanceof Date
        ? submission.submittedAt.toISOString()
        : String(submission.submittedAt ?? "");

    return [
      escapeCsvCell(submission.dayNumber),
      escapeCsvCell(submission.skill),
      escapeCsvCell(submission.status),
      escapeCsvCell(durationMinutes),
      escapeCsvCell(submission.autoScore),
      escapeCsvCell(submission.autoMaxScore),
      escapeCsvCell(submission.teacherBand),
      escapeCsvCell(submission.teacherFeedback),
      escapeCsvCell(submittedAt),
    ].join(",");
  });

  const csv = [CSV_HEADER, ...rows].join("\n");

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="ielts-progress.csv"',
    },
  });
}
