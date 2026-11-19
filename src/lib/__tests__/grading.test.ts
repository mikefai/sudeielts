import { describe, it, expect } from "vitest";
import {
  gradeReadingSubmission,
  isValidBandScore,
  type QuestionResult,
} from "@/lib/grading";
import type { ReadingQuestion } from "@/types/ielts";

const sampleQuestions: ReadingQuestion[] = [
  {
    id: "q1",
    type: "tfng",
    prompt: "Urban areas are warmer at night than rural areas.",
    options: ["TRUE", "FALSE", "NOT GIVEN"],
    acceptedAnswers: ["TRUE"],
    explanation: "Paragraph 1 states cities remain warmer at night.",
  },
  {
    id: "q2",
    type: "mcq",
    prompt: "Which material absorbs solar radiation?",
    options: ["A", "B", "C", "D"],
    acceptedAnswers: ["B"],
    explanation: "Paragraph 1 names concrete and asphalt.",
  },
  {
    id: "q3",
    type: "fill",
    prompt: "The main greenhouse gas discussed is ________.",
    acceptedAnswers: ["carbon dioxide", "CO2"],
    explanation: "Paragraph 2 refers to carbon dioxide emissions.",
  },
];

describe("gradeReadingSubmission", () => {
  it("matches tfng and mcq answers case-insensitively", () => {
    const graded = gradeReadingSubmission(sampleQuestions, {
      q1: "true",
      q2: " b ",
      q3: "CO2",
    });

    expect(graded.score).toBe(3);
    expect(graded.maxScore).toBe(3);
    expect(graded.results).toHaveLength(3);
    expect(graded.results.every((r: QuestionResult) => r.isCorrect)).toBe(true);
  });

  it("normalizes whitespace and case for fill-in-the-blank answers", () => {
    const graded = gradeReadingSubmission([sampleQuestions[2]], {
      q3: "  Carbon   Dioxide ",
    });

    expect(graded.score).toBe(1);
    expect(graded.maxScore).toBe(1);
    expect(graded.results[0]).toEqual({
      questionId: "q3",
      userAnswer: "  Carbon   Dioxide ",
      acceptedAnswers: ["carbon dioxide", "CO2"],
      isCorrect: true,
      explanation: "Paragraph 2 refers to carbon dioxide emissions.",
    });
  });

  it("handles partial or empty answers without throwing", () => {
    const emptyGraded = gradeReadingSubmission(sampleQuestions, {});
    expect(emptyGraded.score).toBe(0);
    expect(emptyGraded.maxScore).toBe(3);
    expect(emptyGraded.results.map((r) => r.isCorrect)).toEqual([
      false,
      false,
      false,
    ]);
    expect(emptyGraded.results.map((r) => r.userAnswer)).toEqual(["", "", ""]);

    const partialGraded = gradeReadingSubmission(sampleQuestions, {
      q1: "FALSE",
      q3: "carbon dioxide",
    });
    expect(partialGraded.score).toBe(1);
    expect(partialGraded.maxScore).toBe(3);
    expect(partialGraded.results[0].isCorrect).toBe(false);
    expect(partialGraded.results[1].isCorrect).toBe(false);
    expect(partialGraded.results[2].isCorrect).toBe(true);
  });

  it("returns zero score and empty results when given no questions", () => {
    expect(gradeReadingSubmission([], { q1: "TRUE" })).toEqual({
      score: 0,
      maxScore: 0,
      results: [],
    });
  });
});

describe("isValidBandScore", () => {
  it("accepts valid IELTS band scores from 1.0 to 9.0 in 0.5 steps", () => {
    expect(isValidBandScore(6.5)).toBe(true);
    expect(isValidBandScore(9.0)).toBe(true);
    expect(isValidBandScore(1.0)).toBe(true);
    expect(isValidBandScore(7)).toBe(true);
  });

  it("rejects out-of-range, non-half-step, and non-numeric values", () => {
    expect(isValidBandScore(6.3)).toBe(false);
    expect(isValidBandScore(10)).toBe(false);
    expect(isValidBandScore(0.5)).toBe(false);
    expect(isValidBandScore(0)).toBe(false);
    expect(isValidBandScore(-1)).toBe(false);
    expect(isValidBandScore(NaN)).toBe(false);
    expect(isValidBandScore(Infinity)).toBe(false);
    expect(isValidBandScore("6.5")).toBe(false);
    expect(isValidBandScore(null)).toBe(false);
    expect(isValidBandScore(undefined)).toBe(false);
  });
});
