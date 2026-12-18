"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { parseChecklistJson, SelfChecklist } from "@/components/SelfChecklist";
import { SessionTimer } from "@/components/SessionTimer";
import type { SpeakingContent } from "@/types/ielts";

export interface InitialSpeakingSubmission {
  answersJson: string;
  selfChecklistJson: string;
  durationSeconds: number;
}

export interface SpeakingWorkspaceProps {
  dayNumber: number;
  title: string;
  topic: string;
  targetMinutes: number;
  content: SpeakingContent;
  initialSubmission?: InitialSpeakingSubmission | null;
}

const SPEAKING_CHECKLIST_ITEMS = [
  "Fluency & Coherence: Spoke smoothly with natural pacing and clear connectors",
  "Lexical Resource: Used topic-specific vocabulary and natural collocations",
  "Grammatical Range & Accuracy: Varied sentence structures and tenses accurately",
  "Pronunciation: Articulated words clearly with natural stress and intonation",
];

function parseInitialSpeakingAnswers(answersJson?: string): {
  notes: string;
  audioDataUrl: string | null;
} {
  if (!answersJson) {
    return { notes: "", audioDataUrl: null };
  }
  try {
    const parsed: unknown = JSON.parse(answersJson);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return { notes: "", audioDataUrl: null };
    }
    const record = parsed as Record<string, unknown>;
    return {
      notes: typeof record.notes === "string" ? record.notes : "",
      audioDataUrl:
        typeof record.audioDataUrl === "string" ? record.audioDataUrl : null,
    };
  } catch {
    return { notes: "", audioDataUrl: null };
  }
}

const emptySubscribe = () => () => {};

function getClientMicSupport(): boolean {
  return (
    typeof navigator !== "undefined" &&
    Boolean(navigator.mediaDevices) &&
    typeof navigator.mediaDevices.getUserMedia === "function" &&
    typeof MediaRecorder !== "undefined"
  );
}

function formatDurationSeconds(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function getMicErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    if (error.name === "NotAllowedError" || error.name === "PermissionDeniedError") {
      return "Microphone access was denied. You can enable microphone permissions in your browser or use the speaking notes box below to submit.";
    }
    if (error.name === "NotFoundError" || error.name === "DevicesNotFoundError") {
      return "No microphone was found on this device. You can use the speaking notes box below to submit.";
    }
  }
  return "Microphone recording could not start. You can use the speaking notes box below to submit.";
}

/**
 * Interactive IELTS Speaking workspace with cue card prompts, useful vocabulary,
 * MediaRecorder audio capture with graceful fallback, and self-check rubric.
 */
