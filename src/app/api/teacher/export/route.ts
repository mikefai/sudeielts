import {
  getAuthenticatedSession,
  mapSubmissionRow,
} from "@/lib/supabase/queries";

const CSV_HEADER =
  "dayNumber,skill,status,durationMinutes,autoScore,autoMaxScore,teacherBand,teacherFeedback,submittedAt";

function escapeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) {
    return "";
  }
  const str = String(value);
  const formulaSafe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(formulaSafe)) {
    return `"${formulaSafe.replace(/"/g, '""')}"`;
  }
  return formulaSafe;
}

export async function GET(request?: Request) {
  void request?.url;

  const session = await getAuthenticatedSession();
  if (!session || session.profile.role !== "TEACHER") {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: rawSubmissions } = await session.supabase
    .from("submissions")
    .select("*")
    .order("day_number", { ascending: true });

  const submissions = (rawSubmissions ?? []).map((row) => mapSubmissionRow(row));

  const lines = [
    CSV_HEADER,
    ...submissions.map((row) => {
      const durationMinutes = Math.round(row.durationSeconds / 60);
      return [
        escapeCsvCell(row.dayNumber),
        escapeCsvCell(row.skill),
        escapeCsvCell(row.status),
        escapeCsvCell(durationMinutes),
        escapeCsvCell(row.autoScore),
        escapeCsvCell(row.autoMaxScore),
        escapeCsvCell(row.teacherBand),
        escapeCsvCell(row.teacherFeedback),
        escapeCsvCell(row.submittedAt),
      ].join(",");
    }),
  ];

  const csvBody = lines.join("\r\n");

  return new Response(csvBody, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="ielts-progress.csv"',
    },
  });
}
