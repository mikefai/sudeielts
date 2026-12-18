# IELTS Academic Daily Prep — Design Specification

**Date:** 2026-11-19  
**Target Users:** 1 Teacher + 1 Student (single-student cohort by default, extensible via student identifier)  
**Session Target:** 10–15 minutes per day over a 28-day (4-week) cycle  

## 1. Curriculum & Skill Rotation

The program spans **28 days** and assigns **one IELTS Academic skill per day**, rotating across **Reading, Writing, and Speaking** (Listening is intentionally excluded):

- **Reading (10 days: Days 1, 4, 7, 10, 13, 16, 19, 22, 25, 28)**
  - Target duration: 12–15 minutes.
  - Content: Short academic passage (roughly 170–225 words) + 4–6 questions covering IELTS Academic formats:
    - True / False / Not Given (`tfng`)
    - Multiple Choice (`mcq`)
    - Short Answer / Sentence Completion (`fill`)
  - No single question type may exceed half of a question set; each set uses all three formats.
  - Evaluation: Auto-graded on submission with exact answer comparison (case-insensitive, trimmed, supporting accepted variants for `fill`), per-question explanation, and percentage + estimated band indicator.

- **Writing (9 days: Days 2, 5, 8, 11, 14, 17, 20, 23, 26)**
  - Target duration: 15 minutes.
  - Content: Alternates between **Task 1** (micro-analysis of structured data tables/charts rendered inline via SVG/HTML) and **Task 2** (focused thesis + 1–2 body paragraphs on academic prompts), with calibrated word targets for the fixed 15-minute session: Task 1: 150–170 words; Task 2 focused drill: 180–200 words.
  - Evaluation: Live word counter, 4-criterion IELTS self-assessment checklist (Task Response/Achievement, Coherence & Cohesion, Lexical Resource, Grammatical Range & Accuracy), saved to DB for teacher band scoring (0.0–9.0 in 0.5 steps) and written feedback.

- **Speaking (9 days: Days 3, 6, 9, 12, 15, 18, 21, 24, 27)**
  - Target duration: 10 minutes.
  - Content: Rotates Part 1 (3 short interview questions, 10s prep + 120s response), Part 2 (Cue Card with 60s prep + 120s speaking timer), and Part 3 (3 abstract discussion questions, 20s prep + 150s response), with sample vocabulary hints and explicit answer structures. All timing windows fit inside the existing 10–12 minute sessions.
  - Evaluation: Browser `MediaRecorder` audio recording (stored as base64/blob data URL or optional text reflection if microphone is unavailable), 4-criterion IELTS self-assessment checklist, saved to DB for teacher playback, band scoring, and written feedback.

## 2. Architecture & Data Model

- **Framework:** Next.js (App Router, TypeScript, Tailwind CSS)
- **Database:** SQLite via Prisma ORM (`prisma/dev.db` locally; standard Prisma schema portable to PostgreSQL)
- **Models:**
  - `DailyLesson` (seeded from curriculum JSON/TS): `dayNumber` (1–28, unique), `weekNumber` (1–4), `skill` (`READING` | `WRITING` | `SPEAKING`), `title`, `topic`, `targetMinutes`, `contentJson` (typed payload for passage/questions, writing prompt/data, or speaking prompts).
  - `Submission`: `id`, `dayNumber` (unique per student — `studentId` defaults to `"default-student"`), `skill`, `answersJson` (reading answers, writing text, or speaking transcript/audioDataUrl), `selfChecklistJson`, `durationSeconds`, `autoScore`, `autoMaxScore`, `teacherBand` (Float, nullable), `teacherFeedback` (String, nullable), `status` (`COMPLETED` | `REVIEWED`), `submittedAt`, `reviewedAt`.
- **Authentication / Role Separation:**
  - **Student routes** (`/`, `/day/[dayNumber]`): Open access for the student (or optional `STUDENT_NAME` display).
  - **Teacher routes** (`/teacher`, `/api/teacher/*`): Protected by an HTTP-only signed session cookie verified against `process.env.TEACHER_PASSCODE` (defaults to `"teacher123"` in `.env.example` for local dev; never hardcoded as a bypass in production).

## 3. Global Constraints

- Node.js >= 20, TypeScript strict mode (`"strict": true`).
- Next.js App Router (`src/app/**`), Tailwind CSS v4.
- All 28 days must be pre-seeded and deterministic; no external AI API keys required.
- Reading auto-grading must normalize whitespace and casing for fill-in-the-blank answers and never crash on partial/empty submissions.
- Teacher endpoints (`/api/teacher/**`) must return `401 Unauthorized` when the teacher session cookie is missing or invalid.
- Speaking workspace must gracefully degrade to text-notes mode if `navigator.mediaDevices` / `MediaRecorder` is unavailable or microphone permission is denied.

## 4. Key User Flows

1. **Student Daily Flow:** Open `/` → see 28-day progress map, current streak, and "Today's Lesson" card → click "Start Day N" → countdown timer runs (pausable) → complete Reading/Writing/Speaking task → submit → see instant Reading breakdown or confirmation for Writing/Speaking → return to dashboard with updated streak & completion status.
2. **Teacher Tracking Flow:** Open `/teacher` → enter teacher passcode → view KPI summary (days completed, average Reading accuracy, average teacher band, total study minutes) + 28-day table → click any completed day → inspect student answers / essay / audio recording → assign IELTS band (0.5 increments, 1.0–9.0) and written feedback → save (`status` becomes `REVIEWED`) → export full progress as CSV.
