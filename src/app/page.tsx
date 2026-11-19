import { Suspense } from "react";
import { connection } from "next/server";
import { isStudentOrTeacherAuthenticated } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { summarizeProgress } from "@/lib/progress";
import { StreakSummary } from "@/components/StreakSummary";
import { DashboardGrid } from "@/components/DashboardGrid";
import { StudentLoginForm } from "@/components/StudentLoginForm";
import { StudentLogoutButton } from "@/components/StudentLogoutButton";

const DEFAULT_STUDENT_ID = "default-student";

function DashboardSkeleton() {
  return (
    <div className="space-y-8 animate-pulse" aria-label="Loading dashboard">
      <div className="h-44 rounded-2xl border border-slate-200 bg-white p-6" />
      <div className="h-28 rounded-2xl border border-slate-200 bg-white p-6" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7">
        {Array.from({ length: 7 }, (_, i) => (
          <div
            key={i}
            className="h-36 rounded-xl border border-slate-200 bg-white p-4"
          />
        ))}
      </div>
    </div>
  );
}

async function DashboardContent() {
  await connection();

  const authenticated = await isStudentOrTeacherAuthenticated();
  if (!authenticated) {
    return <StudentLoginForm />;
  }

  const [lessons, submissions] = await Promise.all([
    prisma.dailyLesson.findMany({
      orderBy: { dayNumber: "asc" },
      select: {
        dayNumber: true,
        weekNumber: true,
        skill: true,
        title: true,
        topic: true,
        targetMinutes: true,
      },
    }),
    prisma.submission.findMany({
      where: { studentId: DEFAULT_STUDENT_ID },
      orderBy: { dayNumber: "asc" },
      select: {
        dayNumber: true,
        skill: true,
        durationSeconds: true,
        autoScore: true,
        autoMaxScore: true,
        teacherBand: true,
        status: true,
      },
    }),
  ]);

  const stats = summarizeProgress(submissions);
  const studentName = process.env.STUDENT_NAME || "Sude";

  return (
    <div className="space-y-8">
      <div className="flex justify-end">
        <StudentLogoutButton />
      </div>
      <StreakSummary stats={stats} studentName={studentName} />
      <DashboardGrid lessons={lessons} submissions={submissions} />
    </div>
  );
}

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
    </main>
  );
}
