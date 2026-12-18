import Link from "next/link";
import type { SubmissionSummary } from "@/lib/progress";
import type { Skill } from "@/types/ielts";

export interface DashboardLesson {
  dayNumber: number;
  weekNumber: number;
  skill: string;
  title: string;
  topic: string;
  targetMinutes: number;
}

export interface DashboardGridProps {
  lessons: DashboardLesson[];
  submissions: SubmissionSummary[];
}

interface SkillStyle {
  label: string;
  badgeClass: string;
  ruleClass: string;
}

const SKILL_STYLES: Record<Skill, SkillStyle> = {
  READING: {
    label: "Reading",
    badgeClass: "bg-emerald-50 text-emerald-800 ring-1 ring-inset ring-emerald-600/20",
    ruleClass: "bg-emerald-600",
  },
  WRITING: {
    label: "Writing",
    badgeClass: "bg-indigo-50 text-indigo-800 ring-1 ring-inset ring-indigo-600/20",
    ruleClass: "bg-indigo-600",
  },
  SPEAKING: {
    label: "Speaking",
    badgeClass: "bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-600/20",
    ruleClass: "bg-amber-600",
  },
};

const DEFAULT_SKILL_STYLE: SkillStyle = {
  label: "Practice",
  badgeClass: "bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-300",
  ruleClass: "bg-slate-500",
};

function getSkillStyle(skill: string): SkillStyle {
  const upper = skill.toUpperCase() as Skill;
  return SKILL_STYLES[upper] ?? { ...DEFAULT_SKILL_STYLE, label: skill };
}

function getSubmissionStatusBadge(submission: SubmissionSummary | undefined, isNextUp: boolean, targetMinutes: number) {
  if (submission) {
    if (submission.status === "REVIEWED") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-semibold text-violet-900">
          {submission.teacherBand !== null
            ? `Reviewed · Band ${submission.teacherBand.toFixed(1)}`
            : "Reviewed"}
        </span>
      );
    }

    const scoreSuffix =
      submission.autoScore !== null &&
      submission.autoMaxScore !== null &&
      submission.autoMaxScore > 0
        ? ` · ${submission.autoScore}/${submission.autoMaxScore}`
        : "";

    return (
      <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-900">
        Completed{scoreSuffix}
      </span>
    );
  }

  if (isNextUp) {
    return (
      <span className="inline-flex items-center rounded-full bg-indigo-600 px-2.5 py-0.5 text-xs font-semibold text-white">
        Up Next · {targetMinutes}m
      </span>
    );
  }

  return (
    <span className="text-xs font-medium text-slate-500">
      {targetMinutes} min
    </span>
  );
}

