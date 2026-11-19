import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import {
  getAuthenticatedSession,
  mapLessonRow,
  mapSubmissionRow,
} from "@/lib/supabase/queries";
import { TeacherDashboard } from "@/components/TeacherDashboard";
import { TeacherLoginForm } from "@/components/TeacherLoginForm";
import { StudentLogoutButton } from "@/components/StudentLogoutButton";

function TeacherPageSkeleton() {
  return (
    <div className="space-y-8 animate-pulse" aria-label="Loading teacher portal">
      <div className="h-28 rounded-2xl border border-slate-200 bg-white p-6" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="h-24 rounded-2xl border border-slate-200 bg-white p-5"
          />
        ))}
      </div>
      <div className="h-96 rounded-2xl border border-slate-200 bg-white p-6" />
    </div>
  );
}

async function TeacherPageContent() {
  await connection();

  const session = await getAuthenticatedSession();
  if (!session) {
    return <TeacherLoginForm />;
  }

  if (session.profile.role !== "TEACHER") {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md items-center justify-center">
        <div className="w-full rounded-2xl border border-amber-200 bg-white p-8 text-center shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
            Student Account
          </p>
          <h1 className="mt-1 text-xl font-bold text-slate-900">
            Teacher Access Required
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            You are currently signed in as{" "}
            <span className="font-medium text-slate-900">{session.user.email}</span>.
            Sign out and sign in with your teacher email to access the Teacher
            Dashboard.
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Link
              href="/"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Student Dashboard
            </Link>
            <StudentLogoutButton />
          </div>
        </div>
      </div>
    );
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

  const studentProfile = (rawProfiles ?? [])[0];
  const studentName =
    studentProfile?.full_name ||
    studentProfile?.email ||
    process.env.STUDENT_NAME ||
    "Sude";

  return (
    <TeacherDashboard
      lessons={lessons}
      submissions={submissions}
      studentName={studentName}
    />
  );
}

export default function TeacherPage() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Suspense fallback={<TeacherPageSkeleton />}>
        <TeacherPageContent />
      </Suspense>
    </main>
  );
}
