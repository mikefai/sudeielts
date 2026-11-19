import { NextResponse } from "next/server";
import {
  getAuthenticatedSession,
  mapLessonRow,
  mapSubmissionRow,
} from "@/lib/supabase/queries";
import { summarizeProgress } from "@/lib/progress";

export async function GET(request?: Request) {
  void request?.url;

  const session = await getAuthenticatedSession();
  if (!session || session.profile.role !== "TEACHER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [{ data: rawLessons }, { data: rawSubmissions }, { data: rawProfiles }] =
    await Promise.all([
      session.supabase
        .from("daily_lessons")
        .select("*")
        .order("day_number", { ascending: true }),
      session.supabase
        .from("submissions")
        .select("*")
        .order("day_number", { ascending: true }),
      session.supabase
        .from("profiles")
        .select("id, email, full_name, role")
        .eq("role", "STUDENT"),
    ]);

  const profileMap = new Map(
    (rawProfiles ?? []).map((p) => [
      p.id,
      {
        id: p.id,
        email: p.email,
        fullName: p.full_name ?? "",
        role: "STUDENT" as const,
      },
    ])
  );

  const lessons = (rawLessons ?? []).map(mapLessonRow);
  const submissions = (rawSubmissions ?? []).map((row) =>
    mapSubmissionRow(row, profileMap)
  );
  const stats = summarizeProgress(submissions);

  return NextResponse.json({ submissions, lessons, stats });
}