export function DashboardGrid({ lessons, submissions }: DashboardGridProps) {
  const sortedLessons = [...lessons].sort((a, b) => a.dayNumber - b.dayNumber);
  const submissionsByDay = new Map<number, SubmissionSummary>(
    submissions.map((submission) => [submission.dayNumber, submission])
  );

  const nextLesson = sortedLessons.find(
    (lesson) => !submissionsByDay.has(lesson.dayNumber)
  );

  const lessonsByWeek = new Map<number, DashboardLesson[]>();
  for (const lesson of sortedLessons) {
    const existing = lessonsByWeek.get(lesson.weekNumber);
    if (existing) {
      existing.push(lesson);
    } else {
      lessonsByWeek.set(lesson.weekNumber, [lesson]);
    }
  }
  const weekNumbers = Array.from(lessonsByWeek.keys()).sort((a, b) => a - b);

  return (
    <div className="space-y-8">
      {/* Hero CTA */}
      {sortedLessons.length === 0 ? (
        <section className="border border-slate-200 border-l-4 border-l-slate-400 bg-white p-6">
          <h2 className="text-lg font-semibold text-slate-900">
            No lessons available yet
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Seed the 28-day IELTS curriculum to begin tracking daily lessons.
          </p>
        </section>
      ) : nextLesson ? (
        <section
          aria-label="Recommended next lesson"
          className="border border-slate-200 border-l-4 border-l-indigo-600 bg-white p-6"
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-indigo-600 px-3 py-0.5 text-xs font-semibold uppercase tracking-wide text-white">
                  Today&apos;s Focus
                </span>
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    getSkillStyle(nextLesson.skill).badgeClass
                  }`}
                >
                  {getSkillStyle(nextLesson.skill).label}
                </span>
                <span className="text-xs font-medium text-slate-500">
                  Week {nextLesson.weekNumber} · ~{nextLesson.targetMinutes} min
                </span>
              </div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Day {nextLesson.dayNumber}: {nextLesson.title}
              </h2>
              <p className="text-sm text-slate-600">Topic: {nextLesson.topic}</p>
            </div>

            <Link
              href={`/day/${nextLesson.dayNumber}`}
              className="inline-flex shrink-0 items-center justify-center rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              Next Up: Day {nextLesson.dayNumber}
            </Link>
          </div>
        </section>
      ) : (
        <section
          aria-label="Curriculum complete"
          className="border border-slate-200 border-l-4 border-l-emerald-600 bg-white p-6"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="inline-flex rounded-full bg-emerald-600 px-3 py-0.5 text-xs font-semibold uppercase tracking-wide text-white">
                Curriculum Finished
              </span>
              <h2 className="mt-2 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                All 28 Days Complete!
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                You have completed every Reading, Writing, and Speaking lesson in the 4-week plan. Select any day below to review feedback or practice again.
              </p>
            </div>
            <Link
              href="/day/28"
              className="inline-flex shrink-0 items-center justify-center rounded-xl border border-emerald-300 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-800 shadow-xs transition-colors hover:bg-emerald-50"
            >
              Review Day 28
            </Link>
          </div>
        </section>
      )}

      {/* 4-Week x 7-Day Grid */}
      <div className="space-y-8">
        {weekNumbers.map((weekNumber) => {
          const weekLessons = lessonsByWeek.get(weekNumber) ?? [];
          const weekCompletedCount = weekLessons.filter((lesson) =>
            submissionsByDay.has(lesson.dayNumber)
          ).length;

          return (
            <section key={weekNumber} aria-labelledby={`week-${weekNumber}-heading`}>
              <div className="mb-4 flex items-baseline justify-between border-b border-slate-300 pb-2">
                <h2
                  id={`week-${weekNumber}-heading`}
                  className="flex items-baseline gap-3 text-lg font-semibold tracking-tight text-slate-900"
                >
                  <span className="font-mono text-xs font-medium text-slate-400">
                    W{String(weekNumber).padStart(2, "0")}
                  </span>
                  Week {weekNumber}
                </h2>
                <span className="text-xs font-medium text-slate-500">
                  {weekCompletedCount} / {weekLessons.length} completed
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7">
                {weekLessons.map((lesson) => {
                  const submission = submissionsByDay.get(lesson.dayNumber);
                  const isNextUp = nextLesson?.dayNumber === lesson.dayNumber;
                  const skillStyle = getSkillStyle(lesson.skill);

                  const cardBorderClass = submission
                    ? submission.status === "REVIEWED"
                      ? "border-slate-200 bg-violet-50/30"
                      : "border-slate-200 bg-emerald-50/25"
                    : isNextUp
                    ? "border-indigo-400 bg-indigo-50/40"
                    : "border-slate-200 bg-white";

                  return (
                    <Link
                      key={lesson.dayNumber}
                      href={`/day/${lesson.dayNumber}`}
                      className={`group relative flex min-h-[152px] flex-col justify-between overflow-hidden border p-3.5 transition-colors hover:border-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 ${cardBorderClass}`}
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute inset-x-0 top-0 h-0.5 ${skillStyle.ruleClass}`}
                      />
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold uppercase tracking-wide text-slate-500 group-hover:text-slate-800">
                            Day {lesson.dayNumber}
                          </span>
                          <span
                            className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${skillStyle.badgeClass}`}
                          >
                            {skillStyle.label}
                          </span>
                        </div>

                        <h3 className="mt-2.5 line-clamp-2 text-sm font-semibold leading-snug text-slate-900">
                          {lesson.title}
                        </h3>
                        <p className="mt-1 line-clamp-1 text-xs text-slate-500">
                          {lesson.topic}
                        </p>
                      </div>

                      <div className="mt-4 pt-2 border-t border-slate-100">
                        {getSubmissionStatusBadge(
                          submission,
                          isNextUp,
                          lesson.targetMinutes
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
