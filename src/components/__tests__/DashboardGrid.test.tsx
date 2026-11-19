import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { DashboardGrid } from "@/components/DashboardGrid";
import type { SubmissionSummary } from "@/lib/progress";

const SKILLS = ["READING", "WRITING", "SPEAKING"] as const;

function buildMockLessons() {
  return Array.from({ length: 28 }, (_, index) => {
    const dayNumber = index + 1;
    const weekNumber = Math.ceil(dayNumber / 7);
    const skill = SKILLS[index % SKILLS.length];
    return {
      dayNumber,
      weekNumber,
      skill,
      title: `Lesson Title Day ${dayNumber}`,
      topic: `Topic ${dayNumber}`,
      targetMinutes: 12,
    };
  });
}

describe("DashboardGrid", () => {
  it("renders all 28 day cards, reviewed band on Day 1, completed state on Day 2, and Next Up Day 3 CTA", () => {
    const lessons = buildMockLessons();
    const submissions: SubmissionSummary[] = [
      {
        dayNumber: 1,
        skill: "READING",
        durationSeconds: 720,
        autoScore: 4,
        autoMaxScore: 4,
        teacherBand: 7.0,
        status: "REVIEWED",
      },
      {
        dayNumber: 2,
        skill: "WRITING",
        durationSeconds: 900,
        autoScore: null,
        autoMaxScore: null,
        teacherBand: null,
        status: "COMPLETED",
      },
    ];

    render(<DashboardGrid lessons={lessons} submissions={submissions} />);

    // All 28 day cards render
    for (let day = 1; day <= 28; day += 1) {
      expect(screen.getByText(`Day ${day}`)).toBeInTheDocument();
      expect(screen.getByText(`Lesson Title Day ${day}`)).toBeInTheDocument();
    }

    // All 4 week headings render
    for (let week = 1; week <= 4; week += 1) {
      expect(screen.getByText(`Week ${week}`)).toBeInTheDocument();
    }

    // Day 1 shows reviewed band (7.0)
    const day1Card = screen.getByRole("link", { name: /Day 1\b/i });
    expect(within(day1Card).getByText(/Band 7\.0/i)).toBeInTheDocument();

    // Day 2 shows completed status
    const day2Card = screen.getByRole("link", { name: /Day 2\b/i });
    expect(within(day2Card).getByText(/^Completed$/i)).toBeInTheDocument();

    // Next Up: Day 3 CTA links to /day/3
    const nextUpLink = screen.getByRole("link", { name: /Next Up: Day 3/i });
    expect(nextUpLink).toHaveAttribute("href", "/day/3");
  });

  it("shows All 28 Days Complete when all 28 days have submissions", () => {
    const lessons = buildMockLessons();
    const submissions: SubmissionSummary[] = lessons.map((lesson) => ({
      dayNumber: lesson.dayNumber,
      skill: lesson.skill,
      durationSeconds: 600,
      autoScore: lesson.skill === "READING" ? 3 : null,
      autoMaxScore: lesson.skill === "READING" ? 4 : null,
      teacherBand: null,
      status: "COMPLETED",
    }));

    render(<DashboardGrid lessons={lessons} submissions={submissions} />);

    expect(screen.getByText(/All 28 Days Complete!/i)).toBeInTheDocument();
  });
});
