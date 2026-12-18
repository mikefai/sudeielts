"use client";

import { useEffect, useRef, useState } from "react";

export interface SessionTimerProps {
  targetMinutes: number;
  initialElapsedSeconds?: number;
  onElapsedChange?: (seconds: number) => void;
}

function formatMMSS(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

/**
 * Pausable session countdown timer displaying MM:SS remaining while reporting elapsed seconds.
 */
export function SessionTimer({
  targetMinutes,
  initialElapsedSeconds = 0,
  onElapsedChange,
}: SessionTimerProps) {
  const [elapsedSeconds, setElapsedSeconds] = useState(() =>
    Math.max(0, Math.floor(initialElapsedSeconds))
  );
  const [isPaused, setIsPaused] = useState(false);

  const onElapsedChangeRef = useRef(onElapsedChange);
  useEffect(() => {
    onElapsedChangeRef.current = onElapsedChange;
  }, [onElapsedChange]);

  useEffect(() => {
    onElapsedChangeRef.current?.(elapsedSeconds);
  }, [elapsedSeconds]);

  useEffect(() => {
    if (isPaused) {
      return;
    }
    const intervalId = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [isPaused]);

  const targetSeconds = Math.max(0, Math.round(targetMinutes * 60));
  const remainingSeconds = Math.max(0, targetSeconds - elapsedSeconds);
  const isOvertime = elapsedSeconds > targetSeconds;
  const isLowTime = !isOvertime && remainingSeconds <= 60 && targetSeconds > 60;

  return (
    <div
      className={`inline-flex items-center gap-3 rounded-xl border px-3.5 py-2 shadow-2xs ${
        isOvertime
          ? "border-amber-300 bg-amber-50 text-amber-900"
          : isLowTime
          ? "border-rose-200 bg-rose-50 text-rose-900"
          : "border-slate-200 bg-white text-slate-900"
      }`}
    >
      <div className="flex flex-col">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          {isPaused ? "Paused" : isOvertime ? "Time Up" : "Time Left"}
        </span>
        <span
          className="font-mono text-lg font-bold leading-tight tabular-nums"
          aria-live="off"
        >
          {formatMMSS(remainingSeconds)}
        </span>
      </div>

      {isOvertime && (
        <span className="font-mono text-xs font-medium text-amber-800 tabular-nums">
          +{formatMMSS(elapsedSeconds - targetSeconds)}
        </span>
      )}

      <button
        type="button"
        onClick={() => setIsPaused((prev) => !prev)}
        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
      >
        {isPaused ? "Resume" : "Pause"}
      </button>
    </div>
  );
}
