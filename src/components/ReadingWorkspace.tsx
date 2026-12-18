"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { SessionTimer } from "@/components/SessionTimer";
import {
  gradeReadingSubmission,
  type QuestionResult,
  type ReadingGradeResult,
} from "@/lib/grading";
import type { ReadingContent, ReadingQuestion } from "@/types/ielts";

export interface InitialReadingSubmission {
  answersJson: string;
  autoScore: number | null;
  autoMaxScore: number | null;
  durationSeconds: number;
}

export interface ReadingWorkspaceProps {
  dayNumber: number;
  title: string;
  topic: string;
  targetMinutes: number;
  content: ReadingContent;
  initialSubmission?: InitialReadingSubmission | null;
}

function parseInitialAnswers(answersJson?: string): Record<string, string> {
  if (!answersJson) {
    return {};
  }
  try {
    const parsed: unknown = JSON.parse(answersJson);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return {};
    }
    const result: Record<string, string> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (typeof value === "string") {
        result[key] = value;
      }
    }
    return result;
  } catch {
    return {};
  }
}

function getMcqOptionValue(question: ReadingQuestion, option: string): string {
  const match = /^([A-Za-z])[.)]\s+/.exec(option);
  if (!match) {
    return option;
  }
  const letter = match[1];
  const normalizedOption = option.trim().toLowerCase();
  if (
    question.acceptedAnswers.some(
      (accepted) => accepted.trim().toLowerCase() === normalizedOption
    )
  ) {
    return option;
  }
  return letter;
}

function getQuestionTypeLabel(type: ReadingQuestion["type"]): string {
  switch (type) {
    case "tfng":
      return "True / False / Not Given";
    case "mcq":
      return "Multiple Choice";
    case "fill":
      return "Fill in the Blank";
  }
}

/**
 * Interactive IELTS Reading session workspace with split-pane passage, questions,
 * countdown timer, and instant auto-grading feedback.
 */
