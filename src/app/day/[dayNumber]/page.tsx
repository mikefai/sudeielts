import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import {
  getAuthenticatedSession,
  mapLessonRow,
  mapSubmissionRow,
} from "@/lib/supabase/queries";
import { TOTAL_CURRICULUM_DAYS } from "@/lib/progress";
import { ReadingWorkspace } from "@/components/ReadingWorkspace";
import { SpeakingWorkspace } from "@/components/SpeakingWorkspace";
import { StudentLoginForm } from "@/components/StudentLoginForm";
import { WritingWorkspace } from "@/components/WritingWorkspace";
import type { ReadingContent, SpeakingContent, WritingContent } from "@/types/ielts";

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

function DaySessionSkeleton() {
  return (
    <div className="space-y-6 animate-pulse" aria-label="Loading daily session">
      <div className="h-10 w-48 rounded-lg bg-slate-200" />
      <div className="h-24 rounded-2xl border border-slate-200 bg-white p-6" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="h-96 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-6" />
        <div className="h-96 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-6" />
      </div>
    </div>
  );
}

async function DaySessionContent({
  params,
}: {
  params: Promise<{ dayNumber: string }>;
}) {
  await connection();

  const session = await getAuthenticatedSession();
  if (!session) {
    return <StudentLoginForm />;
  }

  const { dayNumber: rawDayNumber } = await params;
  const dayNumber = parseDayNumberParam(rawDayNumber);

  if (dayNumber === null) {
    notFound();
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
    notFound();
  }

  const lesson = mapLessonRow(rawLesson);
  const submission = rawSubmission ? mapSubmissionRow(rawSubmission) : null;

  const renderWorkspace = () => {
    if (lesson.skill === "READING") {
      const content = JSON.parse(lesson.contentJson) as ReadingContent;
      return (
        <ReadingWorkspace
          dayNumber={lesson.dayNumber}
          title={lesson.title}
          topic={lesson.topic}
          targetMinutes={lesson.targetMinutes}
          content={content}
          initialSubmission={
            submission
              ? {
                  answersJson: submission.answersJson,
                  autoScore: submission.autoScore,
                  autoMaxScore: submission.autoMaxScore,
                  durationSeconds: submission.durationSeconds,
                }
              : null
          }
        />
      );
    }

    if (lesson.skill === "WRITING") {
      const content = JSON.parse(lesson.contentJson) as WritingContent;
      return (
        <WritingWorkspace
          dayNumber={lesson.dayNumber}
          title={lesson.title}
          topic={lesson.topic}
          targetMinutes={lesson.targetMinutes}
          content={content}
          initialSubmission={
            submission
              ? {
                  answersJson: submission.answersJson,
                  selfChecklistJson: submission.selfChecklistJson,
                  durationSeconds: submission.durationSeconds,
                }
              : null
          }
        />
      );
    }

    const content = JSON.parse(lesson.contentJson) as SpeakingContent;
    return (
      <SpeakingWorkspace
        dayNumber={lesson.dayNumber}
        title={lesson.title}
        topic={lesson.topic}
        targetMinutes={lesson.targetMinutes}
        content={content}
        initialSubmission={
          submission
            ? {
                answersJson: submission.answersJson,
                selfChecklistJson: submission.selfChecklistJson,
                durationSeconds: submission.durationSeconds,
              }
            : null
        }
      />
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Session Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:bg-slate-50 hover:text-slate-900"
          >
            &larr; Back to Dashboard
          </Link>
          <span className="text-xs font-medium text-slate-500">
            Week {lesson.weekNumber} · Day {lesson.dayNumber} of {TOTAL_CURRICULUM_DAYS}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {dayNumber > 1 && (
            <Link
              href={`/day/${dayNumber - 1}`}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Previous Day
            </Link>
          )}
          {dayNumber < TOTAL_CURRICULUM_DAYS && (
            <Link
              href={`/day/${dayNumber + 1}`}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Next Day
            </Link>
          )}
        </div>
      </div>

      {/* Teacher Feedback Banner */}
      {submission?.status === "REVIEWED" && (
        <section
          aria-label="Teacher feedback"
          className="rounded-2xl border border-violet-200 bg-violet-50 p-5 text-violet-950 shadow-2xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-violet-600 px-2.5 py-0.5 text-xs font-semibold text-white">
                Teacher Feedback
              </span>
              {submission.teacherBand !== null && (
                <span className="inline-flex items-center rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-violet-900 ring-1 ring-inset ring-violet-300">
                  Band {submission.teacherBand.toFixed(1)}
                </span>
              )}
            </div>
            {submission.reviewedAt && (
              <span className="text-xs font-medium text-violet-700">
                Reviewed on {new Date(submission.reviewedAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            )}
          </div>
          {submission.teacherFeedback && (
            <p className="mt-2.5 text-sm leading-relaxed text-violet-950">
              {submission.teacherFeedback}
            </p>
          )}
        </section>
      )}

      {/* Skill Workspace */}
      {renderWorkspace()}
    </div>
  );
}

export default function DayPage({
  params,
}: {
  params: Promise<{ dayNumber: string }>;
}) {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Suspense fallback={<DaySessionSkeleton />}>
        <DaySessionContent params={params} />
      </Suspense>
    </main>
  );
}
