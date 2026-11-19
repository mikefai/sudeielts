# IELTS Academic Daily Prep Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a full-stack Next.js + SQLite web application that assigns one IELTS Academic skill per day (Reading, Writing, or Speaking — skipping Listening) in 10–15 minute sessions over a 28-day cycle, with student progress tracking and a passcode-protected teacher review dashboard.

**Architecture:** Next.js App Router with TypeScript and Tailwind CSS serves both the student daily workspace (`/`, `/day/[dayNumber]`) and the teacher tracking dashboard (`/teacher`). Prisma ORM backed by SQLite stores the 28 pre-seeded `DailyLesson` records and student `Submission` records, while API route handlers validate inputs, auto-grade Reading responses, and enforce HMAC-signed HTTP-only cookie authentication on `/api/teacher/*`.

**Tech Stack:** Next.js (App Router), React, TypeScript, Tailwind CSS, Prisma ORM, SQLite, Vitest, React Testing Library.

**Spec:** `docs/superpowers/specs/2026-11-19-ielts-academic-daily-prep-design.md`

## Global Constraints

- Node.js >= 20, TypeScript strict mode (`"strict": true`).
- Next.js App Router (`src/app/**`), Tailwind CSS v4.
- All 28 days must be pre-seeded and deterministic; no external AI API keys required.
- Reading auto-grading must normalize whitespace and casing for fill-in-the-blank answers and never crash on partial/empty submissions.
- Teacher endpoints (`/api/teacher/**`) must return `401 Unauthorized` when the teacher session cookie is missing or invalid.
- Speaking workspace must gracefully degrade to text-notes mode if `navigator.mediaDevices` / `MediaRecorder` is unavailable or microphone permission is denied.

## Review Focus

- **Partial or messy Reading answers:** Student submits extra spaces, mixed casing, or leaves questions blank → `gradeReadingSubmission` normalizes whitespace/casing, matches accepted variants, and scores blanks as `0` without throwing (pinned in Task 3).
- **Out-of-range or non-numeric `dayNumber`:** Requesting `/day/0`, `/day/29`, or `/api/submissions` with `dayNumber: 99` → API returns `400 Bad Request` and page calls `notFound()` (pinned in Task 5).
- **Re-submitting an already completed day:** Student double-clicks Submit or retries Day N → `/api/submissions` upserts by `(studentId, dayNumber)` without raising a Prisma unique-constraint error (pinned in Task 5).
- **Unauthorized teacher access or invalid band score:** Calling `/api/teacher/**` without cookie returns `401`; submitting `teacherBand: 6.3` or `10.0` returns `400` (pinned in Task 6).
- **Missing microphone / denied permission in Speaking:** Browser lacks `MediaRecorder` or denies `getUserMedia` → `SpeakingWorkspace` catches the error, displays a fallback notice, and lets the student submit typed notes + rubric (pinned in Task 9).

---

## File Structure

