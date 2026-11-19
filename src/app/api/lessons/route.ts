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
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [{ data: rawLessons, error: lessonsErr }, { data: rawSubmissions, error: subsErr }] =
    await Promise.all([
      session.supabase
        .from("daily_lessons")
        .select("*")
        .order("day_number", { ascending: true }),
      session.supabase
        .from("submissions")
        .select("*")
        .eq("student_id", session.user.id)
        .order("day_number", { ascending: true }),
    ]);

  if (lessonsErr || subsErr) {
    return NextResponse.json(
      { error: "Failed to load lessons" },
      { status: 500 }
    );
  }

  const lessons = (rawLessons ?? []).map(mapLessonRow);
  const submissions = (rawSubmissions ?? []).map((row) => mapSubmissionRow(row));
  const stats = summarizeProgress(submissions);

  return NextResponse.json({ lessons, submissions, stats });
}
