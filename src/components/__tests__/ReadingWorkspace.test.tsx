import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { ReadingWorkspace } from "@/components/ReadingWorkspace";
import type { ReadingContent } from "@/types/ielts";

const sampleReadingContent: ReadingContent = {
  passageTitle: "Cooling the Concrete Canyon",
  passageParagraphs: [
    "Urban areas absorb solar radiation and remain warmer at night.",
    "High-albedo cool roofs reflect sunlight to lower rooftop temperatures.",
  ],
  questions: [
    {
      id: "q1",
      type: "tfng",
      prompt: "Cities can stay warmer at night than rural areas.",
      options: ["TRUE", "FALSE", "NOT GIVEN"],
      acceptedAnswers: ["TRUE"],
      explanation: "Paragraph 1 confirms cities remain warmer at night.",
    },
    {
      id: "q2",
      type: "mcq",
      prompt: "How do cool roofs help?",
      options: [
        "A. They increase rooftop humidity.",
        "B. They reflect sunlight away from roofs.",
      ],
      acceptedAnswers: ["B"],
      explanation: "Paragraph 2 states cool roofs reflect sunlight.",
    },
    {
      id: "q3",
      type: "fill",
      prompt: "Cities absorb solar ________ during the day.",
      acceptedAnswers: ["radiation"],
      explanation: "Paragraph 1 mentions solar radiation.",
    },
  ],
};