- `package.json`, `tsconfig.json`, `vitest.config.ts`, `vitest.setup.ts`, `.env.example` — Next.js + Vitest configuration and environment template.
- `prisma/schema.prisma`, `prisma/seed.ts` — `DailyLesson` and `Submission` models + idempotent 28-day curriculum seeder.
- `src/types/ielts.ts` — Shared TypeScript types for Reading, Writing, Speaking lesson payloads, checklists, and API DTOs.
- `src/data/curriculum.ts` — Complete 28-day IELTS Academic curriculum (10 Reading, 9 Writing, 9 Speaking) with questions, data tables, prompts, and rubrics.
- `src/lib/db.ts` — Singleton PrismaClient instance.
- `src/lib/grading.ts` — Reading auto-grader and band-score validator.
- `src/lib/progress.ts` — Streak calculation, completion stats, and average Reading accuracy helpers.
- `src/lib/auth.ts` — Teacher passcode verification and HMAC-SHA256 session cookie signing/verification.
- `src/app/api/lessons/route.ts`, `src/app/api/lessons/[dayNumber]/route.ts` — Student read endpoints for lessons + current submission state.
- `src/app/api/submissions/route.ts` — Student submission endpoint (auto-grades Reading, upserts Writing/Speaking).
- `src/app/api/teacher/login/route.ts`, `src/app/api/teacher/logout/route.ts` — Teacher session cookie endpoints.
- `src/app/api/teacher/submissions/route.ts`, `src/app/api/teacher/submissions/[id]/route.ts`, `src/app/api/teacher/export/route.ts` — Teacher review, band grading, and CSV export endpoints.
- `src/app/page.tsx`, `src/components/StreakSummary.tsx`, `src/components/DashboardGrid.tsx` — Student 28-day dashboard.
- `src/app/day/[dayNumber]/page.tsx`, `src/components/SessionTimer.tsx`, `src/components/ReadingWorkspace.tsx`, `src/components/WritingWorkspace.tsx`, `src/components/SpeakingWorkspace.tsx`, `src/components/SelfChecklist.tsx` — Daily 10–15 minute practice workspaces.
- `src/app/teacher/page.tsx`, `src/components/TeacherLoginForm.tsx`, `src/components/TeacherDashboard.tsx`, `src/components/ReviewModal.tsx` — Teacher tracking and grading UI.

---

### Task 1: Project Scaffolding & Test Runner Setup

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `vitest.config.ts`, `vitest.setup.ts`, `.env.example`, `.env`, `.gitignore`, `src/app/globals.css`
- Test: `src/lib/__tests__/smoke.test.ts`

**Interfaces:**
- Produces: Working Next.js App Router skeleton and `npm test` (Vitest) runner.

- [ ] **Step 1: Initialize Next.js TypeScript + Tailwind project and install dependencies**

Run in workspace root:
```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --yes
npm install @prisma/client prisma
npm install -D vitest @vitejs/plugin-react @testing-library/react @testing-library/jest-dom jsdom
```
Expected: `package.json` and `src/app/` created without errors.

- [ ] **Step 2: Configure Vitest and environment files**

Create `vitest.config.ts` (using `@vitejs/plugin-react`, `environment: "jsdom"`, `setupFiles: ["./vitest.setup.ts"]`, and `@` path alias resolving to `./src`), `vitest.setup.ts` (importing `@testing-library/jest-dom/vitest`), and `.env.example` / `.env` containing:
```env
DATABASE_URL="file:./dev.db"
TEACHER_PASSCODE="teacher123"
AUTH_SECRET="dev-local-secret-change-in-production"
STUDENT_NAME="Sude"
```
Add `"test": "vitest run"` and `"test:watch": "vitest"` to `package.json` scripts.

- [ ] **Step 3: Write a failing smoke test in `src/lib/__tests__/smoke.test.ts`**

```ts
import { describe, it, expect } from "vitest";

describe("test runner", () => {
  it("runs vitest assertions", () => {
    expect(1 + 1).toBe(2);
  });
});
```

- [ ] **Step 4: Run test to verify Vitest executes**

Run: `npm test`
Expected: PASS (`1 passed`).

- [ ] **Step 5: Commit**

```bash
git init
git add .
git commit -m "chore: scaffold Next.js app with Prisma and Vitest"
```

---

### Task 2: Prisma Schema, SQLite Database & 28-Day Curriculum Seed

**Files:**
- Create: `prisma/schema.prisma`, `prisma/seed.ts`, `src/lib/db.ts`, `src/types/ielts.ts`, `src/data/curriculum.ts`
- Test: `src/data/__tests__/curriculum.test.ts`

**Interfaces:**
- Produces:
  - `prisma` (`PrismaClient`) in `src/lib/db.ts`
  - `Skill` (`"READING" | "WRITING" | "SPEAKING"`), `ReadingContent`, `WritingContent`, `SpeakingContent`, `DailyLessonSeed` in `src/types/ielts.ts`
  - `CURRICULUM_28_DAYS: DailyLessonSeed[]` in `src/data/curriculum.ts`

- [ ] **Step 1: Write the failing curriculum validation test in `src/data/__tests__/curriculum.test.ts`**

