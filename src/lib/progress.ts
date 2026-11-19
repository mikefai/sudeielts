import type { Skill } from "@/types/ielts";

export const TOTAL_CURRICULUM_DAYS = 28;
const READING_SKILL: Skill = "READING";

export interface SubmissionSummary {
  dayNumber: number;
  skill: string;
  durationSeconds: number;
  autoScore: number | null;
  autoMaxScore: number | null;
  teacherBand: number | null;
  status: string;
}

export interface ProgressStats {
  completedCount: number;
  totalDays: number;
  totalMinutes: number;
  currentStreak: number;
  averageReadingPercent: number | null;
  averageTeacherBand: number | null;
}

function average(values: number[]): number | null {
  if (values.length === 0) {
    return null;
  }
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

/**
 * Computes the consecutive-day streak ending at the highest completed day.
 */
export function calculateStreak(completedDays: number[]): number {
  const uniqueSorted = Array.from(new Set(completedDays)).sort((a, b) => a - b);
  if (uniqueSorted.length === 0) {
    return 0;
  }

  let streak = 1;
  for (let i = uniqueSorted.length - 1; i > 0; i -= 1) {
    if (uniqueSorted[i] - uniqueSorted[i - 1] === 1) {
      streak += 1;
    } else {
      break;
    }
  }
  return streak;
}

/**
 * Aggregates curriculum completion, study time, streak, and average scores.
 */
export function summarizeProgress(
  submissions: SubmissionSummary[]
): ProgressStats {
  const completedDays = Array.from(new Set(submissions.map((s) => s.dayNumber)));
  const totalSeconds = submissions.reduce(
    (sum, s) => sum + Math.max(0, s.durationSeconds),
    0
  );

  const readingPercents = submissions
    .filter(
      (s): s is SubmissionSummary & { autoScore: number; autoMaxScore: number } =>
        s.skill === READING_SKILL &&
        s.autoScore !== null &&
        s.autoMaxScore !== null &&
        s.autoMaxScore > 0
    )
    .map((s) => (s.autoScore / s.autoMaxScore) * 100);

  const teacherBands = submissions
    .filter(
      (s): s is SubmissionSummary & { teacherBand: number } =>
        typeof s.teacherBand === "number" && Number.isFinite(s.teacherBand)
    )
    .map((s) => s.teacherBand);

  const readingAvg = average(readingPercents);
  const teacherBandAvg = average(teacherBands);

  return {
    completedCount: completedDays.length,
    totalDays: TOTAL_CURRICULUM_DAYS,
    totalMinutes: Math.round(totalSeconds / 60),
    currentStreak: calculateStreak(completedDays),
    averageReadingPercent:
      readingAvg === null ? null : Math.round(readingAvg * 10) / 10,
    averageTeacherBand:
      teacherBandAvg === null ? null : Math.round(teacherBandAvg * 100) / 100,
  };
}
