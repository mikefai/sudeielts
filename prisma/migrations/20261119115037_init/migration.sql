-- CreateTable
CREATE TABLE "DailyLesson" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "dayNumber" INTEGER NOT NULL,
    "weekNumber" INTEGER NOT NULL,
    "skill" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "topic" TEXT NOT NULL,
    "targetMinutes" INTEGER NOT NULL,
    "contentJson" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Submission" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "studentId" TEXT NOT NULL DEFAULT 'default-student',
    "dayNumber" INTEGER NOT NULL,
    "skill" TEXT NOT NULL,
    "answersJson" TEXT NOT NULL,
    "selfChecklistJson" TEXT NOT NULL DEFAULT '[]',
    "durationSeconds" INTEGER NOT NULL,
    "autoScore" INTEGER,
    "autoMaxScore" INTEGER,
    "teacherBand" REAL,
    "teacherFeedback" TEXT,
    "status" TEXT NOT NULL DEFAULT 'COMPLETED',
    "submittedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewedAt" DATETIME
);

-- CreateIndex
CREATE UNIQUE INDEX "DailyLesson_dayNumber_key" ON "DailyLesson"("dayNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Submission_studentId_dayNumber_key" ON "Submission"("studentId", "dayNumber");
