"use client";

import { useEffect, useState, type FormEvent } from "react";
import { gradeReadingSubmission } from "@/lib/grading";
import type {
  ReadingContent,
  SpeakingContent,
  WritingContent,
} from "@/types/ielts";

export interface ReviewLesson {
  dayNumber: number;
  weekNumber: number;
  skill: string;
  title: string;
  topic: string;
  targetMinutes: number;
  contentJson: string;
}

export interface ReviewSubmission {
  id: number;
  dayNumber: number;
  skill: string;
  answersJson: string;
  selfChecklistJson: string;
  durationSeconds: number;
  autoScore: number | null;
  autoMaxScore: number | null;
  teacherBand: number | null;
  teacherFeedback: string | null;
  status: string;
  submittedAt?: string | Date;
  reviewedAt?: string | Date | null;
}

export interface ReviewModalProps {
  lesson: ReviewLesson;
  submission: ReviewSubmission;
  onClose: () => void;
  onSaved: (updated: ReviewSubmission) => void;
}

const BAND_OPTIONS = Array.from({ length: 17 }, (_, index) =>
  (1 + index * 0.5).toFixed(1)
);

function parsePlainObject<T extends object>(
  raw: string,
  fallback: T = {} as T
): T {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) {
      return parsed as T;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

function parseStringArray(raw: string): string[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter((item): item is string => typeof item === "string");
  } catch {
    return [];
  }
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) {
    return 0;
  }
  return trimmed.split(/\s+/).length;
}

function ChecklistSection({ items }: { items: string[] }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
        Student Self-Checklist ({items.length})
      </h4>
      {items.length > 0 ? (
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-slate-500">
          No self-checklist items checked.
        </p>
      )}
    </div>
  );
}

