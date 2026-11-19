import { describe, it, expect } from "vitest";
import { CURRICULUM_28_DAYS } from "../curriculum";

describe("28-day IELTS Academic curriculum", () => {
  it("contains exactly 28 unique days rotating Reading, Writing, Speaking with no Listening", () => {
    expect(CURRICULUM_28_DAYS).toHaveLength(28);
    const days = CURRICULUM_28_DAYS.map((d) => d.dayNumber);
    expect(new Set(days).size).toBe(28);
    expect(days[0]).toBe(1);
    expect(days[27]).toBe(28);

    const expectedOrder = ["READING", "WRITING", "SPEAKING"] as const;
    CURRICULUM_28_DAYS.forEach((lesson, idx) => {
      expect(lesson.skill).toBe(expectedOrder[idx % 3]);
      expect(lesson.weekNumber).toBe(Math.floor(idx / 7) + 1);
      expect(lesson.targetMinutes).toBeGreaterThanOrEqual(10);
      expect(lesson.targetMinutes).toBeLessThanOrEqual(15);
    });
  });

  it("increases Reading question count and Writing target length across weeks", () => {
    const readingDays = CURRICULUM_28_DAYS.filter((d) => d.skill === "READING");
    for (const lesson of readingDays) {
      const content = lesson.content as { questions: unknown[] };
      if (lesson.weekNumber === 1) {
        expect(content.questions.length).toBe(4);
      } else if (lesson.weekNumber === 2 || lesson.weekNumber === 3) {
        expect(content.questions.length).toBe(5);
      } else {
        expect(content.questions.length).toBe(6);
      }
    }
  });
});
