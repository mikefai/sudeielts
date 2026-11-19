import { NextResponse } from "next/server";
import {
  getAuthenticatedSession,
  mapSubmissionRow,
} from "@/lib/supabase/queries";
import { isValidBandScore } from "@/lib/grading";

function parsePositiveIntId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) {
    return null;
  }
  const parsed = Number(raw);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    return null;
  }
  return parsed;
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAuthenticatedSession();
  if (!session || session.profile.role !== "TEACHER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: rawId } = await context.params;
  const id = parsePositiveIntId(rawId);
  if (id === null) {
    return NextResponse.json({ error: "Invalid submission id" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return NextResponse.json(
      { error: "Request body must be a JSON object" },
      { status: 400 }
    );
  }

  const { teacherBand, teacherFeedback } = body as {
    teacherBand?: unknown;
    teacherFeedback?: unknown;
  };

  let normalizedBand: number | null = null;
  if (teacherBand !== undefined && teacherBand !== null) {
    if (!isValidBandScore(teacherBand)) {
      return NextResponse.json(
        {
          error:
            "teacherBand must be a number from 1.0 to 9.0 in 0.5 increments",
        },
        { status: 400 }
      );
    }
    normalizedBand = teacherBand;
  }

  let normalizedFeedback: string | null = null;
  if (teacherFeedback !== undefined && teacherFeedback !== null) {
    if (typeof teacherFeedback !== "string") {
      return NextResponse.json(
        { error: "teacherFeedback must be a string or null" },
        { status: 400 }
      );
    }
    const trimmed = teacherFeedback.trim();
    normalizedFeedback = trimmed.length > 0 ? trimmed : null;
  }

  const { data: updated, error } = await session.supabase
    .from("submissions")
    .update({
      teacher_band: normalizedBand,
      teacher_feedback: normalizedFeedback,
      status: "REVIEWED",
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "Failed to update submission" },
      { status: 500 }
    );
  }

  if (!updated) {
    return NextResponse.json({ error: "Submission not found" }, { status: 404 });
  }

  return NextResponse.json({ submission: mapSubmissionRow(updated) });
}
