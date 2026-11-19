import { Suspense } from "react";
import { connection } from "next/server";
import {
  getAuthenticatedSession,
  mapLessonRow,
  mapSubmissionRow,
} from "@/lib/supabase/queries";
import { summarizeProgress } from "@/lib/progress";
import { StreakSummary } from "@/components/StreakSummary";
import { DashboardGrid } from "@/components/DashboardGrid";
import { StudentLoginForm } from "@/components/StudentLoginForm";
import { StudentLogoutButton } from "@/components/StudentLogoutButton";

function DashboardSkeleton() {
  return (
    <div className="space-y-8 animate-pulse" aria-label="Loading dashboard">
      <div className="h-44 rounded-2xl border border-slate-200 bg-white p-6" />
      <div className="h-28 rounded-2xl border border-slate-200 bg-white p-6" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7">
        {Array.from({ length: 7 }, (_, i) => (
          <div
            key={i}
            className="h-36 rounded-xl border border-slate-200 bg-white p-4"
          />
        ))}
      </div>
    </div>
  );
}

async function DashboardContent() {
  await connection();

  const session = await getAuthenticatedSession();
  if (!session) {
    return <StudentLoginForm />;
  }

  const [{ data: rawLessons }, { data: rawSubmissions }] = await Promise.all([
    session.supabase
      .from("daily_lessons")
      .select("day_number, week_number, skill, title, topic, target_minutes, content_json")
      .order("day_number", { ascending: true }),
    session.supabase
      .from("submissions")
      .select("*")
      .eq("student_id", session.user.id)
      .order("day_number", { ascending: true }),
  ]);

  const lessons = (rawLessons ?? []).map(mapLessonRow);
  const submissions = (rawSubmissions ?? []).map((row) => mapSubmissionRow(row));

  const stats = summarizeProgress(submissions);
  const studentName =
    session.profile.fullName ||
    session.profile.email ||
    process.env.STUDENT_NAME ||
    "Student";

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-4">
        <p className="text-xs text-slate-500">
          Signed in as <span className="font-medium text-slate-700">{session.user.email}</span>
        </p>
        <StudentLogoutButton />
      </div>
      <StreakSummary stats={stats} studentName={studentName} />
      <DashboardGrid lessons={lessons} submissions={submissions} />
    </div>
  );
}

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
    </main>
  );
}
