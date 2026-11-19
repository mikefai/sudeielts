import { describe, it, expect } from "vitest";
import {
  calculateStreak,
  summarizeProgress,
  type SubmissionSummary,
} from "@/lib/progress";

describe("calculateStreak", () => {
  it("returns 0 for empty completedDays", () => {
    expect(calculateStreak([])).toBe(0);
  });

  it("computes consecutive-day streak ending at the highest completed day", () => {
    expect(calculateStreak([1])).toBe(1);
    expect(calculateStreak([1, 2, 3])).toBe(3);
    expect(calculateStreak([1, 2, 4, 5])).toBe(2);
    expect(calculateStreak([1, 2, 3, 5])).toBe(1);
  });

  it("deduplicates and sorts completedDays before computing streak", () => {
    expect(calculateStreak([5, 2, 4, 4, 1])).toBe(2);
    expect(calculateStreak([3, 1, 2, 2])).toBe(3);
  });
});

describe("summarizeProgress", () => {
  it("returns empty stats with nulls when there are no submissions", () => {
    expect(summarizeProgress([])).toEqual({
      completedCount: 0,
      totalDays: 28,
      totalMinutes: 0,
      currentStreak: 0,
      averageReadingPercent: null,
      averageTeacherBand: null,
    });
  });

  it("aggregates counts, rounded minutes, streak, reading average, and teacher band average", () => {
    const submissions: SubmissionSummary[] = [
      {
        dayNumber: 1,
        skill: "READING",
        durationSeconds: 600,
        autoScore: 3,
        autoMaxScore: 4,
        teacherBand: null,
        status: "COMPLETED",
      },
      {
        dayNumber: 2,
        skill: "WRITING",
        durationSeconds: 920,
        autoScore: null,
        autoMaxScore: null,
        teacherBand: 6.5,
        status: "REVIEWED",
      },
      {
        dayNumber: 4,
        skill: "READING",
        durationSeconds: 510,
        autoScore: 4,
        autoMaxScore: 4,
        teacherBand: null,
        status: "COMPLETED",
      },
      {
        dayNumber: 5,
        skill: "SPEAKING",
        durationSeconds: 380,
        autoScore: null,
        autoMaxScore: null,
        teacherBand: 7.5,
        status: "REVIEWED",
      },
    ];

    // Total seconds: 600 + 920 + 510 + 380 = 2410 -> 2410 / 60 = 40.166... -> 40
    // Streak: [1, 2, 4, 5] -> 2
    // Reading percents: 75 and 100 -> 87.5
    // Teacher bands: 6.5 and 7.5 -> 7
    expect(summarizeProgress(submissions)).toEqual({
      completedCount: 4,
      totalDays: 28,
      totalMinutes: 40,
      currentStreak: 2,
      averageReadingPercent: 87.5,
      averageTeacherBand: 7,
    });
  });

  it("ignores reading submissions without positive autoMaxScore and handles null averages", () => {
    const submissions: SubmissionSummary[] = [
      {
        dayNumber: 1,
        skill: "READING",
        durationSeconds: 95,
        autoScore: 0,
        autoMaxScore: 0,
        teacherBand: null,
        status: "COMPLETED",
      },
      {
        dayNumber: 2,
        skill: "WRITING",
        durationSeconds: 60,
        autoScore: 5,
        autoMaxScore: 5,
        teacherBand: null,
        status: "COMPLETED",
      },
    ];

    // Total seconds: 155 -> 155 / 60 = 2.583... -> 3
    expect(summarizeProgress(submissions)).toEqual({
      completedCount: 2,
      totalDays: 28,
      totalMinutes: 3,
      currentStreak: 2,
      averageReadingPercent: null,
      averageTeacherBand: null,
    });
  });
});