```ts
import { describe, it, expect } from "vitest";
import { CURRICULUM_28_DAYS } from "../curriculum";

describe("28-day IELTS Academic curriculum", () => {
  it("contains exactly 28 unique days rotating Reading, Writing, Speaking with no Listening", () => {
    expect(CURRICULUM_28_DAYS).toHaveLength(28);
    const days = CURRICULUM_28_DAYS.map((d) => d.dayNumber);
    expect(new Set(days).size).toBe(28);
    expect(days[0]).toBe(1);
    expect(days[27]).toBe(28);

    const expectedOrder = ["READING", "WRITING", "SPEAKING"] as const;
    CURRICULUM_28_DAYS.forEach((lesson, idx) => {
      expect(lesson.skill).toBe(expectedOrder[idx % 3]);
      expect(lesson.weekNumber).toBe(Math.floor(idx / 7) + 1);
      expect(lesson.targetMinutes).toBeGreaterThanOrEqual(10);
      expect(lesson.targetMinutes).toBeLessThanOrEqual(15);
    });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/data/__tests__/curriculum.test.ts`
Expected: FAIL because `../curriculum` does not exist.

- [ ] **Step 3: Define types in `src/types/ielts.ts` and Prisma schema in `prisma/schema.prisma`**

In `src/types/ielts.ts`, define `Skill = "READING" | "WRITING" | "SPEAKING"`, `ReadingQuestion` (`id`, `type: "tfng" | "mcq" | "fill"`, `prompt`, `options?: string[]`, `acceptedAnswers: string[]`, `explanation: string`), `ReadingContent` (`passageTitle`, `passageParagraphs: string[]`, `questions: ReadingQuestion[]`), `WritingContent` (`taskType: "TASK_1" | "TASK_2"`, `prompt: string`, `minWords: number`, `dataTable?: { headers: string[]; rows: string[][] }`, `tips: string[]`), `SpeakingContent` (`part: 1 | 2 | 3`, `topicPrompt: string`, `bulletPoints: string[]`, `prepSeconds: number`, `speakSeconds: number`, `usefulVocab: string[]`), and `DailyLessonSeed`.

In `prisma/schema.prisma`, configure `sqlite` datasource (`env("DATABASE_URL")`) and two models:
- `DailyLesson`: `id Int @id @default(autoincrement())`, `dayNumber Int @unique`, `weekNumber Int`, `skill String`, `title String`, `topic String`, `targetMinutes Int`, `contentJson String`.
- `Submission`: `id Int @id @default(autoincrement())`, `studentId String @default("default-student")`, `dayNumber Int`, `skill String`, `answersJson String`, `selfChecklistJson String @default("[]")`, `durationSeconds Int`, `autoScore Int?`, `autoMaxScore Int?`, `teacherBand Float?`, `teacherFeedback String?`, `status String @default("COMPLETED")`, `submittedAt DateTime @default(now())`, `reviewedAt DateTime?`, `@@unique([studentId, dayNumber])`.

- [ ] **Step 4: Create `src/lib/db.ts`, `src/data/curriculum.ts` (all 28 days), and `prisma/seed.ts`**

Populate `CURRICULUM_28_DAYS` with 28 authentic IELTS Academic lessons (10 Reading with 4–5 questions each, 9 Writing alternating Task 1 data tables & Task 2 essay drills, 9 Speaking rotating Parts 1, 2, and 3). Create `prisma/seed.ts` to upsert all 28 lessons into `DailyLesson`.

- [ ] **Step 5: Run migration, seed database, and run curriculum test**

Run:
```bash
npx prisma migrate dev --name init
npx tsx prisma/seed.ts
npx vitest run src/data/__tests__/curriculum.test.ts
```
(If `tsx` is not installed, `npm install -D tsx` first.)
Expected: Migration succeeds, 28 lessons seeded, and `curriculum.test.ts` PASSES.

- [ ] **Step 6: Commit**

```bash
git add prisma/ src/types/ src/lib/db.ts src/data/ package.json package-lock.json
git commit -m "feat: add Prisma schema, SQLite migration, and 28-day IELTS curriculum"
```

