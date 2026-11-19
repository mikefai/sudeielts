import { Suspense } from "react";
import { isTeacherAuthenticated } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { TeacherDashboard } from "@/components/TeacherDashboard";
import { TeacherLoginForm } from "@/components/TeacherLoginForm";

const DEFAULT_STUDENT_ID = "default-student";

function TeacherPageSkeleton() {
  return (
    <div className="space-y-8 animate-pulse" aria-label="Loading teacher portal">
      <div className="h-28 rounded-2xl border border-slate-200 bg-white p-6" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="h-24 rounded-2xl border border-slate-200 bg-white p-5"
          />
        ))}
      </div>
      <div className="h-96 rounded-2xl border border-slate-200 bg-white p-6" />
    </div>
  );
}

async function TeacherPageContent() {
  const authenticated = await isTeacherAuthenticated();
  if (!authenticated) {
    return <TeacherLoginForm />;
  }

  const [lessons, submissions] = await Promise.all([
    prisma.dailyLesson.findMany({
      orderBy: { dayNumber: "asc" },
    }),
    prisma.submission.findMany({
      where: { studentId: DEFAULT_STUDENT_ID },
      orderBy: { dayNumber: "asc" },
    }),
  ]);

  const serializedSubmissions = submissions.map((submission) => ({
    ...submission,
    submittedAt: submission.submittedAt.toISOString(),
    reviewedAt: submission.reviewedAt
      ? submission.reviewedAt.toISOString()
      : null,
  }));

  const studentName = process.env.STUDENT_NAME || "Sude";

  return (
    <TeacherDashboard
      lessons={lessons}
      submissions={serializedSubmissions}
      studentName={studentName}
    />
  );
}

export default function TeacherPage() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Suspense fallback={<TeacherPageSkeleton />}>
        <TeacherPageContent />
      </Suspense>
    </main>
  );
}
