import { createSupabaseServerClient } from "./server";

export type UserRole = "STUDENT" | "TEACHER";

export interface ProfileRow {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
}

export interface DailyLessonRow {
  dayNumber: number;
  weekNumber: number;
  skill: string;
  title: string;
  topic: string;
  targetMinutes: number;
  contentJson: string;
}

export interface SubmissionRow {
  id: number;
  studentId: string;
  studentEmail?: string;
  studentName?: string;
  dayNumber: number;
  skill: string;
  answersJson: string;
  selfChecklistJson: string;
  durationSeconds: number;
  autoScore: number | null;
  autoMaxScore: number | null;
  teacherBand: number | null;
  teacherFeedback: string | null;
  status: string;
  submittedAt: string;
  reviewedAt: string | null;
}

interface RawLesson {
  day_number: number;
  week_number: number;
  skill: string;
  title: string;
  topic: string;
  target_minutes: number;
  content_json: string;
}

interface RawSubmission {
  id: number;
  student_id: string;
  day_number: number;
  skill: string;
  answers_json: string;
  self_checklist_json: string;
  duration_seconds: number;
  auto_score: number | null;
  auto_max_score: number | null;
  teacher_band: number | null;
  teacher_feedback: string | null;
  status: string;
  submitted_at: string;
  reviewed_at: string | null;
}

export function mapLessonRow(row: RawLesson): DailyLessonRow {
  return {
    dayNumber: row.day_number,
    weekNumber: row.week_number,
    skill: row.skill,
    title: row.title,
    topic: row.topic,
    targetMinutes: row.target_minutes,
    contentJson: row.content_json,
  };
}

export function mapSubmissionRow(
  row: RawSubmission,
  profileMap?: Map<string, ProfileRow>
): SubmissionRow {
  const profile = profileMap?.get(row.student_id);
  return {
    id: row.id,
    studentId: row.student_id,
    studentEmail: profile?.email,
    studentName: profile?.fullName,
    dayNumber: row.day_number,
    skill: row.skill,
    answersJson: row.answers_json,
    selfChecklistJson: row.self_checklist_json,
    durationSeconds: row.duration_seconds,
    autoScore: row.auto_score,
    autoMaxScore: row.auto_max_score,
    teacherBand: row.teacher_band,
    teacherFeedback: row.teacher_feedback,
    status: row.status,
    submittedAt: row.submitted_at,
    reviewedAt: row.reviewed_at,
  };
}

export async function getAuthenticatedSession(): Promise<{
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>;
  user: { id: string; email: string };
  profile: ProfileRow;
} | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  const { data: profileData } = await supabase
    .from("profiles")
    .select("id, email, full_name, role")
    .eq("id", user.id)
    .maybeSingle();

  const profile: ProfileRow = profileData
    ? {
        id: profileData.id,
        email: profileData.email,
        fullName: profileData.full_name ?? "",
        role: profileData.role === "TEACHER" ? "TEACHER" : "STUDENT",
      }
    : {
        id: user.id,
        email: user.email ?? "",
        fullName:
          typeof user.user_metadata?.full_name === "string"
            ? user.user_metadata.full_name
            : "",
        role: "STUDENT",
      };

  return {
    supabase,
    user: { id: user.id, email: user.email ?? "" },
    profile,
  };
}
