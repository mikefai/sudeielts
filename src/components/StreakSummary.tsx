import type { ProgressStats } from "@/lib/progress";

export interface StreakSummaryProps {
  stats: ProgressStats;
  studentName: string;
}

export function StreakSummary({ stats, studentName }: StreakSummaryProps) {
  const completionPercent =
    stats.totalDays > 0
      ? Math.round((stats.completedCount / stats.totalDays) * 100)
      : 0;

  const statCards = [
    {
      label: "Course Progress",
      value: `${stats.completedCount} / ${stats.totalDays}`,
      detail: `${completionPercent}% complete`,
    },
    {
      label: "Current Streak",
      value: `${stats.currentStreak} ${stats.currentStreak === 1 ? "day" : "days"}`,
      detail: "Consecutive days",
    },
    {
      label: "Study Time",
      value: `${stats.totalMinutes} min`,
      detail: "Logged practice",
    },
    {
      label: "Reading Avg",
      value:
        stats.averageReadingPercent !== null
          ? `${stats.averageReadingPercent}%`
          : "—",
      detail: "Auto-graded accuracy",
    },
    {
      label: "Teacher Band Avg",
      value:
        stats.averageTeacherBand !== null
          ? stats.averageTeacherBand.toFixed(1)
          : "—",
      detail: "Reviewed tasks",
    },
  ];

  return (
    <section
      aria-label="Study progress summary"
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
            28-Day IELTS Academic Plan
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Welcome back, {studentName}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Stay consistent with one focused Reading, Writing, or Speaking task each day.
          </p>
        </div>

        <div className="w-full sm:w-56">
          <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-600">
            <span>Overall Mastery</span>
            <span className="font-semibold text-slate-900">{completionPercent}%</span>
          </div>
          <div
            className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
            role="progressbar"
            aria-valuenow={completionPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Course completion percentage"
          >
            <div
              className="h-full rounded-full bg-indigo-600 transition-all"
              style={{ width: `${completionPercent}%` }}
            />
          </div>
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3"
          >
            <dt className="text-xs font-medium text-slate-500">{card.label}</dt>
            <dd className="mt-1 text-xl font-bold tracking-tight text-slate-900">
              {card.value}
            </dd>
            <dd className="mt-0.5 text-xs text-slate-500">{card.detail}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
