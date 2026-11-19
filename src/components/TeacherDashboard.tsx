"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { summarizeProgress } from "@/lib/progress";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  ReviewModal,
  type ReviewLesson,
  type ReviewSubmission,
} from "@/components/ReviewModal";

export interface TeacherDashboardProps {
  lessons: ReviewLesson[];
  submissions: ReviewSubmission[];
  studentName: string;
}

const SKILL_BADGE_CLASSES: Record<string, string> = {
  READING:
    "bg-emerald-50 text-emerald-800 ring-1 ring-inset ring-emerald-600/20",
  WRITING: "bg-indigo-50 text-indigo-800 ring-1 ring-inset ring-indigo-600/20",
  SPEAKING: "bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-600/20",
};

function getStatusBadge(status: string | undefined) {
  if (status === "REVIEWED") {
    return (
      <span className="inline-flex rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-semibold text-violet-900">
        REVIEWED
      </span>
    );
  }
  if (status === "COMPLETED") {
    return (
      <span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-900">
        COMPLETED
      </span>
    );
  }
  return (
    <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
      PENDING
    </span>
  );
}

export function TeacherDashboard({
  lessons,
  submissions: initialSubmissions,
  studentName,
}: TeacherDashboardProps) {
  const router = useRouter();
  const [submissions, setSubmissions] =
    useState<ReviewSubmission[]>(initialSubmissions);
  const [prevInitialSubmissions, setPrevInitialSubmissions] =
    useState<ReviewSubmission[]>(initialSubmissions);
  const [activeDay, setActiveDay] = useState<number | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  if (initialSubmissions !== prevInitialSubmissions) {
    setPrevInitialSubmissions(initialSubmissions);
    setSubmissions(initialSubmissions);
  }

  const sortedLessons = useMemo(
    () => [...lessons].sort((a, b) => a.dayNumber - b.dayNumber),
    [lessons]
  );

  const submissionsByDay = useMemo(() => {
    const map = new Map<number, ReviewSubmission>();
    for (const submission of submissions) {
      map.set(submission.dayNumber, submission);
    }
    return map;
  }, [submissions]);

  const stats = useMemo(() => summarizeProgress(submissions), [submissions]);

  const activeLesson =
    activeDay !== null
      ? sortedLessons.find((lesson) => lesson.dayNumber === activeDay) ?? null
      : null;
  const activeSubmission =
    activeDay !== null ? submissionsByDay.get(activeDay) ?? null : null;

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
      router.refresh();
    } catch {
      router.refresh();
    } finally {
      setIsLoggingOut(false);
    }
  }

  function handleReviewSaved(updated: ReviewSubmission) {
    setSubmissions((prev) => {
      const exists = prev.some((item) => item.id === updated.id);
      if (exists) {
        return prev.map((item) => (item.id === updated.id ? updated : item));
      }
      return [...prev, updated];
    });
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Instructor Portal
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Teacher Review Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Inspect {studentName}&apos;s 28-day IELTS Academic submissions,
            assign band scores, and leave feedback.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/"
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Student View
          </Link>
          <a
            href="/api/teacher/export"
            download
            className="rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700"
          >
            Download CSV
          </a>
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            {isLoggingOut ? "Signing out..." : "Logout"}
          </button>
        </div>
      </header>

      <section
        aria-label="Student KPI summary"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Completed Days
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.completedCount} / {stats.totalDays}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Avg Reading %
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.averageReadingPercent !== null
              ? `${stats.averageReadingPercent}%`
              : "—"}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Avg Teacher Band
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.averageTeacherBand !== null
              ? stats.averageTeacherBand.toFixed(1)
              : "—"}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Total Study Minutes
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.totalMinutes} min
          </p>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-900">
            28-Day Student Performance
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
              <tr>
                <th className="px-4 py-3">Day</th>
                <th className="px-4 py-3">Skill</th>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Duration</th>
                <th className="px-4 py-3">Auto Score</th>
                <th className="px-4 py-3">Teacher Band</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {sortedLessons.map((lesson) => {
                const submission = submissionsByDay.get(lesson.dayNumber);
                const skillClass =
                  SKILL_BADGE_CLASSES[lesson.skill] ??
                  "bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-300";

                return (
                  <tr key={lesson.dayNumber} className="hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-900">
                      Day {lesson.dayNumber}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${skillClass}`}
                      >
                        {lesson.skill}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {lesson.title}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      {getStatusBadge(submission?.status)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                      {submission
                        ? `${Math.round(submission.durationSeconds / 60)} min`
                        : "—"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                      {submission &&
                      submission.autoScore !== null &&
                      submission.autoMaxScore !== null
                        ? `${submission.autoScore}/${submission.autoMaxScore}`
                        : "—"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-900">
                      {submission && submission.teacherBand !== null
                        ? submission.teacherBand.toFixed(1)
                        : "—"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      {submission ? (
                        <button
                          type="button"
                          onClick={() => setActiveDay(lesson.dayNumber)}
                          className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                        >
                          Review
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {activeLesson && activeSubmission ? (
        <ReviewModal
          lesson={activeLesson}
          submission={activeSubmission}
          onClose={() => setActiveDay(null)}
          onSaved={handleReviewSaved}
        />
      ) : null}
    </div>
  );
}
