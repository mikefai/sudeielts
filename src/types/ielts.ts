export type Skill = "READING" | "WRITING" | "SPEAKING";

export interface ReadingQuestion {
  id: string;
  type: "tfng" | "mcq" | "fill";
  prompt: string;
  options?: string[];
  acceptedAnswers: string[];
  explanation: string;
}

export interface ReadingContent {
  passageTitle: string;
  passageParagraphs: string[];
  questions: ReadingQuestion[];
}

export interface WritingContent {
  taskType: "TASK_1" | "TASK_2";
  prompt: string;
  minWords: number;
  dataTable?: {
    headers: string[];
    rows: string[][];
  };
  tips: string[];
}

export interface SpeakingContent {
  part: 1 | 2 | 3;
  topicPrompt: string;
  bulletPoints: string[];
  prepSeconds: number;
  speakSeconds: number;
  usefulVocab: string[];
}

export type LessonContent = ReadingContent | WritingContent | SpeakingContent;

export interface DailyLessonSeed {
  dayNumber: number;
  weekNumber: number;
  skill: Skill;
  title: string;
  topic: string;
  targetMinutes: number;
  content: LessonContent;
}