export function SpeakingWorkspace({
  dayNumber,
  title,
  topic,
  targetMinutes,
  content,
  initialSubmission,
}: SpeakingWorkspaceProps) {
  const initialAnswers = parseInitialSpeakingAnswers(
    initialSubmission?.answersJson
  );

  const [notes, setNotes] = useState(initialAnswers.notes);
  const [audioDataUrl, setAudioDataUrl] = useState<string | null>(
    initialAnswers.audioDataUrl
  );
  const [selfChecklist, setSelfChecklist] = useState<string[]>(() =>
    parseChecklistJson(initialSubmission?.selfChecklistJson)
  );
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const micSupported = useSyncExternalStore(
    emptySubscribe,
    getClientMicSupport,
    () => true
  );
  const [micError, setMicError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(Boolean(initialSubmission));
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const elapsedSecondsRef = useRef(0);
  const handleElapsedChange = useCallback((seconds: number) => {
    elapsedSecondsRef.current = seconds;
  }, []);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    if (!isRecording) {
      return;
    }
    const intervalId = window.setInterval(() => {
      setRecordingSeconds((prev) => prev + 1);
    }, 1000);
    return () => {
      window.clearInterval(intervalId);
    };
  }, [isRecording]);

  useEffect(() => {
    return () => {
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== "inactive"
      ) {
        mediaRecorderRef.current.stop();
      }
      if (mediaStreamRef.current) {
        for (const track of mediaStreamRef.current.getTracks()) {
          track.stop();
        }
      }
    };
  }, []);

  const stopStreamTracks = () => {
    if (mediaStreamRef.current) {
      for (const track of mediaStreamRef.current.getTracks()) {
        track.stop();
      }
      mediaStreamRef.current = null;
    }
  };

  const effectiveMicError =
    micError ??
    (!micSupported
      ? "Microphone is unavailable in this browser or context. You can still type your speaking notes below and submit."
      : null);

  const handleStartRecording = async () => {
    if (!getClientMicSupport()) {
      setMicError(
        "Microphone is unavailable in this browser or context. You can still type your speaking notes below and submit."
      );
      return;
    }

    setMicError(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      audioChunksRef.current = [];

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        stopStreamTracks();
        setIsRecording(false);

        const mimeType = recorder.mimeType || "audio/webm";
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        if (blob.size === 0) {
          return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === "string") {
            setAudioDataUrl(reader.result);
          }
        };
        reader.onerror = () => {
          setMicError(
            "Recorded audio could not be encoded. You can still type your speaking notes below and submit."
          );
        };
        reader.readAsDataURL(blob);
      };

      setRecordingSeconds(0);
      recorder.start();
      setIsRecording(true);
    } catch (error) {
      stopStreamTracks();
      setIsRecording(false);
      setMicError(getMicErrorMessage(error));
    }
  };

  const handleStopRecording = () => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      recorder.stop();
    } else {
      stopStreamTracks();
      setIsRecording(false);
    }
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
          answers: {
            notes,
            audioDataUrl,
          },
          selfChecklist,
          durationSeconds: elapsedSecondsRef.current,
        }),
      });

      const data = (await response.json().catch(() => null)) as
        | { error?: string }
        | null;

      if (!response.ok) {
        setErrorMessage(data?.error || "Failed to save your speaking submission.");
        return;
      }

      setIsSubmitted(true);
    } catch {
      setErrorMessage(
        "Network error while submitting your speaking response. Please try again."
      );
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
            <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-inset ring-amber-600/20">
              Speaking · Day {dayNumber}
            </span>
            <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
              Part {content.part}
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

      {/* Submission Status Banner */}
      {isSubmitted && (
        <div
          role="status"
          className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-950"
        >
          Submitted! Your speaking response is saved for teacher review. You can update your notes or re-record anytime.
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
        {/* Left Pane: Cue Card, Timing Cues, Useful Vocab */}
        <section
          aria-label="Speaking prompt and vocabulary"
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs lg:col-span-5"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900 ring-1 ring-inset ring-amber-600/20">
              Prep cue: {formatDurationSeconds(content.prepSeconds)}
            </span>
            <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-800">
              Speak cue: {formatDurationSeconds(content.speakSeconds)}
            </span>
          </div>

          <div className="space-y-2.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-700">
              Part {content.part} Prompt
            </span>
            <p className="text-[15px] font-medium leading-relaxed text-slate-900">
              {content.topicPrompt}
            </p>
          </div>

          {content.bulletPoints.length > 0 && (
            <div className="rounded-xl border border-amber-100 bg-amber-50/50 p-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-amber-900">
                {content.part === 2 ? "You should say:" : "Questions to cover:"}
              </h2>
              <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-sm leading-relaxed text-slate-800">
                {content.bulletPoints.map((point, idx) => (
                  <li key={idx}>{point}</li>
                ))}
              </ul>
            </div>
          )}

          {content.usefulVocab.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                Useful Vocabulary
              </h2>
              <div className="flex flex-wrap gap-2">
                {content.usefulVocab.map((phrase) => (
                  <span
                    key={phrase}
                    className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-800"
                  >
                    {phrase}
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Right Pane: Audio Recorder, Fallback Notes, SelfChecklist, Submit */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 lg:col-span-7"
          aria-label="Speaking response form"
        >
          {/* Audio Recorder Card */}
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Voice Recording
                </h2>
                <p className="text-xs text-slate-500">
                  Record your response directly in the browser for teacher playback.
                </p>
              </div>

              <div className="flex items-center gap-2">
                {isRecording && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 tabular-nums ring-1 ring-inset ring-rose-600/20">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-rose-600" />
                    REC {formatDurationSeconds(recordingSeconds)}
                  </span>
                )}

                {!isRecording ? (
                  <button
                    type="button"
                    onClick={handleStartRecording}
                    disabled={!micSupported}
                    className="inline-flex items-center justify-center rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
                  >
                    {audioDataUrl ? "Re-record Audio" : "Start Recording"}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleStopRecording}
                    className="inline-flex items-center justify-center rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
                  >
                    Stop Recording
                  </button>
                )}
              </div>
            </div>

            {effectiveMicError && (
              <div
                role="status"
                className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium leading-relaxed text-amber-950"
              >
                {effectiveMicError}
              </div>
            )}

            {audioDataUrl && (
              <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-700">
                    Recorded Audio Preview
                  </span>
                  <button
                    type="button"
                    onClick={() => setAudioDataUrl(null)}
                    className="text-xs font-medium text-slate-600 hover:text-rose-700"
                  >
                    Remove recording
                  </button>
                </div>
                <audio controls src={audioDataUrl} className="w-full" />
              </div>
            )}
          </div>

          {/* Notes / Transcript Fallback Box */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <label
              htmlFor="speaking-notes"
              className="block text-sm font-semibold text-slate-900"
            >
              Speaking Notes &amp; Outline
            </label>
            <p className="mt-0.5 text-xs text-slate-500">
              Jot down your cue card keywords, or type a written summary if you cannot record audio right now.
            </p>
            <textarea
              id="speaking-notes"
              rows={6}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Write your speaking bullet notes or transcript here..."
              className="mt-2.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            />
          </div>

          <SelfChecklist
            title="Speaking Self-Check (4 IELTS Criteria)"
            items={SPEAKING_CHECKLIST_ITEMS}
            selected={selfChecklist}
            onChange={setSelfChecklist}
            accent="amber"
          />

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
            <span className="text-xs font-medium text-slate-500">
              {audioDataUrl
                ? "Audio recording attached."
                : "No audio attached — notes and checklist will still be saved."}
            </span>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
            >
              {isSubmitting
                ? "Submitting..."
                : isSubmitted
                ? "Update Submission"
                : "Submit Speaking"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
