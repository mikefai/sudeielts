"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { parseChecklistJson, SelfChecklist } from "@/components/SelfChecklist";
import { SessionTimer } from "@/components/SessionTimer";
import type { WritingContent } from "@/types/ielts";

export interface InitialWritingSubmission {
  answersJson: string;
  selfChecklistJson: string;
  durationSeconds: number;
}

export interface WritingWorkspaceProps {
  dayNumber: number;
  title: string;
  topic: string;
  targetMinutes: number;
  content: WritingContent;
  initialSubmission?: InitialWritingSubmission | null;
}

function getWritingChecklistItems(taskType: WritingContent["taskType"]): string[] {
  return [
    taskType === "TASK_1"
      ? "Task Achievement: Included a clear overview, key trends, and accurate data comparisons"
      : "Task Response: Presented a clear position with relevant reasons and examples",
    "Coherence & Cohesion: Organized ideas into logical paragraphs with clear linking",
    "Lexical Resource: Used precise, varied academic vocabulary with minimal repetition",
    "Grammatical Range & Accuracy: Used a mix of complex structures with accurate grammar",
  ];
}

function parseInitialWritingText(answersJson?: string): string {
  if (!answersJson) {
    return "";
  }
  try {
    const parsed: unknown = JSON.parse(answersJson);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return "";
    }
    const record = parsed as Record<string, unknown>;
    if (typeof record.text === "string") {
      return record.text;
    }
    if (typeof record.essay === "string") {
      return record.essay;
    }
    return "";
  } catch {
    return "";
  }
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) {
    return 0;
  }
  return trimmed.split(/\s+/).length;
}

/**
 * Interactive IELTS Writing workspace with Task 1 data table support, live word counter,
 * self-check rubric, and session timer.
 */
export function WritingWorkspace({
  dayNumber,
  title,
  topic,
  targetMinutes,
  content,
  initialSubmission,
}: WritingWorkspaceProps) {
  const checklistItems = useMemo(
    () => getWritingChecklistItems(content.taskType),
    [content.taskType]
  );

  const [text, setText] = useState(() =>
    parseInitialWritingText(initialSubmission?.answersJson)
  );
  const [selfChecklist, setSelfChecklist] = useState<string[]>(() =>
    parseChecklistJson(initialSubmission?.selfChecklistJson)
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(Boolean(initialSubmission));
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const elapsedSecondsRef = useRef(0);
  const handleElapsedChange = useCallback((seconds: number) => {
    elapsedSecondsRef.current = seconds;
  }, []);

  const wordCount = countWords(text);
  const meetsMinWords = wordCount >= content.minWords;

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
          answers: { text },
          selfChecklist,
          durationSeconds: elapsedSecondsRef.current,
        }),
      });

      const data = (await response.json().catch(() => null)) as
        | { error?: string }
        | null;

      if (!response.ok) {
        setErrorMessage(data?.error || "Failed to save your writing response.");
        return;
      }

      setIsSubmitted(true);
    } catch {
      setErrorMessage("Network error while submitting your essay. Please try again.");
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
            <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-800 ring-1 ring-inset ring-indigo-600/20">
              Writing · Day {dayNumber}
            </span>
            <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
              {content.taskType === "TASK_1" ? "Task 1" : "Task 2"}
            </span>
            <span className="text-xs font-medium text-slate-500">
              Topic: {topic} · Target {targetMinutes} min · {content.minWords}+ words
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

      {/* Submission Status Banner */}
      {isSubmitted && (
        <div
          role="status"
          className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-950"
        >
          Submitted! Your writing response is saved for teacher review. You can continue editing and re-submit at any time.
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left Pane: Prompt, Data Table, Coaching Tips */}
        <section
          aria-label="Writing prompt and guidance"
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs lg:col-span-5"
        >
          <div className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
              {content.taskType === "TASK_1"
                ? "Academic Task 1 Prompt"
                : "Academic Task 2 Prompt"}
            </span>
            <p className="text-[15px] leading-relaxed text-slate-800">
              {content.prompt}
            </p>
          </div>

          {content.dataTable && (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs sm:text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    {content.dataTable.headers.map((header, idx) => (
                      <th
                        key={idx}
                        scope="col"
                        className="px-3.5 py-2.5 font-semibold text-slate-800"
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {content.dataTable.rows.map((row, rowIdx) => (
                    <tr key={rowIdx} className="hover:bg-slate-50/70">
                      {row.map((cell, cellIdx) => (
                        <td
                          key={cellIdx}
                          className={`px-3.5 py-2 text-slate-700 ${
                            cellIdx === 0 ? "font-medium text-slate-900" : "tabular-nums"
                          }`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {content.tips.length > 0 && (
            <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-indigo-900">
                Band 7+ Strategy Tips
              </h2>
              <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-700 sm:text-sm">
                {content.tips.map((tip, idx) => (
                  <li key={idx}>{tip}</li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* Right Pane: Editor, Word Counter, SelfChecklist, Submit */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 lg:col-span-7"
          aria-label="Writing response form"
        >
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="writing-response-editor"
                className="text-sm font-semibold text-slate-900"
              >
                Your Response
              </label>

              <div className="flex items-center gap-2">
                <span
                  aria-live="polite"
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums ${
                    meetsMinWords
                      ? "bg-emerald-50 text-emerald-800 ring-1 ring-inset ring-emerald-600/20"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {wordCount} {wordCount === 1 ? "word" : "words"} / {content.minWords}+ target
                </span>
              </div>
            </div>

            <textarea
              id="writing-response-editor"
              rows={14}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={`Write at least ${content.minWords} words here...`}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-[15px] leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <SelfChecklist
            title="Writing Self-Check (4 IELTS Criteria)"
            items={checklistItems}
            selected={selfChecklist}
            onChange={setSelfChecklist}
            accent="indigo"
          />

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
            <span className="text-xs font-medium text-slate-500">
              {meetsMinWords
                ? "Word count target reached."
                : `${Math.max(0, content.minWords - wordCount)} more words to reach target.`}
            </span>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              {isSubmitting
                ? "Submitting..."
                : isSubmitted
                ? "Update Submission"
                : "Submit Writing"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
