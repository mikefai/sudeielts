import { describe, expect, it } from "vitest";
import { CURRICULUM_28_DAYS } from "../curriculum";
import type {
  ReadingContent,
  SpeakingContent,
  WritingContent,
} from "@/types/ielts";

const EXPECTED_MINUTES = [
  12, 15, 10, 13, 15, 12, 13, 15, 12, 13, 15, 10, 13, 15, 12, 13, 15, 12, 13,
  15, 10, 14, 15, 12, 14, 15, 12, 15,
];

const REVISED_READING_TITLES: Record<number, string> = {
  19: "Inference & Detail: Vertical Farming Economics",
  25: "Synthesis: Rewilding & Trophic Cascades",
  28: "Mixed Practice: The Economics of Repair",
};

describe("same-duration exercise quality", () => {
  it("keeps every lesson duration and the 370-minute total unchanged", () => {
    expect(CURRICULUM_28_DAYS.map((lesson) => lesson.targetMinutes)).toEqual(
      EXPECTED_MINUTES
    );
    expect(
      CURRICULUM_28_DAYS.reduce((sum, lesson) => sum + lesson.targetMinutes, 0)
    ).toBe(370);
  });

  it("uses balanced Reading formats with no type above half the questions", () => {
    const reading = CURRICULUM_28_DAYS.filter((l) => l.skill === "READING");
    for (const lesson of reading) {
      const { questions } = lesson.content as ReadingContent;
      const counts = new Map<string, number>();
      for (const q of questions) {
        counts.set(q.type, (counts.get(q.type) ?? 0) + 1);
      }
      expect(counts.get("tfng") ?? 0, `Day ${lesson.dayNumber}`).toBeGreaterThan(0);
      expect(counts.get("mcq") ?? 0, `Day ${lesson.dayNumber}`).toBeGreaterThan(0);
      expect(counts.get("fill") ?? 0, `Day ${lesson.dayNumber}`).toBeGreaterThan(0);
      for (const count of counts.values()) {
        expect(count, `Day ${lesson.dayNumber}`).toBeLessThanOrEqual(
          Math.floor(questions.length / 2)
        );
      }
    }
  });

  it("covers TRUE, FALSE, and NOT GIVEN in every curriculum week", () => {
    for (let week = 1; week <= 4; week += 1) {
      const keys = CURRICULUM_28_DAYS.filter(
        (l) => l.weekNumber === week && l.skill === "READING"
      ).flatMap((l) =>
        (l.content as ReadingContent).questions
          .filter((q) => q.type === "tfng")
          .map((q) => q.acceptedAnswers[0])
      );
      expect(keys, `Week ${week}`).toEqual(
        expect.arrayContaining(["TRUE", "FALSE", "NOT GIVEN"])
      );
    }
  });

  it("removes misleading Reading titles and keeps valid TFNG keys", () => {
    for (const [day, title] of Object.entries(REVISED_READING_TITLES)) {
      const lesson = CURRICULUM_28_DAYS.find(
        (l) => l.dayNumber === Number(day)
      );
      expect(lesson?.title).toBe(title);
    }
    const day13 = CURRICULUM_28_DAYS.find((l) => l.dayNumber === 13);
    const q4 = (day13?.content as ReadingContent).questions.find(
      (q) => q.id === "d13-q4"
    );
    expect(q4?.acceptedAnswers).toEqual(["NOT GIVEN"]);
    for (const lesson of CURRICULUM_28_DAYS) {
      if (lesson.skill !== "READING") continue;
      for (const q of (lesson.content as ReadingContent).questions) {
        if (q.type !== "tfng") continue;
        expect(q.acceptedAnswers).toHaveLength(1);
        expect(["TRUE", "FALSE", "NOT GIVEN"]).toContain(q.acceptedAnswers[0]);
      }
    }
  });

  it("calibrates Writing word targets to a 15-minute drill", () => {
    for (const lesson of CURRICULUM_28_DAYS) {
      if (lesson.skill !== "WRITING") continue;
      const content = lesson.content as WritingContent;
      if (content.taskType === "TASK_1") {
        expect(content.minWords, `Day ${lesson.dayNumber}`).toBeGreaterThanOrEqual(140);
        expect(content.minWords, `Day ${lesson.dayNumber}`).toBeLessThanOrEqual(170);
      } else {
        expect(content.minWords, `Day ${lesson.dayNumber}`).toBeGreaterThanOrEqual(170);
        expect(content.minWords, `Day ${lesson.dayNumber}`).toBeLessThanOrEqual(200);
      }
    }
  });

  it("matches Speaking timing windows to response complexity", () => {
    for (const lesson of CURRICULUM_28_DAYS) {
      if (lesson.skill !== "SPEAKING") continue;
      const content = lesson.content as SpeakingContent;
      if (content.part === 1) {
        expect(content.prepSeconds).toBe(10);
        expect(content.speakSeconds).toBe(120);
      } else if (content.part === 2) {
        expect(content.prepSeconds).toBe(60);
        expect(content.speakSeconds).toBe(120);
      } else {
        expect(content.prepSeconds).toBe(20);
        expect(content.speakSeconds).toBe(150);
      }
      expect(content.prepSeconds + content.speakSeconds).toBeLessThan(
        lesson.targetMinutes * 60
      );
    }
  });
});
