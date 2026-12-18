import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SessionTimer } from "@/components/SessionTimer";

describe("SessionTimer", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("restores saved elapsed time and continues from it", () => {
    vi.useFakeTimers();
    const onElapsedChange = vi.fn();
    render(
      <SessionTimer
        targetMinutes={10}
        initialElapsedSeconds={60}
        onElapsedChange={onElapsedChange}
      />
    );

    expect(screen.getByText("09:00")).toBeInTheDocument();
    expect(onElapsedChange).toHaveBeenLastCalledWith(60);

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(screen.getByText("08:59")).toBeInTheDocument();
    expect(onElapsedChange).toHaveBeenLastCalledWith(61);
  });
});
