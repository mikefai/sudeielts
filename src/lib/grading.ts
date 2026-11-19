import type { ReadingQuestion } from "@/types/ielts";

export interface QuestionResult {
  questionId: string;
  userAnswer: string;
  acceptedAnswers: string[];
  isCorrect: boolean;
  explanation: string;
}

export interface ReadingGradeResult {
  score: number;
  maxScore: number;
  results: QuestionResult[];
}

function normalizeAnswer(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

/**
 * Auto-grades a student's Reading answers against each question's accepted answers.
 */
export function gradeReadingSubmission(
  questions: ReadingQuestion[],
  answers: Record<string, string>
): ReadingGradeResult {
  const safeAnswers = answers ?? {};
  let score = 0;

  const results: QuestionResult[] = questions.map((question) => {
    const raw = safeAnswers[question.id];
    const userAnswer = typeof raw === "string" ? raw : "";
    const normalizedUser = normalizeAnswer(userAnswer);

    const isCorrect =
      normalizedUser.length > 0 &&
      question.acceptedAnswers.some(
        (accepted) => normalizeAnswer(accepted) === normalizedUser
      );

    if (isCorrect) {
      score += 1;
    }

    return {
      questionId: question.id,
      userAnswer,
      acceptedAnswers: question.acceptedAnswers,
      isCorrect,
      explanation: question.explanation,
    };
  });

  return {
    score,
    maxScore: questions.length,
    results,
  };
}

/**
 * Validates that a band score is a finite number in [1.0, 9.0] in 0.5 increments.
 */
export function isValidBandScore(band: unknown): band is number {
  return (
    typeof band === "number" &&
    Number.isFinite(band) &&
    band >= 1.0 &&
    band <= 9.0 &&
    Math.round(band * 2) === band * 2
  );
}