describe("ReadingWorkspace", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("renders passage and questions, submits answers, and displays score banner and explanations", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        submission: {
          id: 1,
          dayNumber: 1,
          skill: "READING",
          durationSeconds: 0,
          autoScore: 3,
          autoMaxScore: 3,
          status: "COMPLETED",
        },
        gradingResult: {
          score: 3,
          maxScore: 3,
          results: [
            {
              questionId: "q1",
              userAnswer: "TRUE",
              acceptedAnswers: ["TRUE"],
              isCorrect: true,
              explanation: "Paragraph 1 confirms cities remain warmer at night.",
            },
            {
              questionId: "q2",
              userAnswer: "B",
              acceptedAnswers: ["B"],
              isCorrect: true,
              explanation: "Paragraph 2 states cool roofs reflect sunlight.",
            },
            {
              questionId: "q3",
              userAnswer: "radiation",
              acceptedAnswers: ["radiation"],
              isCorrect: true,
              explanation: "Paragraph 1 mentions solar radiation.",
            },
          ],
        },
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <ReadingWorkspace
        dayNumber={1}
        title="True / False / Not Given: Urban Microclimates"
        topic="Environmental Architecture"
        targetMinutes={12}
        content={sampleReadingContent}
      />
    );

    // Passage and timer visible
    expect(screen.getByText("Cooling the Concrete Canyon")).toBeInTheDocument();
    expect(
      screen.getByText("Urban areas absorb solar radiation and remain warmer at night.")
    ).toBeInTheDocument();
    expect(screen.getByText("12:00")).toBeInTheDocument();

    // Fill answers for tfng, mcq, fill
    fireEvent.click(screen.getByRole("radio", { name: "TRUE" }));
    fireEvent.click(
      screen.getByRole("radio", { name: /B\. They reflect sunlight away from roofs\./i })
    );
    fireEvent.change(screen.getByRole("textbox", { name: /question 3/i }), {
      target: { value: "radiation" },
    });

    // Submit
    fireEvent.click(screen.getByRole("button", { name: /submit answers/i }));

    await waitFor(() => {
      expect(screen.getByText(/3 \/ 3/)).toBeInTheDocument();
    });

    // Verify fetch payload
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/submissions",
      expect.objectContaining({
        method: "POST",
        headers: { "Content-Type": "application/json" },
      })
    );
    const body = JSON.parse(fetchMock.mock.calls[0][1].body as string);
    expect(body).toEqual({
      dayNumber: 1,
      answers: {
        q1: "TRUE",
        q2: "B",
        q3: "radiation",
      },
      durationSeconds: expect.any(Number),
    });

    // Verify per-question explanations render
    expect(
      screen.getByText("Paragraph 1 confirms cities remain warmer at night.")
    ).toBeInTheDocument();
    expect(
      screen.getByText("Paragraph 2 states cool roofs reflect sunlight.")
    ).toBeInTheDocument();
    expect(
      screen.getByText("Paragraph 1 mentions solar radiation.")
    ).toBeInTheDocument();
  });

  it("displays 2 / 2 score banner when a 2-question reading set is submitted", async () => {
    const twoQuestionContent: ReadingContent = {
      ...sampleReadingContent,
      questions: sampleReadingContent.questions.slice(0, 2),
    };

    const fetchMock = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        submission: {
          id: 2,
          dayNumber: 4,
          skill: "READING",
          durationSeconds: 15,
          autoScore: 2,
          autoMaxScore: 2,
          status: "COMPLETED",
        },
        gradingResult: {
          score: 2,
          maxScore: 2,
          results: [
            {
              questionId: "q1",
              userAnswer: "TRUE",
              acceptedAnswers: ["TRUE"],
              isCorrect: true,
              explanation: "Paragraph 1 confirms cities remain warmer at night.",
            },
            {
              questionId: "q2",
              userAnswer: "B",
              acceptedAnswers: ["B"],
              isCorrect: true,
              explanation: "Paragraph 2 states cool roofs reflect sunlight.",
            },
          ],
        },
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <ReadingWorkspace
        dayNumber={4}
        title="Urban Reading"
        topic="Architecture"
        targetMinutes={10}
        content={twoQuestionContent}
      />
    );

    fireEvent.click(screen.getByRole("radio", { name: "TRUE" }));
    fireEvent.click(
      screen.getByRole("radio", { name: /B\. They reflect sunlight away from roofs\./i })
    );
    fireEvent.click(screen.getByRole("button", { name: /submit answers/i }));

    await waitFor(() => {
      expect(screen.getByText(/2 \/ 2/)).toBeInTheDocument();
    });
  });

  it("tracks elapsed seconds with pause/resume and includes durationSeconds on submit", async () => {
    vi.useFakeTimers();

    const fetchMock = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        submission: {
          id: 3,
          dayNumber: 1,
          skill: "READING",
          durationSeconds: 3,
          autoScore: 1,
          autoMaxScore: 3,
          status: "COMPLETED",
        },
        gradingResult: {
          score: 1,
          maxScore: 3,
          results: sampleReadingContent.questions.map((q) => ({
            questionId: q.id,
            userAnswer: q.id === "q1" ? "TRUE" : "",
            acceptedAnswers: q.acceptedAnswers,
            isCorrect: q.id === "q1",
            explanation: q.explanation,
          })),
        },
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <ReadingWorkspace
        dayNumber={1}
        title="Timer Test"
        topic="Architecture"
        targetMinutes={1}
        content={sampleReadingContent}
      />
    );

    expect(screen.getByText("01:00")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByText("00:57")).toBeInTheDocument();

    // Pause timer and advance time — countdown should not move
    fireEvent.click(screen.getByRole("button", { name: /pause/i }));
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.getByText("00:57")).toBeInTheDocument();

    // Resume timer
    fireEvent.click(screen.getByRole("button", { name: /resume/i }));
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByText("00:55")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("radio", { name: "TRUE" }));
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /submit answers/i }));
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const body = JSON.parse(fetchMock.mock.calls[0][1].body as string);
    expect(body.durationSeconds).toBe(5);
  });

  it("pre-fills answers and previous score when initialSubmission is provided", () => {
    render(
      <ReadingWorkspace
        dayNumber={1}
        title="Previous Attempt"
        topic="Architecture"
        targetMinutes={12}
        content={sampleReadingContent}
        initialSubmission={{
          answersJson: JSON.stringify({ q1: "TRUE", q2: "A", q3: "radiation" }),
          autoScore: 2,
          autoMaxScore: 3,
          durationSeconds: 320,
        }}
      />
    );

    expect(screen.getByText(/2 \/ 3/)).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "TRUE" })).toBeChecked();
    expect(screen.getByRole("textbox", { name: /question 3/i })).toHaveValue("radiation");
    expect(
      screen.getByText("Paragraph 1 confirms cities remain warmer at night.")
    ).toBeInTheDocument();
  });
});
