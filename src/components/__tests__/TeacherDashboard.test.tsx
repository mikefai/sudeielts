import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { TeacherDashboard } from "@/components/TeacherDashboard";
import type { ReadingContent, SpeakingContent, WritingContent } from "@/types/ielts";

const mockRefresh = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    refresh: mockRefresh,
  }),
}));

const readingContent: ReadingContent = {
  passageTitle: "Urban Microclimates",
  passageParagraphs: ["Green roofs help cool cities during summer."],
  questions: [
    {
      id: "q1",
      type: "tfng",
      prompt: "Green roofs can reduce urban summer temperatures.",
      options: ["TRUE", "FALSE", "NOT GIVEN"],
      acceptedAnswers: ["TRUE"],
      explanation: "Paragraph 1 states green roofs help cool cities.",
    },
    {
      id: "q2",
      type: "fill",
      prompt: "What season is mentioned in the passage?",
      acceptedAnswers: ["summer"],
      explanation: "The passage specifically mentions summer.",
    },
  ],
};

const writingContent: WritingContent = {
  taskType: "TASK_2",
  prompt: "Some people believe public transport should be free. Discuss both views.",
  minWords: 250,
  tips: ["Address both views clearly."],
};

const speakingContent: SpeakingContent = {
  part: 2,
  topicPrompt: "Describe a useful skill you learned recently.",
  bulletPoints: ["What the skill is", "How you learned it"],
  prepSeconds: 60,
  speakSeconds: 120,
  usefulVocab: ["hands-on", "persistence"],
};

const mockLessons = [
  {
    dayNumber: 1,
    weekNumber: 1,
    skill: "READING",
    title: "Urban Microclimates",
    topic: "Environment",
    targetMinutes: 20,
    contentJson: JSON.stringify(readingContent),
  },
  {
    dayNumber: 2,
    weekNumber: 1,
    skill: "WRITING",
    title: "Free Public Transport Essay",
    topic: "Society",
    targetMinutes: 40,
    contentJson: JSON.stringify(writingContent),
  },
  {
    dayNumber: 3,
    weekNumber: 1,
    skill: "SPEAKING",
    title: "Learning a New Skill",
    topic: "Personal",
    targetMinutes: 15,
    contentJson: JSON.stringify(speakingContent),
  },
];

const mockSubmissions = [
  {
    id: 101,
    dayNumber: 1,
    skill: "READING",
    answersJson: JSON.stringify({ q1: "TRUE", q2: "" }),
    selfChecklistJson: "[]",
    durationSeconds: 720,
    autoScore: 1,
    autoMaxScore: 2,
    teacherBand: null,
    teacherFeedback: null,
    status: "COMPLETED",
  },
  {
    id: 102,
    dayNumber: 2,
    skill: "WRITING",
    answersJson: JSON.stringify({
      text: "Making public transport free could reduce traffic congestion in major cities.",
    }),
    selfChecklistJson: JSON.stringify(["Answered all parts of the prompt"]),
    durationSeconds: 1500,
    autoScore: null,
    autoMaxScore: null,
    teacherBand: null,
    teacherFeedback: null,
    status: "COMPLETED",
  },
  {
    id: 103,
    dayNumber: 3,
    skill: "SPEAKING",
    answersJson: JSON.stringify({
      notes: "I learned how to bake sourdough bread over the weekend.",
      audioDataUrl: "data:audio/webm;base64,AAAA",
    }),
    selfChecklistJson: JSON.stringify(["Spoke for the full target time"]),
    durationSeconds: 300,
    autoScore: null,
    autoMaxScore: null,
    teacherBand: null,
    teacherFeedback: null,
    status: "COMPLETED",
  },
];

describe("TeacherDashboard", () => {
  beforeEach(() => {
    mockRefresh.mockReset();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("reviews a Writing submission, saves Band 7.0 + feedback, and updates row to REVIEWED", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        submission: {
          ...mockSubmissions[1],
          teacherBand: 7.0,
          teacherFeedback: "Clear structure.",
          status: "REVIEWED",
        },
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <TeacherDashboard
        lessons={mockLessons}
        submissions={mockSubmissions}
        studentName="Sude"
      />
    );

    const day2Row = screen.getByRole("row", {
      name: /Day 2.*Free Public Transport Essay/i,
    });
    const reviewBtn = within(day2Row).getByRole("button", { name: /Review/i });
    fireEvent.click(reviewBtn);

    const dialog = screen.getByRole("dialog");
    expect(
      within(dialog).getByText(
        "Some people believe public transport should be free. Discuss both views."
      )
    ).toBeInTheDocument();
    expect(
      within(dialog).getByText(
        "Making public transport free could reduce traffic congestion in major cities."
      )
    ).toBeInTheDocument();

    const bandSelect = within(dialog).getByLabelText(/Band Score/i);
    fireEvent.change(bandSelect, { target: { value: "7.0" } });

    const feedbackInput = within(dialog).getByLabelText(/Teacher Feedback/i);
    fireEvent.change(feedbackInput, { target: { value: "Clear structure." } });

    const saveBtn = within(dialog).getByRole("button", { name: /Save Review/i });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/teacher/submissions/102",
        expect.objectContaining({
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            teacherBand: 7,
            teacherFeedback: "Clear structure.",
          }),
        })
      );
    });

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    const updatedDay2Row = screen.getByRole("row", {
      name: /Day 2.*Free Public Transport Essay/i,
    });
    expect(within(updatedDay2Row).getByText(/REVIEWED/i)).toBeInTheDocument();
    expect(within(updatedDay2Row).getByText(/7\.0/)).toBeInTheDocument();
  });

  it("displays every Reading question prompt and student answer in ReviewModal", () => {
    render(
      <TeacherDashboard
        lessons={mockLessons}
        submissions={mockSubmissions}
        studentName="Sude"
      />
    );

    const day1Row = screen.getByRole("row", {
      name: /Day 1.*Urban Microclimates/i,
    });
    fireEvent.click(within(day1Row).getByRole("button", { name: /Review/i }));

    const dialog = screen.getByRole("dialog");
    expect(
      within(dialog).getByText("Green roofs can reduce urban summer temperatures.")
    ).toBeInTheDocument();
    expect(within(dialog).getAllByText("TRUE")).toHaveLength(2);
    expect(
      within(dialog).getByText("What season is mentioned in the passage?")
    ).toBeInTheDocument();
    expect(within(dialog).getByText(/No answer/i)).toBeInTheDocument();
  });

  it("displays Speaking prompt, bullet points, audio player, and notes in ReviewModal", () => {
    render(
      <TeacherDashboard
        lessons={mockLessons}
        submissions={mockSubmissions}
        studentName="Sude"
      />
    );

    const day3Row = screen.getByRole("row", {
      name: /Day 3.*Learning a New Skill/i,
    });
    fireEvent.click(within(day3Row).getByRole("button", { name: /Review/i }));

    const dialog = screen.getByRole("dialog");
    expect(
      within(dialog).getByText("Describe a useful skill you learned recently.")
    ).toBeInTheDocument();
    expect(within(dialog).getByText("What the skill is")).toBeInTheDocument();
    expect(
      within(dialog).getByText(
        "I learned how to bake sourdough bread over the weekend."
      )
    ).toBeInTheDocument();
    const audioEl = dialog.querySelector("audio");
    expect(audioEl).not.toBeNull();
    expect(audioEl?.getAttribute("src")).toBe("data:audio/webm;base64,AAAA");
  });
});