---

### Task 3: Reading Auto-Grader, Streak & Progress Helpers

**Files:**
- Create: `src/lib/grading.ts`, `src/lib/progress.ts`
- Test: `src/lib/__tests__/grading.test.ts`, `src/lib/__tests__/progress.test.ts`

**Interfaces:**
- Produces:
  - `gradeReadingSubmission(questions: ReadingQuestion[], answers: Record<string, string>): { score: number; maxScore: number; results: QuestionResult[] }` in `src/lib/grading.ts`
  - `isValidBandScore(band: unknown): band is number` in `src/lib/grading.ts`
  - `calculateStreak(completedDays: number[]): number` and `summarizeProgress(submissions: SubmissionSummary[]): ProgressStats` in `src/lib/progress.ts`

- [ ] **Step 1: Write failing tests in `src/lib/__tests__/grading.test.ts` and `src/lib/__tests__/progress.test.ts`**

In `grading.test.ts`:
- Test exact `tfng` and `mcq` matching.
- Test `fill` normalization: `"  Carbon Dioxide "` matches `"carbon dioxide"`.
- Test partial/empty answers (`{}`) returns `score: 0`, `maxScore: questions.length`, and never throws (Review Focus #1).
- Test `isValidBandScore`: `6.5` -> `true`, `9.0` -> `true`, `6.3` -> `false`, `10` -> `false`, `0.5` -> `false`.

In `progress.test.ts`:
- Test `calculateStreak([1, 2, 3, 5])` -> `3` (or consecutive streak from highest contiguous block `[1,2,3]` / latest run). Define `calculateStreak` to compute the current consecutive-day streak ending at the highest completed day (e.g., `[1, 2, 3]` -> `3`, `[1, 2, 4, 5]` -> `2`, `[]` -> `0`).
- Test `summarizeProgress` computes `completedCount`, `totalMinutes`, `averageReadingPercent`, and `averageTeacherBand`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/lib/__tests__/grading.test.ts src/lib/__tests__/progress.test.ts`
Expected: FAIL (`Cannot find module`).

- [ ] **Step 3: Implement `src/lib/grading.ts` and `src/lib/progress.ts`**

Implement `gradeReadingSubmission` (normalizing `trim().toLowerCase().replace(/\s+/g, " ")`), `isValidBandScore` (`typeof band === "number" && band >= 1.0 && band <= 9.0 && Math.round(band * 2) === band * 2`), `calculateStreak`, and `summarizeProgress`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/lib/__tests__/grading.test.ts src/lib/__tests__/progress.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/grading.ts src/lib/progress.ts src/lib/__tests__/
git commit -m "feat: add reading auto-grader, band validator, and progress helpers"
```

---

### Task 4: Teacher Passcode Auth & Session Cookie

**Files:**
- Create: `src/lib/auth.ts`, `src/app/api/teacher/login/route.ts`, `src/app/api/teacher/logout/route.ts`
- Test: `src/lib/__tests__/auth.test.ts`

**Interfaces:**
- Produces:
  - `TEACHER_COOKIE_NAME = "ielts_teacher_session"`
  - `createTeacherSessionToken(): string`
  - `verifyTeacherSessionToken(token: string | undefined): boolean`
  - `isTeacherAuthenticated(): Promise<boolean>` (reads Next.js `cookies()`)

- [ ] **Step 1: Write failing auth tests in `src/lib/__tests__/auth.test.ts`**

Test `createTeacherSessionToken()` produces a signed token that `verifyTeacherSessionToken(token)` accepts, and that tampered, empty, or undefined tokens return `false`.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/lib/__tests__/auth.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement `src/lib/auth.ts` and login/logout route handlers**

Use Node `crypto.createHmac("sha256", secret)` with `timingSafeEqual` for token verification. In `/api/teacher/login` (`POST`), compare `{ passcode }` against `process.env.TEACHER_PASSCODE`; if valid, set `TEACHER_COOKIE_NAME` as `httpOnly`, `sameSite: "lax"`, `path: "/"`; if invalid, return `401`. In `/api/teacher/logout` (`POST`), clear the cookie.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/lib/__tests__/auth.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/auth.ts src/lib/__tests__/auth.test.ts src/app/api/teacher/login/ src/app/api/teacher/logout/
git commit -m "feat: add teacher passcode login and HMAC session cookie"
```

---

### Task 5: Student Lessons & Submissions API

**Files:**
- Create: `src/app/api/lessons/route.ts`, `src/app/api/lessons/[dayNumber]/route.ts`, `src/app/api/submissions/route.ts`
- Test: `src/app/api/submissions/__tests__/route.test.ts`

**Interfaces:**
- Consumes: `prisma` (`src/lib/db.ts`), `gradeReadingSubmission` (`src/lib/grading.ts`)
- Produces:
  - `GET /api/lessons` → `{ lessons, submissions, stats }`
  - `GET /api/lessons/[dayNumber]` → `{ lesson, submission }` or `400`/`404`
  - `POST /api/submissions` → `{ submission, gradingResult? }`

- [ ] **Step 1: Write failing API tests in `src/app/api/submissions/__tests__/route.test.ts`**

Mock `prisma` or use a test helper to verify:
1. `POST /api/submissions` with `dayNumber: 99` returns `400 Bad Request` (Review Focus #2).
2. `POST /api/submissions` for Day 1 (`READING`) auto-grades answers and calls `prisma.submission.upsert` with `studentId_dayNumber` (Review Focus #3).
3. `POST /api/submissions` for Day 2 (`WRITING`) stores text and `selfChecklistJson` with `autoScore: null`.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/app/api/submissions/__tests__/route.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement `/api/lessons`, `/api/lessons/[dayNumber]`, and `/api/submissions`**

Validate `dayNumber` is an integer `1..28`. In `POST /api/submissions`, fetch the `DailyLesson`, compute `autoScore`/`autoMaxScore` if `skill === "READING"`, and `upsert` on `studentId_dayNumber` resetting `status` to `"COMPLETED"`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/app/api/submissions/__tests__/route.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/app/api/lessons/ src/app/api/submissions/
git commit -m "feat: add student lessons and submissions API routes"
```

---

### Task 6: Teacher Review & CSV Export API

**Files:**
- Create: `src/app/api/teacher/submissions/route.ts`, `src/app/api/teacher/submissions/[id]/route.ts`, `src/app/api/teacher/export/route.ts`
- Test: `src/app/api/teacher/__tests__/teacher-routes.test.ts`

**Interfaces:**
- Consumes: `isTeacherAuthenticated` (`src/lib/auth.ts`), `isValidBandScore` (`src/lib/grading.ts`), `prisma` (`src/lib/db.ts`)
- Produces:
  - `GET /api/teacher/submissions` → `{ submissions, stats }`
  - `PATCH /api/teacher/submissions/[id]` → `{ submission }`
  - `GET /api/teacher/export` → `text/csv` attachment

- [ ] **Step 1: Write failing tests in `src/app/api/teacher/__tests__/teacher-routes.test.ts`**

Verify:
1. Unauthenticated `GET /api/teacher/submissions`, `PATCH /api/teacher/submissions/1`, and `GET /api/teacher/export` all return `401` (Review Focus #4).
2. Authenticated `PATCH /api/teacher/submissions/1` with `{ teacherBand: 6.3, teacherFeedback: "Good" }` returns `400` (Review Focus #4).
3. Authenticated `PATCH /api/teacher/submissions/1` with `{ teacherBand: 7.0, teacherFeedback: "Clear structure." }` updates `status: "REVIEWED"` and returns `200`.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/app/api/teacher/__tests__/teacher-routes.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement the three teacher API routes**

Ensure every route checks `await isTeacherAuthenticated()` first and returns `NextResponse.json({ error: "Unauthorized" }, { status: 401 })` if false. CSV export escapes quotes and includes `dayNumber,skill,status,durationMinutes,autoScore,autoMaxScore,teacherBand,teacherFeedback,submittedAt`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/app/api/teacher/__tests__/teacher-routes.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/app/api/teacher/
git commit -m "feat: add protected teacher review and CSV export API routes"
```

---

### Task 7: Student Dashboard (`/`) & 28-Day Progress Grid

**Files:**
- Modify: `src/app/layout.tsx`, `src/app/page.tsx`
- Create: `src/components/StreakSummary.tsx`, `src/components/DashboardGrid.tsx`
- Test: `src/components/__tests__/DashboardGrid.test.tsx`

**Interfaces:**
- Consumes: `prisma` (`src/lib/db.ts`), `summarizeProgress` (`src/lib/progress.ts`)
- Produces: Student landing page showing today's recommended next day, streak/stats cards, 4-week × 7-day grid with skill badges (`Reading`, `Writing`, `Speaking`), completion/review status, and link to `/teacher`.

- [ ] **Step 1: Write failing component test in `src/components/__tests__/DashboardGrid.test.tsx`**

Render `DashboardGrid` with 28 mocked lessons and 2 submissions (Day 1 `REVIEWED`, Day 2 `COMPLETED`), assert all 28 day cards render, Day 1 shows reviewed band/badge, and the "Next Up: Day 3" CTA links to `/day/3`.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/components/__tests__/DashboardGrid.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement `StreakSummary.tsx`, `DashboardGrid.tsx`, and update `src/app/page.tsx`**

Use clean, high-contrast academic styling (distinct color-coded pills for Reading, Writing, Speaking), responsive 7-column week rows on desktop, and a prominent "Start Day N" hero card. Set `export const dynamic = "force-dynamic"` on `src/app/page.tsx` so progress updates immediately on navigation.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/components/__tests__/DashboardGrid.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/app/layout.tsx src/app/page.tsx src/components/StreakSummary.tsx src/components/DashboardGrid.tsx src/components/__tests__/DashboardGrid.test.tsx
git commit -m "feat: add student 28-day dashboard and streak summary"
```

---

### Task 8: Daily Session Shell, Timer & Reading Workspace

**Files:**
- Create: `src/app/day/[dayNumber]/page.tsx`, `src/components/SessionTimer.tsx`, `src/components/ReadingWorkspace.tsx`
- Test: `src/components/__tests__/ReadingWorkspace.test.tsx`

**Interfaces:**
- Consumes: `ReadingContent` (`src/types/ielts.ts`), `POST /api/submissions`
- Produces: `/day/[dayNumber]` server page (returns `notFound()` if invalid day) + `SessionTimer` (pausable countdown tracking elapsed seconds) + `ReadingWorkspace` (split-pane passage & questions with instant graded feedback).

- [ ] **Step 1: Write failing test in `src/components/__tests__/ReadingWorkspace.test.tsx`**

Render `ReadingWorkspace` with a sample `ReadingContent` and mocked `fetch` returning `{ submission: ..., gradingResult: { score: 2, maxScore: 2, results: [...] } }`. Fill answers, click Submit, and verify the score banner (`2 / 2`) and per-question explanations render.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/components/__tests__/ReadingWorkspace.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement `SessionTimer.tsx`, `ReadingWorkspace.tsx`, and `src/app/day/[dayNumber]/page.tsx`**

`SessionTimer` displays `MM:SS` remaining for `targetMinutes`, supports Pause/Resume, and passes `elapsedSeconds` to workspace submit handlers. `src/app/day/[dayNumber]/page.tsx` validates `1 <= dayNumber <= 28` (calling `notFound()` otherwise) and renders the matching workspace (`ReadingWorkspace`, `WritingWorkspace`, or `SpeakingWorkspace`) plus any existing teacher feedback banner.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/components/__tests__/ReadingWorkspace.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/app/day/ src/components/SessionTimer.tsx src/components/ReadingWorkspace.tsx src/components/__tests__/ReadingWorkspace.test.tsx
git commit -m "feat: add daily session page, timer, and reading workspace"
```

---

### Task 9: Writing & Speaking Workspaces

**Files:**
- Create: `src/components/SelfChecklist.tsx`, `src/components/WritingWorkspace.tsx`, `src/components/SpeakingWorkspace.tsx`
- Test: `src/components/__tests__/SpeakingWorkspace.test.tsx`

**Interfaces:**
- Consumes: `WritingContent`, `SpeakingContent` (`src/types/ielts.ts`), `POST /api/submissions`
- Produces:
  - `WritingWorkspace`: renders Task 1 data table (if present) + prompt + live word counter + `SelfChecklist` + submit.
  - `SpeakingWorkspace`: renders Part 1/2/3 prompt + prep/speak cues + `MediaRecorder` audio capture + fallback text notes + `SelfChecklist` + submit.

- [ ] **Step 1: Write failing test in `src/components/__tests__/SpeakingWorkspace.test.tsx`**

Mock `navigator.mediaDevices` as `undefined` (and another case where `getUserMedia` rejects with `NotAllowedError`) and verify `SpeakingWorkspace` displays a fallback notice and allows submitting typed notes + checklist via `POST /api/submissions` (Review Focus #5).

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/components/__tests__/SpeakingWorkspace.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement `SelfChecklist.tsx`, `WritingWorkspace.tsx`, and `SpeakingWorkspace.tsx`**

In `SpeakingWorkspace`, convert recorded `Blob` to a base64 `data:audio/...` URL via `FileReader` so it persists in SQLite and plays back in `<audio controls>` on the teacher dashboard; if `MediaRecorder` or `getUserMedia` fails, set `micError` state and keep the notes textarea + Submit button enabled.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/components/__tests__/SpeakingWorkspace.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/SelfChecklist.tsx src/components/WritingWorkspace.tsx src/components/SpeakingWorkspace.tsx src/components/__tests__/SpeakingWorkspace.test.tsx
git commit -m "feat: add Writing and Speaking workspaces with mic fallback"
```

---

### Task 10: Teacher Dashboard (`/teacher`) & Review Drawer

**Files:**
- Create: `src/app/teacher/page.tsx`, `src/components/TeacherLoginForm.tsx`, `src/components/TeacherDashboard.tsx`, `src/components/ReviewModal.tsx`
- Test: `src/components/__tests__/TeacherDashboard.test.tsx`

**Interfaces:**
- Consumes: `isTeacherAuthenticated` (`src/lib/auth.ts`), `/api/teacher/login`, `/api/teacher/submissions`, `/api/teacher/submissions/[id]`, `/api/teacher/export`
- Produces: Passcode-gated teacher dashboard with KPI cards, 28-day student performance table, CSV download button, and `ReviewModal` to inspect Reading answers / Writing essays / Speaking audio + save Band score (`1.0–9.0` in `0.5` steps) and written feedback.

- [ ] **Step 1: Write failing test in `src/components/__tests__/TeacherDashboard.test.tsx`**

Render `TeacherDashboard` with mocked submissions, click "Review" on a Writing submission, select Band `7.0`, enter feedback, click Save, and verify `PATCH /api/teacher/submissions/[id]` is called and the row updates to `REVIEWED`.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/components/__tests__/TeacherDashboard.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement `TeacherLoginForm.tsx`, `ReviewModal.tsx`, `TeacherDashboard.tsx`, and `src/app/teacher/page.tsx`**

In `src/app/teacher/page.tsx` (Server Component, `force-dynamic`), check `await isTeacherAuthenticated()`: if false, render `TeacherLoginForm`; if true, load submissions + stats and render `TeacherDashboard`.

- [ ] **Step 4: Run full test suite and production build check**

Run:
```bash
npm test
npm run build
```
Expected: All Vitest tests PASS and `next build` exits with code 0.

- [ ] **Step 5: Commit**

```bash
git add src/app/teacher/ src/components/TeacherLoginForm.tsx src/components/TeacherDashboard.tsx src/components/ReviewModal.tsx src/components/__tests__/TeacherDashboard.test.tsx
git commit -m "feat: add passcode-protected teacher dashboard and review modal"
```