export function ReadingWorkspace({
  dayNumber,
  title,
  topic,
  targetMinutes,
  content,
  initialSubmission,
}: ReadingWorkspaceProps) {
  const initialAnswers = useMemo(
    () => parseInitialAnswers(initialSubmission?.answersJson),
    [initialSubmission?.answersJson]
  );

  const initialGradeResult = useMemo<ReadingGradeResult | null>(() => {
    if (
      !initialSubmission ||
      initialSubmission.autoScore === null ||
      initialSubmission.autoMaxScore === null
    ) {
      return null;
    }
    return gradeReadingSubmission(content.questions, initialAnswers);
  }, [content.questions, initialAnswers, initialSubmission]);

  const [answers, setAnswers] = useState<Record<string, string>>(initialAnswers);
  const [gradeResult, setGradeResult] = useState<ReadingGradeResult | null>(
    initialGradeResult
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const elapsedSecondsRef = useRef(0);
  const handleElapsedChange = useCallback((seconds: number) => {
    elapsedSecondsRef.current = seconds;
  }, []);

  const resultsByQuestionId = useMemo(() => {
    const map = new Map<string, QuestionResult>();
    if (gradeResult) {
      for (const item of gradeResult.results) {
        map.set(item.questionId, item);
      }
    }
    return map;
  }, [gradeResult]);

  const answeredCount = content.questions.filter(
    (q) => (answers[q.id] ?? "").trim().length > 0
  ).length;

  const handleAnswerChange = (questionId: string, value: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/submissions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          dayNumber,
          answers,
          durationSeconds: elapsedSecondsRef.current,
        }),
      });

      const data = (await response.json().catch(() => null)) as
        | { error?: string; gradingResult?: ReadingGradeResult }
        | null;

      if (!response.ok) {
        setErrorMessage(data?.error || "Failed to submit reading answers.");
        return;
      }

      if (data?.gradingResult) {
        setGradeResult(data.gradingResult);
      } else {
        setGradeResult(gradeReadingSubmission(content.questions, answers));
      }
    } catch {
      setErrorMessage("Network error while submitting answers. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Workspace Header + Timer */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 ring-1 ring-inset ring-emerald-600/20">
              Reading · Day {dayNumber}
            </span>
            <span className="text-xs font-medium text-slate-500">
              Topic: {topic} · Target {targetMinutes} min
            </span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            {title}
          </h1>
        </div>

        <SessionTimer
          targetMinutes={targetMinutes}
          initialElapsedSeconds={initialSubmission?.durationSeconds}
          onElapsedChange={handleElapsedChange}
        />
      </div>

      {/* Score Banner */}
      {gradeResult && (
        <div
          role="status"
          aria-label="Reading score summary"
          className={`flex flex-col gap-2 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
            gradeResult.score === gradeResult.maxScore
              ? "border-emerald-200 bg-emerald-50 text-emerald-950"
              : "border-indigo-200 bg-indigo-50 text-indigo-950"
          }`}
        >
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide opacity-80">
              Auto-Graded Result
            </p>
            <p className="text-2xl font-bold tabular-nums">
              Score: {gradeResult.score} / {gradeResult.maxScore}
            </p>
          </div>
          <p className="text-sm font-medium opacity-90">
            Review the explanation for each question below, or adjust your answers and re-submit.
          </p>
        </div>
      )}

      {/* Error Banner */}
      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-900"
        >
          {errorMessage}
        </div>
      )}

      {/* Split-Pane Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left Pane: Scrollable Passage */}
        <article
          aria-label="Reading passage"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs lg:col-span-6 lg:sticky lg:top-24 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto"
        >
          <div className="border-b border-slate-100 pb-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Academic Reading Passage
            </span>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900">
              {content.passageTitle}
            </h2>
          </div>

          <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-slate-700">
            {content.passageParagraphs.map((paragraph, index) => (
              <p key={index} className="leading-7">
                {paragraph}
              </p>
            ))}
          </div>
        </article>

        {/* Right Pane: Questions & Grading */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 lg:col-span-6"
          aria-label="Reading questions"
        >
          {content.questions.map((question, index) => {
            const currentValue = answers[question.id] ?? "";
            const result = resultsByQuestionId.get(question.id);
            const options =
              question.type === "tfng"
                ? question.options ?? ["TRUE", "FALSE", "NOT GIVEN"]
                : question.options ?? [];

            const cardBorder = result
              ? result.isCorrect
                ? "border-emerald-300 bg-emerald-50/30"
                : "border-rose-300 bg-rose-50/30"
              : "border-slate-200 bg-white";

            return (
              <section
                key={question.id}
                className={`rounded-2xl border p-5 shadow-2xs transition-colors ${cardBorder}`}
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-6 items-center rounded-md bg-slate-100 px-2 text-xs font-bold text-slate-700">
                      Q{index + 1}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      {getQuestionTypeLabel(question.type)}
                    </span>
                  </div>

                  {result && (
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        result.isCorrect
                          ? "bg-emerald-100 text-emerald-900"
                          : "bg-rose-100 text-rose-900"
                      }`}
                    >
                      {result.isCorrect ? "Correct" : "Incorrect"}
                    </span>
                  )}
                </div>

                {question.type === "fill" ? (
                  <div className="space-y-3">
                    <p className="text-sm font-medium leading-relaxed text-slate-900">
                      {question.prompt}
                    </p>
                    <div>
                      <label
                        htmlFor={`reading-input-${question.id}`}
                        className="sr-only"
                      >
                        Answer for Question {index + 1}
                      </label>
                      <input
                        id={`reading-input-${question.id}`}
                        type="text"
                        value={currentValue}
                        onChange={(e) =>
                          handleAnswerChange(question.id, e.target.value)
                        }
                        placeholder="Type your answer..."
                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </div>
                  </div>
                ) : (
                  <fieldset className="space-y-2.5">
                    <legend className="text-sm font-medium leading-relaxed text-slate-900">
                      {question.prompt}
                    </legend>
                    <div className="space-y-2 pt-1">
                      {options.map((option) => {
                        const optionValue =
                          question.type === "mcq"
                            ? getMcqOptionValue(question, option)
                            : option;
                        const isSelected = currentValue === optionValue;

                        return (
                          <label
                            key={option}
                            className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition-colors ${
                              isSelected
                                ? "border-indigo-500 bg-indigo-50/70 text-indigo-950 font-medium"
                                : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                            }`}
                          >
                            <input
                              type="radio"
                              name={`question-${question.id}`}
                              value={optionValue}
                              checked={isSelected}
                              onChange={() =>
                                handleAnswerChange(question.id, optionValue)
                              }
                              className="mt-0.5 h-4 w-4 border-slate-300 text-indigo-600 focus:ring-indigo-600"
                            />
                            <span>{option}</span>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>
                )}

                {result && (
                  <div className="mt-4 rounded-xl border border-slate-200 bg-white/90 p-3.5 text-xs leading-relaxed text-slate-700">
                    {!result.isCorrect && (
                      <p className="mb-1.5 font-semibold text-rose-800">
                        Accepted answer: {result.acceptedAnswers.join(" / ")}
                      </p>
                    )}
                    <p>
                      <span className="font-semibold text-slate-900">
                        Explanation:{" "}
                      </span>
                      {result.explanation}
                    </p>
                  </div>
                )}
              </section>
            );
          })}

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
            <span className="text-xs font-medium text-slate-500">
              {answeredCount} of {content.questions.length} answered
            </span>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              {isSubmitting
                ? "Submitting..."
                : gradeResult
                ? "Re-submit Answers"
                : "Submit Answers"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