function ReadingReviewBody({
  content,
  answers,
}: {
  content: ReadingContent;
  answers: Record<string, string>;
}) {
  const graded = gradeReadingSubmission(content.questions, answers);

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-semibold text-slate-900">
            Passage: {content.passageTitle}
          </h4>
          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-900">
            Auto Score: {graded.score} / {graded.maxScore}
          </span>
        </div>
        <details className="mt-2">
          <summary className="cursor-pointer text-xs font-medium text-indigo-600 hover:text-indigo-700">
            Show passage paragraphs
          </summary>
          <div className="mt-2 space-y-2 text-sm leading-relaxed text-slate-700">
            {content.passageParagraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </details>
      </div>

      <div className="space-y-3">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
          Questions &amp; Student Answers
        </h4>
        {content.questions.map((question, index) => {
          const result = graded.results[index];
          const studentAnswer = result?.userAnswer?.trim()
            ? result.userAnswer
            : "— (No answer)";

          return (
            <div
              key={question.id}
              className="rounded-xl border border-slate-200 bg-white p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-medium text-slate-900">
                  <span className="mr-1.5 font-semibold text-slate-500">
                    Q{index + 1}.
                  </span>
                  {question.prompt}
                </p>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    result?.isCorrect
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-rose-100 text-rose-800"
                  }`}
                >
                  {result?.isCorrect ? "Correct" : "Incorrect"}
                </span>
              </div>

              <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                <div className="rounded-lg bg-slate-50 px-3 py-2">
                  <span className="block text-xs font-medium text-slate-500">
                    Student Answer
                  </span>
                  <span className="font-medium text-slate-900">
                    {studentAnswer}
                  </span>
                </div>
                <div className="rounded-lg bg-slate-50 px-3 py-2">
                  <span className="block text-xs font-medium text-slate-500">
                    Accepted Answer(s)
                  </span>
                  <span className="font-medium text-slate-900">
                    {question.acceptedAnswers.join(" / ")}
                  </span>
                </div>
              </div>

              {question.explanation ? (
                <p className="mt-2 text-xs text-slate-600">
                  <span className="font-semibold">Explanation:</span>{" "}
                  {question.explanation}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function WritingReviewBody({
  content,
  answers,
  selfChecklist,
}: {
  content: WritingContent;
  answers: { text?: string };
  selfChecklist: string[];
}) {
  const essayText = typeof answers.text === "string" ? answers.text : "";
  const wordCount = countWords(essayText);

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
            {content.taskType === "TASK_1" ? "Writing Task 1" : "Writing Task 2"}
          </span>
          <span className="text-xs font-medium text-slate-600">
            Target: {content.minWords}+ words
          </span>
        </div>
        <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
          {content.prompt}
        </p>

        {content.dataTable ? (
          <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200 bg-white">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
              <thead className="bg-slate-100 text-slate-700">
                <tr>
                  {content.dataTable.headers.map((header) => (
                    <th key={header} className="px-3 py-2 font-semibold">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {content.dataTable.rows.map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    {row.map((cell, cellIndex) => (
                      <td key={cellIndex} className="px-3 py-2">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
            Student Essay
          </h4>
          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-800">
            Word count: {wordCount} / {content.minWords}
          </span>
        </div>
        {essayText.trim() ? (
          <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-900">
            {essayText}
          </p>
        ) : (
          <p className="mt-3 text-sm italic text-slate-500">
            — (No essay submitted)
          </p>
        )}
      </div>

      <ChecklistSection items={selfChecklist} />
    </div>
  );
}

function SpeakingReviewBody({
  content,
  answers,
  selfChecklist,
}: {
  content: SpeakingContent;
  answers: { notes?: string; audioDataUrl?: string | null };
  selfChecklist: string[];
}) {
  const notes = typeof answers.notes === "string" ? answers.notes : "";
  const audioDataUrl =
    typeof answers.audioDataUrl === "string" && answers.audioDataUrl.length > 0
      ? answers.audioDataUrl
      : null;

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <span className="text-xs font-semibold uppercase tracking-wider text-amber-700">
          Speaking Part {content.part}
        </span>
        <p className="mt-2 text-sm font-medium text-slate-900">
          {content.topicPrompt}
        </p>
        {content.bulletPoints.length > 0 ? (
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
            {content.bulletPoints.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        ) : null}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
          Audio Recording
        </h4>
        {audioDataUrl ? (
          <audio controls src={audioDataUrl} className="mt-2 w-full" />
        ) : (
          <p className="mt-2 text-sm italic text-slate-500">
            — (No audio recording submitted)
          </p>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
          Student Notes / Transcript
        </h4>
        {notes.trim() ? (
          <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-900">
            {notes}
          </p>
        ) : (
          <p className="mt-2 text-sm italic text-slate-500">
            — (No notes submitted)
          </p>
        )}
      </div>

      <ChecklistSection items={selfChecklist} />
    </div>
  );
}

export function ReviewModal({
  lesson,
  submission,
  onClose,
  onSaved,
}: ReviewModalProps) {
  const [bandValue, setBandValue] = useState<string>(
    submission.teacherBand !== null ? submission.teacherBand.toFixed(1) : ""
  );
  const [feedback, setFeedback] = useState<string>(
    submission.teacherFeedback ?? ""
  );
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const selfChecklist = parseStringArray(submission.selfChecklistJson);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setErrorMessage(null);

    const teacherBand = bandValue === "" ? null : Number(bandValue);

    try {
      const response = await fetch(`/api/teacher/submissions/${submission.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          teacherBand,
          teacherFeedback: feedback,
        }),
      });

      const data = (await response.json().catch(() => null)) as
        | { error?: string; submission?: ReviewSubmission }
        | null;

      if (!response.ok || !data?.submission) {
        setErrorMessage(data?.error || "Failed to save review.");
        return;
      }

      onSaved(data.submission);
      onClose();
    } catch {
      setErrorMessage("Network error while saving review.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-modal-title"
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Day {lesson.dayNumber} · {lesson.skill}
            </p>
            <h2
              id="review-modal-title"
              className="mt-0.5 text-lg font-bold text-slate-900"
            >
              {lesson.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close review modal"
            className="rounded-lg border border-slate-200 px-2.5 py-1 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            Close
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {lesson.skill === "READING" ? (
            <ReadingReviewBody
              content={parsePlainObject<ReadingContent>(lesson.contentJson, {
                passageTitle: lesson.title,
                passageParagraphs: [],
                questions: [],
              })}
              answers={parsePlainObject<Record<string, string>>(
                submission.answersJson
              )}
            />
          ) : null}

          {lesson.skill === "WRITING" ? (
            <WritingReviewBody
              content={parsePlainObject<WritingContent>(lesson.contentJson, {
                taskType: "TASK_2",
                prompt: "",
                minWords: 250,
                tips: [],
              })}
              answers={parsePlainObject<{ text?: string }>(
                submission.answersJson
              )}
              selfChecklist={selfChecklist}
            />
          ) : null}

          {lesson.skill === "SPEAKING" ? (
            <SpeakingReviewBody
              content={parsePlainObject<SpeakingContent>(lesson.contentJson, {
                part: 2,
                topicPrompt: "",
                bulletPoints: [],
                prepSeconds: 60,
                speakSeconds: 120,
                usefulVocab: [],
              })}
              answers={parsePlainObject<{
                notes?: string;
                audioDataUrl?: string | null;
              }>(submission.answersJson)}
              selfChecklist={selfChecklist}
            />
          ) : null}

          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-xl border border-indigo-100 bg-indigo-50/40 p-4"
          >
            <h3 className="text-sm font-semibold text-slate-900">
              Teacher Assessment
            </h3>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="teacher-band-select"
                  className="block text-xs font-medium text-slate-700"
                >
                  Band Score (1.0 – 9.0)
                </label>
                <select
                  id="teacher-band-select"
                  value={bandValue}
                  onChange={(event) => setBandValue(event.target.value)}
                  className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                  <option value="">Not graded</option>
                  {BAND_OPTIONS.map((band) => (
                    <option key={band} value={band}>
                      {band}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="teacher-feedback-input"
                  className="block text-xs font-medium text-slate-700"
                >
                  Teacher Feedback
                </label>
                <textarea
                  id="teacher-feedback-input"
                  rows={3}
                  value={feedback}
                  onChange={(event) => setFeedback(event.target.value)}
                  placeholder="Write constructive feedback for the student..."
                  className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>

            {errorMessage ? (
              <p
                role="alert"
                className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
              >
                {errorMessage}
              </p>
            ) : null}

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving ? "Saving..." : "Save Review"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
