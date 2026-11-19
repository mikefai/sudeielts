import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { SpeakingWorkspace } from "@/components/SpeakingWorkspace";
import type { SpeakingContent } from "@/types/ielts";

const sampleSpeakingContent: SpeakingContent = {
  part: 2,
  topicPrompt: "Describe a sustainable building or public space you admire.",
  bulletPoints: [
    "Where it is located",
    "What features make it sustainable",
    "Explain why you find this space impressive",
  ],
  prepSeconds: 60,
  speakSeconds: 120,
  usefulVocab: ["passive cooling", "natural daylighting", "carbon footprint"],
};

describe("SpeakingWorkspace", () => {
  const originalMediaDevices = navigator.mediaDevices;
  const originalMediaRecorder = globalThis.MediaRecorder;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    cleanup();
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      writable: true,
      value: originalMediaDevices,
    });
    if (originalMediaRecorder !== undefined) {
      globalThis.MediaRecorder = originalMediaRecorder;
    } else {
      // @ts-expect-error cleanup test stub
      delete globalThis.MediaRecorder;
    }
  });

  it("shows a fallback notice when navigator.mediaDevices is undefined and allows submitting notes + checklist", async () => {
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      writable: true,
      value: undefined,
    });

    const fetchMock = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        submission: {
          id: 1,
          dayNumber: 3,
          skill: "SPEAKING",
          durationSeconds: 0,
          status: "COMPLETED",
        },
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <SpeakingWorkspace
        dayNumber={3}
        title="Part 2 Cue Card: Sustainable Architecture"
        topic="Architecture"
        targetMinutes={10}
        content={sampleSpeakingContent}
      />
    );

    expect(
      screen.getByText("Describe a sustainable building or public space you admire.")
    ).toBeInTheDocument();
    expect(screen.getByText("Where it is located")).toBeInTheDocument();
    expect(screen.getByText("passive cooling")).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText(/microphone is unavailable/i)).toBeInTheDocument();
    });

    const notesInput = screen.getByRole("textbox", { name: /speaking notes/i });
    expect(notesInput).toBeEnabled();
    fireEvent.change(notesInput, {
      target: { value: "I would describe the Bosco Verticale in Milan." },
    });

    const firstCheckbox = screen.getAllByRole("checkbox")[0];
    fireEvent.click(firstCheckbox);

    const submitBtn = screen.getByRole("button", { name: /submit/i });
    expect(submitBtn).toBeEnabled();
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/submissions",
      expect.objectContaining({
        method: "POST",
        headers: { "Content-Type": "application/json" },
      })
    );

    const body = JSON.parse(fetchMock.mock.calls[0][1].body as string);
    expect(body).toEqual({
      dayNumber: 3,
      answers: {
        notes: "I would describe the Bosco Verticale in Milan.",
        audioDataUrl: null,
      },
      selfChecklist: [firstCheckbox.getAttribute("value") || firstCheckbox.id],
      durationSeconds: expect.any(Number),
    });

    await waitFor(() => {
      expect(screen.getByText(/submitted/i)).toBeInTheDocument();
    });
  });

  it("handles getUserMedia NotAllowedError gracefully and still submits typed notes + checklist", async () => {
    const getUserMediaMock = vi
      .fn()
      .mockRejectedValueOnce(
        Object.assign(new Error("Permission denied"), { name: "NotAllowedError" })
      );

    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      writable: true,
      value: { getUserMedia: getUserMediaMock },
    });

    globalThis.MediaRecorder = vi.fn() as unknown as typeof MediaRecorder;

    const fetchMock = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        submission: {
          id: 2,
          dayNumber: 6,
          skill: "SPEAKING",
          durationSeconds: 12,
          status: "COMPLETED",
        },
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <SpeakingWorkspace
        dayNumber={6}
        title="Part 2 Cue Card: Sustainable Architecture"
        topic="Architecture"
        targetMinutes={10}
        content={sampleSpeakingContent}
      />
    );

    const recordButton = screen.getByRole("button", { name: /start recording/i });
    fireEvent.click(recordButton);

    await waitFor(() => {
      expect(getUserMediaMock).toHaveBeenCalledWith({ audio: true });
      expect(screen.getByText(/microphone access was denied/i)).toBeInTheDocument();
    });

    const notesInput = screen.getByRole("textbox", { name: /speaking notes/i });
    expect(notesInput).toBeEnabled();
    fireEvent.change(notesInput, {
      target: { value: "Practiced aloud offline; focused on passive cooling." },
    });

    const checkboxes = screen.getAllByRole("checkbox");
    fireEvent.click(checkboxes[0]);
    fireEvent.click(checkboxes[2]);

    const submitBtn = screen.getByRole("button", { name: /submit/i });
    expect(submitBtn).toBeEnabled();
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    const body = JSON.parse(fetchMock.mock.calls[0][1].body as string);
    expect(body.dayNumber).toBe(6);
    expect(body.answers).toEqual({
      notes: "Practiced aloud offline; focused on passive cooling.",
      audioDataUrl: null,
    });
    expect(body.selfChecklist).toHaveLength(2);
  });

  it("records audio via MediaRecorder, converts Blob to base64 data URL, renders playback, and submits", async () => {
    const stopTrackMock = vi.fn();
    const getUserMediaMock = vi.fn().mockResolvedValueOnce({
      getTracks: () => [{ stop: stopTrackMock }],
    });

    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      writable: true,
      value: { getUserMedia: getUserMediaMock },
    });

    class MockMediaRecorder {
      mimeType = "audio/webm";
      state: "inactive" | "recording" = "inactive";
      ondataavailable: ((event: BlobEvent) => void) | null = null;
      onstop: (() => void) | null = null;

      start() {
        this.state = "recording";
      }

      stop() {
        this.state = "inactive";
        this.ondataavailable?.({
          data: new Blob(["fake-audio"], { type: "audio/webm" }),
        } as BlobEvent);
        this.onstop?.();
      }
    }

    globalThis.MediaRecorder =
      MockMediaRecorder as unknown as typeof MediaRecorder;

    const fetchMock = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        submission: {
          id: 3,
          dayNumber: 9,
          skill: "SPEAKING",
          durationSeconds: 5,
          status: "COMPLETED",
        },
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <SpeakingWorkspace
        dayNumber={9}
        title="Part 2 Recording Test"
        topic="Architecture"
        targetMinutes={10}
        content={sampleSpeakingContent}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /start recording/i }));

    const stopButton = await screen.findByRole("button", {
      name: /stop recording/i,
    });
    fireEvent.click(stopButton);

    await waitFor(() => {
      const audioEl = document.querySelector("audio");
      expect(audioEl).not.toBeNull();
      expect(audioEl?.getAttribute("src")).toMatch(/^data:audio\/webm;base64,/);
    });

    expect(stopTrackMock).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: /submit speaking/i }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    const body = JSON.parse(fetchMock.mock.calls[0][1].body as string);
    expect(body.answers.audioDataUrl).toMatch(/^data:audio\/webm;base64,/);
  });
});
